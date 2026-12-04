import { uid } from './seed'
import type { Exercise } from './types'

export interface ParsedWorkout {
  warmup: string
  exercises: Exercise[]
}

const NO_WEIGHT = /мёртвый жук|мертвый жук|планк|растяжк|мостик|птица/i

/**
 * Разбирает текст вида:
 *   Разминка 8–10 мин.
 *   Жим ногами в тренажёре — 2 × 12–15. Заметка
 *   Планка на коленях — 2 × 20–30 сек.
 */
export function parseWorkoutText(text: string): ParsedWorkout {
  const result: ParsedWorkout = { warmup: '', exercises: [] }
  const lines = text
    .split(/\n+/)
    .map((l) => l.replace(/^[\s\-•*·\d.)]+(?=[A-Za-zА-Яа-яЁё«"])/, '').trim())
    .filter(Boolean)

  for (const line of lines) {
    if (/^разминка/i.test(line)) {
      result.warmup = line.replace(/^разминка[\s:—–-]*/i, '').replace(/\.$/, '').trim() || 'Разминка'
      continue
    }
    const m = line.match(/^(.+?)\s*[—–-]\s*(\d+(?:\s*[–-]\s*\d+)?)\s*[×xхXХ*]\s*(.+)$/)
    if (!m) continue

    const name = m[1].replace(/[«»"]/g, '').trim()
    const sets = m[2].replace(/\s+/g, '')
    const tail = m[3].trim()

    const rep = tail.match(/^(\d+(?:\s*[–-]\s*\d+)?(?:\s*(?:сек|мин)\.?)?(?:\s+на\s+сторону)?)\s*\.?\s*(.*)$/i)
    const reps = (rep ? rep[1] : tail).replace(/\s*([–-])\s*/g, '$1').trim()
    const note = (rep ? rep[2] : '').trim()
    const timed = /сек|мин/i.test(reps)

    result.exercises.push({
      id: uid(),
      name: name.charAt(0).toUpperCase() + name.slice(1),
      sets,
      reps,
      weighted: !timed && !NO_WEIGHT.test(name),
      note,
    })
  }
  return result
}
