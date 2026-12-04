'use client'

import { useRef, useState } from 'react'
import { Download, FileSpreadsheet, FileText, Plus, RotateCcw, Upload } from 'lucide-react'
import { ageFrom, formatDMY } from '@/lib/dates'
import {
  exportDiaryCsv,
  exportJson,
  exportMeasurementsCsv,
  exportReport,
  exportWorkoutsCsv,
} from '@/lib/export'
import { importState, resetAll, setProfile } from '@/lib/store'
import { MEASURES, type AppState, type Measurement } from '@/lib/types'
import { Field, GhostButton, IconButton, NumberInput, PrimaryButton, Sheet, Spark } from '../ui-kit'
import { MeasurementSheet } from '../measurement-sheet'
import { ScreenHeader } from '../screen-header'

function delta(cur: number | null, prev: number | null | undefined) {
  if (cur === null || prev === null || prev === undefined) return null
  const d = Math.round((cur - prev) * 10) / 10
  if (d === 0) return '0'
  return d > 0 ? `+${d}` : `${d}`.replace('-', '−')
}

export function MeScreen({ state }: { state: AppState }) {
  const [sheet, setSheet] = useState<{ editing: Measurement | null } | null>(null)
  const [dataOpen, setDataOpen] = useState(false)

  const list = state.measurements
  const latest = list[0] ?? null
  const prev = list[1] ?? null
  const age = ageFrom(state.profile.birthDate)

  const series = (key: 'weight' | 'waist' | 'belly') =>
    [...list]
      .reverse()
      .map((m) => m[key])
      .filter((v): v is number => v !== null)

  return (
    <div className="flex flex-col gap-3">
      <ScreenHeader
        title="Обо мне"
        subtitle="Данные и замеры тела"
        action={
          <IconButton label="Новый замер" onClick={() => setSheet({ editing: null })}>
            <Plus className="size-6" />
          </IconButton>
        }
      />

      <section aria-labelledby="profile" className="surface flex flex-col gap-4 rounded-[28px] p-5">
        <h2 id="profile" className="text-lg font-semibold">
          Профиль
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Рост">
            <NumberInput
              label="Рост, см"
              suffix="см"
              value={state.profile.height}
              onChange={(v) => setProfile({ height: v })}
            />
          </Field>
          <Field label="Возраст" hint={age === null ? 'укажи дату' : undefined}>
            <div className="flex h-12 items-center rounded-2xl bg-secondary px-4 text-lg font-medium">
              {age === null ? '—' : `${age} лет`}
            </div>
          </Field>
        </div>
        <Field label="Дата рождения">
          <input
            type="date"
            aria-label="Дата рождения"
            value={state.profile.birthDate}
            onChange={(e) => setProfile({ birthDate: e.target.value })}
            className="h-12 rounded-2xl bg-secondary px-4 outline-none [color-scheme:dark]"
          />
        </Field>
        {latest?.weight != null && state.profile.height ? (
          <p className="text-sm text-muted-foreground">
            Вес {latest.weight} кг · индекс массы тела{' '}
            <span className="font-medium text-foreground">
              {(latest.weight / (state.profile.height / 100) ** 2).toFixed(1)}
            </span>
          </p>
        ) : null}
      </section>

      <section aria-labelledby="latest" className="surface flex flex-col gap-4 rounded-[28px] p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="latest" className="text-lg font-semibold">
            Последний замер
          </h2>
          {latest && <span className="text-sm text-muted-foreground">{formatDMY(latest.date)}</span>}
        </div>

        {!latest && (
          <div className="flex flex-col items-start gap-3">
            <p className="text-sm text-muted-foreground">Пока нет замеров.</p>
            <PrimaryButton className="h-12" onClick={() => setSheet({ editing: null })}>
              Добавить замер
            </PrimaryButton>
          </div>
        )}

        {latest && (
          <>
            <ul className="flex flex-col">
              {MEASURES.map((m) => {
                const v = latest[m.key]
                if (v === null) return null
                const d = delta(v, prev?.[m.key])
                return (
                  <li key={m.key} className="flex items-baseline justify-between gap-3 border-t border-border py-3 first:border-t-0 first:pt-0">
                    <span className="text-sm text-muted-foreground">{m.label}</span>
                    <span className="flex items-baseline gap-2">
                      {d && <span className="text-xs tabular-nums text-muted-foreground">{d}</span>}
                      <span className="text-lg font-semibold tabular-nums">
                        {v} <span className="text-sm font-normal text-muted-foreground">{m.unit}</span>
                      </span>
                    </span>
                  </li>
                )
              })}
            </ul>
            <GhostButton onClick={() => setSheet({ editing: null })}>
              <Plus className="size-4" /> Новый замер
            </GhostButton>
          </>
        )}
      </section>

      {list.length > 1 && (
        <section aria-labelledby="trends" className="surface flex flex-col gap-5 rounded-[28px] p-5">
          <h2 id="trends" className="text-lg font-semibold">
            Динамика
          </h2>
          {(
            [
              ['weight', 'Вес, кг'],
              ['waist', 'Талия, см'],
              ['belly', 'Живот, см'],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <p className="mb-1 text-sm text-muted-foreground">{label}</p>
              <Spark values={series(key)} />
            </div>
          ))}
        </section>
      )}

      {list.length > 0 && (
        <section aria-labelledby="history" className="mt-2 flex flex-col gap-2">
          <h2 id="history" className="px-2 text-sm font-medium text-muted-foreground">
            История замеров
          </h2>
          {list.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSheet({ editing: m })}
              className="surface flex items-center justify-between gap-3 rounded-[24px] px-5 py-4 text-left active:scale-[0.98]"
            >
              <span className="font-medium">{formatDMY(m.date)}</span>
              <span className="text-sm text-muted-foreground tabular-nums">
                {[m.weight !== null && `${m.weight} кг`, m.waist !== null && `талия ${m.waist}`]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </button>
          ))}
        </section>
      )}

      <GhostButton className="mt-4 h-14" onClick={() => setDataOpen(true)}>
        <Download className="size-5" /> Скачать и сохранить данные
      </GhostButton>

      <MeasurementSheet
        open={!!sheet}
        onClose={() => setSheet(null)}
        editing={sheet?.editing ?? null}
        previous={sheet?.editing ? null : latest}
      />
      <DataSheet open={dataOpen} onClose={() => setDataOpen(false)} state={state} />
    </div>
  )
}

function DataSheet({ open, onClose, state }: { open: boolean; onClose: () => void; state: AppState }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<string | null>(null)

  const onFile = async (file: File | undefined) => {
    if (!file) return
    try {
      importState(await file.text())
      setMessage('Данные восстановлены')
    } catch {
      setMessage('Не удалось прочитать файл')
    }
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <Sheet open={open} onClose={onClose} title="Мои данные">
      <div className="flex flex-col gap-5 pb-2">
        <p className="text-sm leading-relaxed text-muted-foreground">
          Данные хранятся только на этом телефоне. Скачивай отчёт и резервную копию — если очистить данные браузера,
          история пропадёт.
        </p>

        <div className="flex flex-col gap-2">
          <PrimaryButton onClick={() => exportReport(state)}>
            <FileText className="size-5" /> Скачать всё о себе
          </PrimaryButton>
          <p className="px-2 text-xs text-muted-foreground">
            Один текстовый файл: профиль, замеры, тренировки с весами и самочувствие.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-muted-foreground">Таблицы (CSV)</p>
          <GhostButton className="justify-start" onClick={() => exportMeasurementsCsv(state)}>
            <FileSpreadsheet className="size-5" /> Замеры
          </GhostButton>
          <GhostButton className="justify-start" onClick={() => exportWorkoutsCsv(state)}>
            <FileSpreadsheet className="size-5" /> Тренировки и веса
          </GhostButton>
          <GhostButton className="justify-start" onClick={() => exportDiaryCsv(state)}>
            <FileSpreadsheet className="size-5" /> Самочувствие
          </GhostButton>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-muted-foreground">Резервная копия</p>
          <GhostButton className="justify-start" onClick={() => exportJson(state)}>
            <Download className="size-5" /> Скачать копию (JSON)
          </GhostButton>
          <GhostButton className="justify-start" onClick={() => fileRef.current?.click()}>
            <Upload className="size-5" /> Восстановить из копии
          </GhostButton>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            aria-label="Файл резервной копии"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
        </div>

        <button
          type="button"
          onClick={() => {
            if (window.confirm('Удалить все данные и вернуть начальное состояние?')) {
              resetAll()
              setMessage('Данные сброшены')
            }
          }}
          className="flex h-12 items-center justify-center gap-2 text-sm text-destructive"
        >
          <RotateCcw className="size-4" /> Сбросить всё
        </button>

        {message && (
          <p role="status" className="text-center text-sm text-muted-foreground">
            {message}
          </p>
        )}
      </div>
    </Sheet>
  )
}
