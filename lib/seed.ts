import type { AppState, Exercise, Workout } from './types'

export function uid() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function newExercise(partial: Partial<Exercise> = {}): Exercise {
  return { id: uid(), name: '', sets: '2', reps: '10–12', weighted: true, note: '', ...partial }
}

function ex(name: string, sets: string, reps: string, weighted: boolean, note = ''): Exercise {
  return { id: uid(), name, sets, reps, weighted, note }
}

export function defaultWorkouts(): Workout[] {
  return [
    {
      id: uid(),
      name: 'Тренировка — вторник',
      days: [1],
      warmup: '8–10 мин',
      exercises: [
        ex('Жим ногами в тренажёре', '2', '12–15', true, 'Одно упражнение на ноги, без глубокого диапазона и без боли'),
        ex('Жим в грудном тренажёре', '2–3', '10–12', true),
        ex('Тяга верхнего блока к груди', '2–3', '10–12', true),
        ex('Тяга в тренажёре с упором грудью', '2', '10–12', true, 'Верх спины и осанка — важно при сидячей работе'),
        ex('Pallof press', '2', '10 на сторону', true),
        ex('Мёртвый жук', '2', '8 на сторону', false),
        ex('Планка на коленях', '2', '20–30 сек', false),
      ],
    },
  ]
}

export function createInitialState(): AppState {
  return {
    version: 2,
    profile: { height: 178, birthDate: '' },
    workouts: defaultWorkouts(),
    sessions: [],
    diary: [],
    measurements: [
      {
        id: uid(),
        date: '2026-05-14',
        weight: 89,
        chest: 115,
        waist: 95,
        belly: 99,
        glutes: 103,
        thigh: 58,
        calf: 41,
        biceps: 38,
        neck: 39,
      },
    ],
  }
}
