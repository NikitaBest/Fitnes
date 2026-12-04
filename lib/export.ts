import { formatDMY } from './dates'
import { FEELINGS, MEASURES, type AppState } from './types'

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function csv(rows: (string | number | null | undefined)[][]) {
  const body = rows
    .map((r) =>
      r
        .map((c) => {
          const v = c === null || c === undefined ? '' : String(c)
          return /[",\n;]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
        })
        .join(','),
    )
    .join('\n')
  return '\uFEFF' + body
}

const stamp = () => new Date().toISOString().slice(0, 10)
const feelingLabel = (id: string) => FEELINGS.find((f) => f.id === id)?.label ?? id

export function exportJson(state: AppState) {
  download(`trainer-backup-${stamp()}.json`, JSON.stringify(state, null, 2), 'application/json')
}

export function exportMeasurementsCsv(state: AppState) {
  const rows: (string | number | null)[][] = [['Дата', ...MEASURES.map((m) => `${m.label} (${m.unit})`)]]
  for (const m of [...state.measurements].reverse()) {
    rows.push([formatDMY(m.date), ...MEASURES.map((f) => m[f.key])])
  }
  download(`zameri-${stamp()}.csv`, csv(rows), 'text/csv')
}

export function exportWorkoutsCsv(state: AppState) {
  const rows: (string | number | null)[][] = [['Дата', 'Тренировка', 'Упражнение', 'План', 'Подход', 'Вес (кг)', 'Выполнено']]
  for (const s of [...state.sessions].filter((x) => x.finished).reverse()) {
    for (const e of s.exercises) {
      e.setLogs.forEach((l, i) => {
        rows.push([formatDMY(s.date), s.name, e.name, `${e.sets} × ${e.reps}`, i + 1, l.weight, l.done ? 'да' : 'нет'])
      })
    }
  }
  download(`trenirovki-${stamp()}.csv`, csv(rows), 'text/csv')
}

export function exportDiaryCsv(state: AppState) {
  const rows: (string | number | null)[][] = [['Дата', 'Состояние', 'Боль (0–10)', 'Заметка']]
  for (const d of [...state.diary].reverse()) {
    rows.push([formatDMY(d.date), d.feelings.map(feelingLabel).join(', '), d.pain, d.note])
  }
  download(`dnevnik-${stamp()}.csv`, csv(rows), 'text/csv')
}

/** Один читаемый файл со всем: профиль, замеры, тренировки, самочувствие */
export function exportReport(state: AppState) {
  const out: string[] = []
  out.push(`ОТЧЁТ О СЕБЕ — ${formatDMY(stamp())}`, '')

  out.push('ПРОФИЛЬ')
  out.push(`Рост: ${state.profile.height ?? '—'} см`)
  if (state.profile.birthDate) out.push(`Дата рождения: ${formatDMY(state.profile.birthDate)}`)
  out.push('')

  out.push('ЗАМЕРЫ')
  if (state.measurements.length === 0) out.push('Пока нет записей')
  for (const m of state.measurements) {
    out.push(formatDMY(m.date))
    for (const f of MEASURES) {
      const v = m[f.key]
      if (v !== null) out.push(`  ${f.label}: ${v} ${f.unit}`)
    }
  }
  out.push('')

  out.push('ТРЕНИРОВКИ')
  const done = state.sessions.filter((s) => s.finished)
  if (done.length === 0) out.push('Пока нет записей')
  for (const s of done) {
    out.push(`${formatDMY(s.date)} — ${s.name}`)
    for (const e of s.exercises) {
      const sets = e.setLogs
        .map((l) => (e.weighted ? `${l.weight ?? '—'} кг${l.done ? '' : ' (не выполнен)'}` : l.done ? 'сделан' : 'не сделан'))
        .join(' / ')
      out.push(`  ${e.name} (${e.sets} × ${e.reps}): ${sets}`)
    }
    if (s.note) out.push(`  Заметка: ${s.note}`)
  }
  out.push('')

  out.push('САМОЧУВСТВИЕ')
  if (state.diary.length === 0) out.push('Пока нет записей')
  for (const d of state.diary) {
    const parts = [d.feelings.map(feelingLabel).join(', ')]
    if (d.pain !== null) parts.push(`боль ${d.pain}/10`)
    if (d.note) parts.push(d.note)
    out.push(`${formatDMY(d.date)}: ${parts.filter(Boolean).join(' · ')}`)
  }

  download(`otchet-${stamp()}.txt`, out.join('\n'), 'text/plain;charset=utf-8')
}
