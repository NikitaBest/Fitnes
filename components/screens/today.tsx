'use client'

import { Check, Dumbbell, Moon, Play } from 'lucide-react'
import { formatLong, todayKey, weekdayOf, WEEKDAYS_FULL } from '@/lib/dates'
import { startSession } from '@/lib/store'
import type { AppState, Workout } from '@/lib/types'
import { Card, GhostButton, PrimaryButton } from '../ui-kit'
import { ScreenHeader } from '../screen-header'
import { SessionView } from '../session-view'

export function TodayScreen({ state, onGoPlan }: { state: AppState; onGoPlan: () => void }) {
  const active = state.sessions.find((s) => !s.finished)
  if (active) return <SessionView state={state} session={active} />

  const today = todayKey()
  const wd = weekdayOf(today)
  const todays = state.workouts.filter((w) => w.days.includes(wd))
  const others = state.workouts.filter((w) => !w.days.includes(wd))
  const doneToday = (w: Workout) => state.sessions.some((s) => s.finished && s.date === today && s.workoutId === w.id)

  const upcoming = (() => {
    for (let i = 1; i <= 7; i++) {
      const day = (wd + i) % 7
      const w = state.workouts.find((x) => x.days.includes(day))
      if (w) return { w, day, in: i }
    }
    return null
  })()

  return (
    <div className="flex flex-col gap-3">
      <ScreenHeader title="Сегодня" subtitle={formatLong(today)} />

      {state.workouts.length === 0 && (
        <Card className="flex flex-col items-start gap-4">
          <p className="text-lg font-semibold">Пока нет тренировок</p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Создай тренировку и выбери дни недели — в нужный день она появится здесь.
          </p>
          <PrimaryButton onClick={onGoPlan} className="h-12">
            Создать тренировку
          </PrimaryButton>
        </Card>
      )}

      {todays.map((w) => (
        <WorkoutCard key={w.id} workout={w} done={doneToday(w)} headline="Тренировка на сегодня" />
      ))}

      {state.workouts.length > 0 && todays.length === 0 && (
        <Card className="flex items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-secondary">
            <Moon className="size-6" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-lg font-semibold">Сегодня отдых</p>
            {upcoming && (
              <p className="text-sm text-muted-foreground">
                Ближайшая: {upcoming.w.name}
                {upcoming.w.name.toLowerCase().includes(WEEKDAYS_FULL[upcoming.day].toLowerCase().slice(0, 5))
                  ? ''
                  : ` (${WEEKDAYS_FULL[upcoming.day].toLowerCase()})`}
              </p>
            )}
          </div>
        </Card>
      )}

      {others.length > 0 && (
        <section aria-labelledby="others" className="mt-3 flex flex-col gap-2">
          <h2 id="others" className="px-2 text-sm font-medium text-muted-foreground">
            {todays.length > 0 ? 'Другие тренировки' : 'Всё равно позаниматься'}
          </h2>
          {others.map((w) => (
            <div key={w.id} className="surface flex items-center gap-3 rounded-[24px] py-3 pl-5 pr-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{w.name}</p>
                <p className="text-sm text-muted-foreground">{w.exercises.length} упр.</p>
              </div>
              <GhostButton className="h-11" onClick={() => startSession(w.id)}>
                <Play className="size-4 fill-current" /> Начать
              </GhostButton>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}

function WorkoutCard({ workout, done, headline }: { workout: Workout; done: boolean; headline: string }) {
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{headline}</p>
          <h2 className="mt-1 text-2xl font-semibold leading-tight text-balance">{workout.name}</h2>
        </div>
        {done && (
          <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-sm font-medium text-success">
            <Check className="size-4" aria-hidden /> Сделано
          </span>
        )}
      </div>

      <ol className="flex flex-col gap-2 text-sm">
        {workout.warmup && (
          <li className="flex items-baseline justify-between gap-3 text-muted-foreground">
            <span>Разминка</span>
            <span className="shrink-0">{workout.warmup}</span>
          </li>
        )}
        {workout.exercises.map((e) => (
          <li key={e.id} className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 text-pretty">{e.name}</span>
            <span className="shrink-0 text-muted-foreground tabular-nums">
              {e.sets} × {e.reps}
            </span>
          </li>
        ))}
      </ol>

      {workout.exercises.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Dumbbell className="size-4" aria-hidden /> В тренировке нет упражнений — добавь их во вкладке «План».
        </p>
      ) : (
        <PrimaryButton onClick={() => startSession(workout.id)}>
          <Play className="size-5 fill-current" /> {done ? 'Начать ещё раз' : 'Начать тренировку'}
        </PrimaryButton>
      )}
    </Card>
  )
}
