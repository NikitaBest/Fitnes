'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, ChevronRight, Minus, Plus } from 'lucide-react'
import { formatLong } from '@/lib/dates'
import { deleteSession, lastWeights, updateSession } from '@/lib/store'
import type { AppState, ExerciseLog, Session } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Card, GhostButton, Ring, Stepper, TextArea, PrimaryButton } from './ui-kit'
import { ScreenHeader } from './screen-header'

const isDone = (e: ExerciseLog) => e.setLogs.length > 0 && e.setLogs.every((l) => l.done)

export function SessionView({ state, session }: { state: AppState; session: Session }) {
  const [openId, setOpenId] = useState<string | null>(null)
  const total = session.exercises.length
  const doneCount = session.exercises.filter(isDone).length
  const firstOpen = session.exercises.find((e) => !isDone(e))
  const currentId = openId ?? firstOpen?.exerciseId ?? null

  const mounted = useRef(false)
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    if (currentId) document.getElementById(`ex-${currentId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [currentId])

  const patchExercise = (id: string, fn: (e: ExerciseLog) => ExerciseLog) =>
    updateSession(session.id, (s) => ({ ...s, exercises: s.exercises.map((e) => (e.exerciseId === id ? fn(e) : e)) }))

  const toggleSet = (ex: ExerciseLog, index: number) => {
    const becomesDone = !ex.setLogs[index].done
    const after = ex.setLogs.map((l, i) => (i === index ? { ...l, done: becomesDone } : l))
    patchExercise(ex.exerciseId, (e) => ({ ...e, setLogs: after }))
    if (becomesDone && after.every((l) => l.done)) setOpenId(null)
  }

  const setWeight = (ex: ExerciseLog, index: number, weight: number) =>
    patchExercise(ex.exerciseId, (e) => ({
      ...e,
      setLogs: e.setLogs.map((l, i) => (i === index ? { ...l, weight } : l)),
    }))

  const addSet = (ex: ExerciseLog) =>
    patchExercise(ex.exerciseId, (e) => {
      const last = e.setLogs[e.setLogs.length - 1]
      return { ...e, setLogs: [...e.setLogs, { weight: last?.weight ?? null, done: false }] }
    })

  const removeSet = (ex: ExerciseLog) =>
    patchExercise(ex.exerciseId, (e) => (e.setLogs.length > 1 ? { ...e, setLogs: e.setLogs.slice(0, -1) } : e))

  const finish = () => updateSession(session.id, (s) => ({ ...s, finished: true }))

  const cancel = () => {
    if (window.confirm('Отменить тренировку? Введённые веса не сохранятся.')) deleteSession(session.id)
  }

  return (
    <div className="flex flex-col gap-3">
      <ScreenHeader
        title={session.name}
        subtitle={formatLong(session.date)}
        action={
          <Ring value={total ? doneCount / total : 0} size={56} stroke={4}>
            <span className="text-sm font-semibold tabular-nums">
              {doneCount}/{total}
            </span>
          </Ring>
        }
      />

      {session.warmup && (
        <button
          type="button"
          aria-pressed={session.warmupDone}
          onClick={() => updateSession(session.id, (s) => ({ ...s, warmupDone: !s.warmupDone }))}
          className="surface flex items-center gap-4 rounded-[28px] p-5 text-left transition-transform active:scale-[0.98]"
        >
          <CheckCircle done={session.warmupDone} />
          <div className="min-w-0 flex-1">
            <p className={cn('text-lg font-semibold', session.warmupDone && 'text-muted-foreground')}>Разминка</p>
            <p className="text-sm text-muted-foreground">{session.warmup}</p>
          </div>
        </button>
      )}

      {session.exercises.map((ex, idx) => {
        const done = isDone(ex)
        const current = ex.exerciseId === currentId
        const next = session.exercises.slice(idx + 1).find((e) => !isDone(e))
        const prev = ex.weighted ? lastWeights(state, ex.name, session.id) : null

        if (!current) {
          const weights = ex.weighted ? ex.setLogs.map((l) => l.weight ?? '—').join(' · ') : ''
          return (
            <button
              key={ex.exerciseId}
              id={`ex-${ex.exerciseId}`}
              type="button"
              onClick={() => setOpenId(ex.exerciseId)}
              className="surface flex scroll-mt-4 items-center gap-4 rounded-[28px] px-5 py-4 text-left transition-transform active:scale-[0.98]"
            >
              <CheckCircle done={done} />
              <div className="min-w-0 flex-1">
                <p className={cn('text-base font-medium text-pretty', done && 'text-muted-foreground')}>{ex.name}</p>
                <p className="text-sm text-muted-foreground">
                  {ex.sets} × {ex.reps}
                  {done && weights && <span> · {weights} кг</span>}
                </p>
              </div>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground/50" aria-hidden />
            </button>
          )
        }

        return (
          <Card key={ex.exerciseId} className="scroll-mt-4 border-white/20" >
            <div id={`ex-${ex.exerciseId}`} className="scroll-mt-4" />
            <p className="text-sm text-muted-foreground">
              Упражнение {idx + 1} из {total}
            </p>
            <h2 className="mt-1 text-2xl font-semibold leading-tight text-balance">{ex.name}</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-full bg-secondary px-3 py-1.5 text-sm font-medium">
                {ex.sets} × {ex.reps}
              </span>
            </div>
            {ex.note && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{ex.note}</p>}

            {prev && (
              <p className="mt-3 text-sm text-muted-foreground">
                В прошлый раз: <span className="font-medium text-foreground">{prev.join(' · ')} кг</span>
              </p>
            )}

            <ul className="mt-4 flex flex-col gap-2">
              {ex.setLogs.map((l, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="w-12 shrink-0 text-sm text-muted-foreground">Под. {i + 1}</span>
                  {ex.weighted ? (
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                      <div className="min-w-0 flex-1">
                        <Stepper
                          label={`Вес, подход ${i + 1}`}
                          value={l.weight ?? 0}
                          step={2.5}
                          onChange={(v) => setWeight(ex, i, v)}
                        />
                      </div>
                      <span className="w-5 shrink-0 text-xs text-muted-foreground">кг</span>
                    </div>
                  ) : (
                    <span className="flex-1 text-sm text-muted-foreground">{ex.reps}</span>
                  )}
                  <button
                    type="button"
                    aria-label={`Подход ${i + 1}: ${l.done ? 'снять отметку' : 'выполнен'}`}
                    aria-pressed={l.done}
                    onClick={() => toggleSet(ex, i)}
                    className={cn(
                      'grid size-12 shrink-0 place-items-center rounded-full border transition-transform active:scale-90',
                      l.done ? 'border-transparent bg-primary text-primary-foreground' : 'border-white/20 text-transparent',
                    )}
                  >
                    <Check className="size-5" strokeWidth={2.6} />
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-3 flex gap-2">
              <GhostButton className="h-10 flex-1 text-muted-foreground" onClick={() => addSet(ex)}>
                <Plus className="size-4" /> Подход
              </GhostButton>
              {ex.setLogs.length > 1 && (
                <GhostButton className="h-10 text-muted-foreground" onClick={() => removeSet(ex)}>
                  <Minus className="size-4" /> Убрать
                </GhostButton>
              )}
            </div>

            {next && (
              <button
                type="button"
                onClick={() => setOpenId(next.exerciseId)}
                className="mt-4 flex w-full items-center justify-between gap-3 border-t border-border pt-4 text-left"
              >
                <span className="min-w-0 text-sm text-muted-foreground">
                  Далее: <span className="text-foreground">{next.name}</span>
                </span>
                <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              </button>
            )}
          </Card>
        )
      })}

      <div className="mt-2 flex flex-col gap-3">
        <TextArea
          label="Заметка о тренировке"
          placeholder="Как прошла тренировка, как самочувствие"
          rows={2}
          value={session.note}
          onChange={(v) => updateSession(session.id, (s) => ({ ...s, note: v }))}
        />
        <PrimaryButton onClick={finish}>
          {doneCount === total ? 'Завершить тренировку' : `Завершить (${doneCount} из ${total})`}
        </PrimaryButton>
        <button type="button" onClick={cancel} className="h-11 text-sm text-destructive">
          Отменить тренировку
        </button>
      </div>
    </div>
  )
}

function CheckCircle({ done }: { done: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-8 shrink-0 place-items-center rounded-full border',
        done ? 'border-transparent bg-primary text-primary-foreground' : 'border-white/25',
      )}
    >
      {done && <Check className="size-4" strokeWidth={3} />}
    </span>
  )
}
