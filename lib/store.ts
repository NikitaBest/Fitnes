import { useSyncExternalStore } from 'react'
import { todayKey } from './dates'
import { createInitialState, uid } from './seed'
import type { AppState, DiaryEntry, Measurement, Session, SetLog, Workout } from './types'

const KEY = 'trainer-state-v2'

let state: AppState | null = null
let loaded = false
const listeners = new Set<() => void>()

function normalize(raw: Partial<AppState>): AppState {
  const base = createInitialState()
  return {
    version: 2,
    profile: { ...base.profile, ...(raw.profile ?? {}) },
    workouts: Array.isArray(raw.workouts) ? raw.workouts : base.workouts,
    sessions: Array.isArray(raw.sessions) ? raw.sessions : [],
    diary: Array.isArray(raw.diary) ? raw.diary : [],
    measurements: Array.isArray(raw.measurements) ? raw.measurements : base.measurements,
  }
}

function read(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return normalize(JSON.parse(raw))
  } catch {
    // повреждённые данные — начинаем заново
  }
  return createInitialState()
}

function getSnapshot() {
  if (!loaded && typeof window !== 'undefined') {
    state = read()
    loaded = true
  }
  return state
}

function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

function commit(next: AppState) {
  state = next
  loaded = true
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // хранилище переполнено или недоступно
  }
  listeners.forEach((l) => l())
}

export function useAppState() {
  return useSyncExternalStore(subscribe, getSnapshot, () => null)
}

function update(fn: (s: AppState) => AppState) {
  const cur = getSnapshot()
  if (cur) commit(fn(cur))
}

/* ---------- Профиль ---------- */

export function setProfile(patch: Partial<AppState['profile']>) {
  update((s) => ({ ...s, profile: { ...s.profile, ...patch } }))
}

/* ---------- Тренировки (план) ---------- */

export function saveWorkout(w: Workout) {
  update((s) => {
    const exists = s.workouts.some((x) => x.id === w.id)
    return {
      ...s,
      workouts: exists ? s.workouts.map((x) => (x.id === w.id ? w : x)) : [...s.workouts, w],
    }
  })
}

export function deleteWorkout(id: string) {
  update((s) => ({ ...s, workouts: s.workouts.filter((w) => w.id !== id) }))
}

/* ---------- Прохождение ---------- */

const setCount = (sets: string) => Math.max(1, parseInt(sets, 10) || 1)
const norm = (name: string) => name.trim().toLowerCase()

export function startSession(workoutId: string) {
  update((s) => {
    const w = s.workouts.find((x) => x.id === workoutId)
    if (!w) return s

    const finished = s.sessions.filter((x) => x.finished)
    const exercises = w.exercises.map((e) => {
      let prev: SetLog[] = []
      if (e.weighted) {
        for (const sess of finished) {
          const hit = sess.exercises.find((x) => norm(x.name) === norm(e.name))
          const withWeight = hit?.setLogs.filter((l) => l.weight !== null && l.weight > 0) ?? []
          if (withWeight.length > 0) {
            prev = hit!.setLogs
            break
          }
        }
      }
      const lastKnown = [...prev].reverse().find((l) => l.weight !== null)?.weight ?? null
      return {
        exerciseId: e.id,
        name: e.name,
        sets: e.sets,
        reps: e.reps,
        weighted: e.weighted,
        note: e.note,
        setLogs: Array.from({ length: setCount(e.sets) }, (_, i) => ({
          weight: e.weighted ? (prev[i]?.weight ?? lastKnown) : null,
          done: false,
        })),
      }
    })

    const session: Session = {
      id: uid(),
      workoutId: w.id,
      name: w.name,
      date: todayKey(),
      warmup: w.warmup,
      warmupDone: false,
      exercises,
      finished: false,
      note: '',
    }
    // не больше одной незавершённой тренировки
    return { ...s, sessions: [session, ...s.sessions.filter((x) => x.finished)] }
  })
}

export function updateSession(id: string, fn: (s: Session) => Session) {
  update((s) => ({ ...s, sessions: s.sessions.map((x) => (x.id === id ? fn(x) : x)) }))
}

export function deleteSession(id: string) {
  update((s) => ({ ...s, sessions: s.sessions.filter((x) => x.id !== id) }))
}

/** Последние веса по упражнению — для подсказки «в прошлый раз» */
export function lastWeights(state: AppState, name: string, excludeId?: string): number[] | null {
  for (const sess of state.sessions) {
    if (!sess.finished || sess.id === excludeId) continue
    const hit = sess.exercises.find((x) => norm(x.name) === norm(name))
    const ws = hit?.setLogs.filter((l) => l.done && l.weight !== null).map((l) => l.weight as number) ?? []
    if (ws.length > 0) return ws
  }
  return null
}

/* ---------- Дневник состояния ---------- */

export function saveDiaryEntry(e: DiaryEntry) {
  update((s) => {
    const exists = s.diary.some((x) => x.id === e.id)
    const list = exists ? s.diary.map((x) => (x.id === e.id ? e : x)) : [...s.diary, e]
    return { ...s, diary: list.sort((a, b) => b.date.localeCompare(a.date)) }
  })
}

export function deleteDiaryEntry(id: string) {
  update((s) => ({ ...s, diary: s.diary.filter((x) => x.id !== id) }))
}

/* ---------- Замеры ---------- */

export function saveMeasurement(m: Measurement) {
  update((s) => {
    const exists = s.measurements.some((x) => x.id === m.id)
    const list = exists ? s.measurements.map((x) => (x.id === m.id ? m : x)) : [...s.measurements, m]
    return { ...s, measurements: list.sort((a, b) => b.date.localeCompare(a.date)) }
  })
}

export function deleteMeasurement(id: string) {
  update((s) => ({ ...s, measurements: s.measurements.filter((m) => m.id !== id) }))
}

/* ---------- Данные ---------- */

export function importState(json: string) {
  const parsed = JSON.parse(json) as Partial<AppState>
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.workouts)) {
    throw new Error('Неверный формат файла')
  }
  commit(normalize(parsed))
}

export function resetAll() {
  commit(createInitialState())
}
