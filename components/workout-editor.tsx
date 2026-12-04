'use client'

import { useState } from 'react'
import { ArrowDown, ArrowUp, ClipboardPaste, Plus, Trash2, X } from 'lucide-react'
import { WEEKDAYS_SHORT } from '@/lib/dates'
import { parseWorkoutText } from '@/lib/parse'
import { newExercise, uid } from '@/lib/seed'
import { deleteWorkout, saveWorkout, useAppState } from '@/lib/store'
import type { Exercise, Workout } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Chip, Field, GhostButton, IconButton, PrimaryButton, Screen, Sheet, TextArea, TextInput } from './ui-kit'

export function WorkoutEditor({
  workoutId,
  initialDay,
  onClose,
}: {
  workoutId: string | null
  initialDay: number | null
  onClose: () => void
}) {
  const state = useAppState()
  const existing = workoutId ? state?.workouts.find((w) => w.id === workoutId) : undefined

  const [draft, setDraft] = useState<Workout>(
    () =>
      existing ?? {
        id: uid(),
        name: '',
        days: initialDay === null ? [] : [initialDay],
        warmup: '',
        exercises: [],
      },
  )
  const [pasteOpen, setPasteOpen] = useState(false)
  const [pasteText, setPasteText] = useState('')

  const patch = (p: Partial<Workout>) => setDraft((d) => ({ ...d, ...p }))
  const patchEx = (id: string, p: Partial<Exercise>) =>
    setDraft((d) => ({ ...d, exercises: d.exercises.map((e) => (e.id === id ? { ...e, ...p } : e)) }))
  const removeEx = (id: string) => setDraft((d) => ({ ...d, exercises: d.exercises.filter((e) => e.id !== id) }))
  const moveEx = (index: number, dir: -1 | 1) =>
    setDraft((d) => {
      const list = [...d.exercises]
      const to = index + dir
      if (to < 0 || to >= list.length) return d
      ;[list[index], list[to]] = [list[to], list[index]]
      return { ...d, exercises: list }
    })

  const toggleDay = (day: number) =>
    patch({ days: draft.days.includes(day) ? draft.days.filter((d) => d !== day) : [...draft.days, day].sort() })

  const parsed = pasteText.trim() ? parseWorkoutText(pasteText) : null

  const applyPaste = () => {
    if (!parsed) return
    setDraft((d) => ({
      ...d,
      warmup: parsed.warmup || d.warmup,
      exercises: [...d.exercises, ...parsed.exercises],
    }))
    setPasteText('')
    setPasteOpen(false)
  }

  const canSave = draft.name.trim().length > 0

  const save = () => {
    if (!canSave) return
    saveWorkout({
      ...draft,
      name: draft.name.trim(),
      exercises: draft.exercises.filter((e) => e.name.trim()).map((e) => ({ ...e, name: e.name.trim() })),
    })
    onClose()
  }

  const remove = () => {
    if (window.confirm(`Удалить тренировку «${draft.name || 'без названия'}»?`)) {
      deleteWorkout(draft.id)
      onClose()
    }
  }

  return (
    <Screen label={existing ? 'Редактирование тренировки' : 'Новая тренировка'}>
      <div className="mx-auto flex min-h-full w-full flex-col px-4 pb-[max(env(safe-area-inset-bottom),24px)] pt-[max(env(safe-area-inset-top),20px)]">
        <header className="flex items-center justify-between gap-3 px-2 pb-5 pt-2">
          <h1 className="text-[28px] font-semibold leading-tight text-balance">
            {existing ? 'Тренировка' : 'Новая тренировка'}
          </h1>
          <IconButton label="Закрыть без сохранения" onClick={onClose}>
            <X className="size-5" />
          </IconButton>
        </header>

        <div className="flex flex-col gap-5">
          <Field label="Название">
            <TextInput
              label="Название тренировки"
              placeholder="Например: Тренировка — вторник"
              value={draft.name}
              onChange={(v) => patch({ name: v })}
            />
          </Field>

          <Field label="В какие дни">
            <div className="flex gap-1.5" role="group" aria-label="Дни недели">
              {WEEKDAYS_SHORT.map((label, day) => (
                <Chip
                  key={day}
                  active={draft.days.includes(day)}
                  onClick={() => toggleDay(day)}
                  className="h-11 flex-1 px-0"
                >
                  {label}
                </Chip>
              ))}
            </div>
          </Field>

          <Field label="Разминка" hint="необязательно">
            <TextInput
              label="Разминка"
              placeholder="Например: 8–10 мин"
              value={draft.warmup}
              onChange={(v) => patch({ warmup: v })}
            />
          </Field>

          <section aria-labelledby="exercises" className="flex flex-col gap-3">
            <h2 id="exercises" className="text-sm font-medium text-muted-foreground">
              Упражнения ({draft.exercises.length})
            </h2>

            {draft.exercises.map((e, i) => (
              <div key={e.id} className="surface flex flex-col gap-3 rounded-[24px] p-4">
                <div className="flex items-center gap-2">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-sm font-medium tabular-nums">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <TextInput
                      label={`Название упражнения ${i + 1}`}
                      placeholder="Название упражнения"
                      value={e.name}
                      onChange={(v) => patchEx(e.id, { name: v })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Field label="Подходы">
                    <TextInput
                      label={`Подходы, упражнение ${i + 1}`}
                      placeholder="2–3"
                      value={e.sets}
                      onChange={(v) => patchEx(e.id, { sets: v })}
                    />
                  </Field>
                  <Field label="Повторы / время">
                    <TextInput
                      label={`Повторы, упражнение ${i + 1}`}
                      placeholder="10–12"
                      value={e.reps}
                      onChange={(v) => patchEx(e.id, { reps: v })}
                    />
                  </Field>
                </div>

                <TextInput
                  label={`Заметка, упражнение ${i + 1}`}
                  placeholder="Заметка (необязательно)"
                  value={e.note}
                  onChange={(v) => patchEx(e.id, { note: v })}
                />

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={e.weighted}
                    onClick={() => patchEx(e.id, { weighted: !e.weighted })}
                    className="flex h-10 items-center gap-3 rounded-full bg-secondary pl-4 pr-2 text-sm font-medium active:scale-95"
                  >
                    Записывать вес
                    <span
                      className={cn(
                        'flex h-6 w-10 items-center rounded-full p-0.5 transition-colors',
                        e.weighted ? 'bg-primary' : 'bg-white/15',
                      )}
                    >
                      <span
                        className={cn(
                          'size-5 rounded-full transition-transform',
                          e.weighted ? 'translate-x-4 bg-primary-foreground' : 'translate-x-0 bg-muted-foreground',
                        )}
                      />
                    </span>
                  </button>
                  <div className="flex gap-1">
                    <IconButton label="Выше" onClick={() => moveEx(i, -1)} disabled={i === 0} className="size-10">
                      <ArrowUp className="size-4" />
                    </IconButton>
                    <IconButton
                      label="Ниже"
                      onClick={() => moveEx(i, 1)}
                      disabled={i === draft.exercises.length - 1}
                      className="size-10"
                    >
                      <ArrowDown className="size-4" />
                    </IconButton>
                    <IconButton label="Удалить упражнение" onClick={() => removeEx(e.id)} className="size-10 text-destructive">
                      <Trash2 className="size-4" />
                    </IconButton>
                  </div>
                </div>
              </div>
            ))}

            <div className="flex gap-2">
              <GhostButton
                className="h-14 flex-1"
                onClick={() => setDraft((d) => ({ ...d, exercises: [...d.exercises, newExercise()] }))}
              >
                <Plus className="size-5" /> Упражнение
              </GhostButton>
              <GhostButton className="h-14 flex-1" onClick={() => setPasteOpen(true)}>
                <ClipboardPaste className="size-5" /> Вставить текстом
              </GhostButton>
            </div>
          </section>
        </div>

        <div className="mt-8 flex flex-col gap-2">
          <PrimaryButton onClick={save} disabled={!canSave}>
            Сохранить
          </PrimaryButton>
          {existing && (
            <button type="button" onClick={remove} className="h-12 text-sm text-destructive">
              Удалить тренировку
            </button>
          )}
        </div>
      </div>

      <Sheet open={pasteOpen} onClose={() => setPasteOpen(false)} title="Вставить текстом">
        <div className="flex flex-col gap-4 pb-2">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Вставь список в формате «Название — подходы × повторы». Строка «Разминка …» заполнит разминку.
          </p>
          <TextArea
            label="Текст тренировки"
            rows={8}
            placeholder={'Разминка 8–10 мин.\nЖим ногами — 2 × 12–15\nПланка на коленях — 2 × 20–30 сек.'}
            value={pasteText}
            onChange={setPasteText}
          />
          {parsed && (
            <p role="status" className="text-sm text-muted-foreground">
              Найдено упражнений: <span className="font-medium text-foreground">{parsed.exercises.length}</span>
              {parsed.warmup && ' · разминка'}
            </p>
          )}
          <PrimaryButton onClick={applyPaste} disabled={!parsed || parsed.exercises.length === 0}>
            Добавить в тренировку
          </PrimaryButton>
        </div>
      </Sheet>
    </Screen>
  )
}
