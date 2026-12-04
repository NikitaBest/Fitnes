'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { formatDMY, formatLong, todayKey } from '@/lib/dates'
import { uid } from '@/lib/seed'
import { deleteDiaryEntry, deleteSession, saveDiaryEntry, updateSession } from '@/lib/store'
import { FEELINGS, type AppState, type DiaryEntry, type Feeling, type Session } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Chip, Field, IconButton, PrimaryButton, ScaleChips, Sheet, TextArea } from '../ui-kit'
import { ScreenHeader } from '../screen-header'

type Segment = 'feel' | 'workouts'

export function DiaryScreen({ state, onGoToday }: { state: AppState; onGoToday: () => void }) {
  const [segment, setSegment] = useState<Segment>('feel')
  const [entry, setEntry] = useState<DiaryEntry | null>(null)
  const [sessionId, setSessionId] = useState<string | null>(null)

  const sessions = state.sessions.filter((s) => s.finished)
  const openSession = sessions.find((s) => s.id === sessionId) ?? null
  const hasActive = state.sessions.some((s) => !s.finished)

  const newEntry = () => setEntry({ id: uid(), date: todayKey(), feelings: [], pain: null, note: '' })

  return (
    <div className="flex flex-col gap-3">
      <ScreenHeader
        title="Дневник"
        subtitle="Самочувствие и тренировки"
        action={
          segment === 'feel' ? (
            <IconButton label="Новая запись о самочувствии" onClick={newEntry}>
              <Plus className="size-6" />
            </IconButton>
          ) : undefined
        }
      />

      <div role="tablist" aria-label="Раздел дневника" className="flex rounded-full bg-secondary p-1">
        {(
          [
            ['feel', 'Самочувствие'],
            ['workouts', 'Тренировки'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={segment === id}
            onClick={() => setSegment(id)}
            className={cn(
              'h-11 flex-1 rounded-full text-sm font-medium transition-colors',
              segment === id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {segment === 'feel' && (
        <>
          {state.diary.length === 0 && (
            <div className="surface mt-2 flex flex-col items-start gap-4 rounded-[28px] p-5">
              <p className="text-lg font-semibold">Записей пока нет</p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Отмечай, как себя чувствуешь: боль в спине, усталость, слабость или всё хорошо. Потом всё можно скачать.
              </p>
              <PrimaryButton className="h-12" onClick={newEntry}>
                Добавить запись
              </PrimaryButton>
            </div>
          )}
          <ul className="flex flex-col gap-2">
            {state.diary.map((d) => (
              <li key={d.id}>
                <button
                  type="button"
                  onClick={() => setEntry(d)}
                  className="surface flex w-full flex-col gap-2 rounded-[24px] p-4 text-left active:scale-[0.98]"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-semibold">{formatLong(d.date)}</span>
                    {d.pain !== null && <span className="text-sm text-muted-foreground">боль {d.pain}/10</span>}
                  </div>
                  {d.feelings.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {d.feelings.map((f) => {
                        const meta = FEELINGS.find((x) => x.id === f)
                        return (
                          <span
                            key={f}
                            className={cn(
                              'rounded-full bg-secondary px-3 py-1 text-xs font-medium',
                              meta?.tone === 'good' ? 'text-success' : 'text-foreground',
                            )}
                          >
                            {meta?.label}
                          </span>
                        )
                      })}
                    </div>
                  )}
                  {d.note && <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{d.note}</p>}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {segment === 'workouts' && (
        <>
          {sessions.length === 0 && (
            <div className="surface mt-2 rounded-[28px] p-5">
              <p className="text-lg font-semibold">Завершённых тренировок пока нет</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Здесь появится история: что делал и с какими весами.
              </p>
            </div>
          )}
          <ul className="flex flex-col gap-2">
            {sessions.map((s) => {
              const total = s.exercises.length
              const done = s.exercises.filter((e) => e.setLogs.every((l) => l.done)).length
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => setSessionId(s.id)}
                    className="surface flex w-full items-center justify-between gap-3 rounded-[24px] px-5 py-4 text-left active:scale-[0.98]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{s.name}</p>
                      <p className="text-sm text-muted-foreground">{formatLong(s.date)}</p>
                    </div>
                    <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                      {done}/{total}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </>
      )}

      <EntrySheet key={entry?.id ?? 'none'} entry={entry} exists={!!entry && state.diary.some((d) => d.id === entry.id)} onClose={() => setEntry(null)} />

      <Sheet open={!!openSession} onClose={() => setSessionId(null)} title={openSession?.name ?? ''}>
        {openSession && (
          <SessionDetail
            session={openSession}
            canEdit={!hasActive}
            onEdit={() => {
              updateSession(openSession.id, (s) => ({ ...s, finished: false }))
              setSessionId(null)
              onGoToday()
            }}
            onDelete={() => {
              if (window.confirm('Удалить эту тренировку из истории?')) {
                deleteSession(openSession.id)
                setSessionId(null)
              }
            }}
          />
        )}
      </Sheet>
    </div>
  )
}

function SessionDetail({
  session,
  canEdit,
  onEdit,
  onDelete,
}: {
  session: Session
  canEdit: boolean
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <div className="flex flex-col gap-4 pb-2">
      <p className="text-sm text-muted-foreground">{formatDMY(session.date)}</p>
      <ul className="flex flex-col gap-3">
        {session.exercises.map((e) => {
          const allDone = e.setLogs.every((l) => l.done)
          return (
            <li key={e.exerciseId} className="flex items-baseline justify-between gap-3 text-sm">
              <span className={cn('min-w-0 text-pretty', !allDone && 'text-muted-foreground')}>{e.name}</span>
              <span className="shrink-0 font-medium tabular-nums">
                {e.weighted
                  ? e.setLogs.map((l) => (l.done || l.weight ? (l.weight ?? '—') : '—')).join(' · ') + ' кг'
                  : allDone
                    ? 'сделано'
                    : 'не сделано'}
              </span>
            </li>
          )
        })}
      </ul>
      {session.note && <p className="text-sm leading-relaxed text-muted-foreground">{session.note}</p>}
      {canEdit && (
        <PrimaryButton onClick={onEdit} className="h-12">
          Редактировать веса
        </PrimaryButton>
      )}
      <button type="button" onClick={onDelete} className="h-11 text-sm text-destructive">
        Удалить тренировку
      </button>
    </div>
  )
}

function EntrySheet({ entry, exists, onClose }: { entry: DiaryEntry | null; exists: boolean; onClose: () => void }) {
  const [draft, setDraft] = useState<DiaryEntry | null>(entry)
  if (!entry || !draft) return null

  const toggle = (f: Feeling) =>
    setDraft({
      ...draft,
      feelings: draft.feelings.includes(f) ? draft.feelings.filter((x) => x !== f) : [...draft.feelings, f],
    })

  const canSave = draft.feelings.length > 0 || draft.pain !== null || draft.note.trim() !== ''

  return (
    <Sheet open onClose={onClose} title={exists ? 'Запись' : 'Как ты себя чувствуешь?'}>
      <div className="flex flex-col gap-5 pb-2">
        <Field label="Дата">
          <input
            type="date"
            aria-label="Дата записи"
            value={draft.date}
            onChange={(e) => e.target.value && setDraft({ ...draft, date: e.target.value })}
            className="h-12 rounded-2xl bg-secondary px-4 outline-none [color-scheme:dark]"
          />
        </Field>

        <Field label="Состояние">
          <div className="flex flex-wrap gap-2">
            {FEELINGS.map((f) => (
              <Chip key={f.id} active={draft.feelings.includes(f.id)} onClick={() => toggle(f.id)}>
                {f.label}
              </Chip>
            ))}
          </div>
        </Field>

        <Field label="Уровень боли" hint="0 — нет, 10 — сильная">
          <ScaleChips label="Уровень боли" value={draft.pain} onChange={(v) => setDraft({ ...draft, pain: v })} />
        </Field>

        <TextArea
          label="Заметка"
          placeholder="Где болит, когда началось, что делал"
          rows={3}
          value={draft.note}
          onChange={(v) => setDraft({ ...draft, note: v })}
        />

        <PrimaryButton
          disabled={!canSave}
          onClick={() => {
            saveDiaryEntry({ ...draft, note: draft.note.trim() })
            onClose()
          }}
        >
          Сохранить
        </PrimaryButton>
        {exists && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Удалить эту запись?')) {
                deleteDiaryEntry(draft.id)
                onClose()
              }
            }}
            className="h-12 text-sm text-destructive"
          >
            Удалить запись
          </button>
        )}
      </div>
    </Sheet>
  )
}
