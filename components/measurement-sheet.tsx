'use client'

import { useState } from 'react'
import { todayKey } from '@/lib/dates'
import { uid } from '@/lib/seed'
import { deleteMeasurement, saveMeasurement } from '@/lib/store'
import { MEASURES, type Measurement } from '@/lib/types'
import { Field, NumberInput, PrimaryButton, Sheet } from './ui-kit'

function blank(date: string): Measurement {
  return {
    id: uid(),
    date,
    weight: null,
    chest: null,
    waist: null,
    belly: null,
    glutes: null,
    thigh: null,
    calf: null,
    biceps: null,
    neck: null,
  }
}

export function MeasurementSheet({
  open,
  onClose,
  editing,
  previous,
}: {
  open: boolean
  onClose: () => void
  editing: Measurement | null
  previous: Measurement | null
}) {
  if (!open) return null
  return <Form key={editing?.id ?? 'new'} onClose={onClose} editing={editing} previous={previous} />
}

function Form({
  onClose,
  editing,
  previous,
}: {
  onClose: () => void
  editing: Measurement | null
  previous: Measurement | null
}) {
  const [draft, setDraft] = useState<Measurement>(() => editing ?? blank(todayKey()))

  const hasAny = MEASURES.some((m) => draft[m.key] !== null)

  const save = () => {
    if (!hasAny || !draft.date) return
    saveMeasurement(draft)
    onClose()
  }

  const remove = () => {
    if (editing && window.confirm('Удалить этот замер?')) {
      deleteMeasurement(editing.id)
      onClose()
    }
  }

  return (
    <Sheet open onClose={onClose} title={editing ? 'Замер' : 'Новый замер'}>
      <div className="flex flex-col gap-4 pb-2">
        <Field label="Дата">
          <input
            type="date"
            aria-label="Дата замера"
            value={draft.date}
            onChange={(e) => e.target.value && setDraft((d) => ({ ...d, date: e.target.value }))}
            className="h-12 rounded-2xl bg-secondary px-4 outline-none [color-scheme:dark]"
          />
        </Field>

        {MEASURES.map((m) => (
          <Field key={m.key} label={m.label} hint={m.hint}>
            <NumberInput
              label={`${m.label}, ${m.unit}`}
              suffix={m.unit}
              placeholder={previous?.[m.key] != null ? String(previous[m.key]) : '—'}
              value={draft[m.key]}
              onChange={(v) => setDraft((d) => ({ ...d, [m.key]: v }))}
            />
          </Field>
        ))}

        <PrimaryButton onClick={save} disabled={!hasAny}>
          Сохранить замер
        </PrimaryButton>
        {editing && (
          <button type="button" onClick={remove} className="h-12 text-sm text-destructive">
            Удалить замер
          </button>
        )}
      </div>
    </Sheet>
  )
}
