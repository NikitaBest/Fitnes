'use client'

import { Plus } from 'lucide-react'
import { todayKey, weekdayOf, WEEKDAYS_FULL } from '@/lib/dates'
import type { AppState } from '@/lib/types'
import { cn } from '@/lib/utils'
import { IconButton } from '../ui-kit'
import { ScreenHeader } from '../screen-header'

export function PlanScreen({
  state,
  onEdit,
  onCreate,
}: {
  state: AppState
  onEdit: (id: string) => void
  onCreate: (day: number | null) => void
}) {
  const today = weekdayOf(todayKey())
  const unassigned = state.workouts.filter((w) => w.days.length === 0)

  return (
    <div className="flex flex-col gap-3">
      <ScreenHeader
        title="План"
        subtitle="Что и в какой день недели"
        action={
          <IconButton label="Новая тренировка" onClick={() => onCreate(null)}>
            <Plus className="size-6" />
          </IconButton>
        }
      />

      <ul className="flex flex-col gap-2">
        {WEEKDAYS_FULL.map((name, day) => {
          const list = state.workouts.filter((w) => w.days.includes(day))
          const isToday = day === today
          return (
            <li key={day} className={cn('surface rounded-[24px] p-4', isToday && 'border-white/25')}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold">{name}</h2>
                  {isToday && (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                      сегодня
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  aria-label={`Добавить тренировку на ${name.toLowerCase()}`}
                  onClick={() => onCreate(day)}
                  className="grid size-9 place-items-center rounded-full bg-secondary text-muted-foreground active:scale-90"
                >
                  <Plus className="size-4" />
                </button>
              </div>

              {list.length === 0 ? (
                <p className="mt-1 text-sm text-muted-foreground/70">Отдых</p>
              ) : (
                <ul className="mt-2 flex flex-col gap-2">
                  {list.map((w) => (
                    <li key={w.id}>
                      <button
                        type="button"
                        onClick={() => onEdit(w.id)}
                        className="flex w-full items-center justify-between gap-3 rounded-2xl bg-secondary px-4 py-3 text-left active:scale-[0.98]"
                      >
                        <span className="min-w-0 truncate font-medium">{w.name}</span>
                        <span className="shrink-0 text-sm text-muted-foreground">{w.exercises.length} упр.</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ul>

      {unassigned.length > 0 && (
        <section aria-labelledby="unassigned" className="mt-3 flex flex-col gap-2">
          <h2 id="unassigned" className="px-2 text-sm font-medium text-muted-foreground">
            Без привязки к дню
          </h2>
          {unassigned.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => onEdit(w.id)}
              className="surface flex items-center justify-between gap-3 rounded-[24px] px-5 py-4 text-left active:scale-[0.98]"
            >
              <span className="min-w-0 truncate font-medium">{w.name}</span>
              <span className="shrink-0 text-sm text-muted-foreground">{w.exercises.length} упр.</span>
            </button>
          ))}
        </section>
      )}
    </div>
  )
}
