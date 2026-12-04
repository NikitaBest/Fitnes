const pad = (n: number) => String(n).padStart(2, '0')

export const WEEKDAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
export const WEEKDAYS_FULL = [
  'Понедельник',
  'Вторник',
  'Среда',
  'Четверг',
  'Пятница',
  'Суббота',
  'Воскресенье',
]
export const WEEKDAYS_PLURAL = ['Понедельникам', 'Вторникам', 'Средам', 'Четвергам', 'Пятницам', 'Субботам', 'Воскресеньям']
export const MONTHS_SHORT = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек']
export const MONTHS_GEN = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
]

export function toKey(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function todayKey() {
  return toKey(new Date())
}

export function fromKey(k: string) {
  const [y, m, d] = k.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(k: string, n: number) {
  const d = fromKey(k)
  d.setDate(d.getDate() + n)
  return toKey(d)
}

/** Пн = 0 ... Вс = 6 */
export function weekdayOf(k: string) {
  return (fromKey(k).getDay() + 6) % 7
}

export function daysBetween(a: string, b: string) {
  return Math.round((fromKey(b).getTime() - fromKey(a).getTime()) / 86400000)
}

export function formatLong(k: string) {
  const d = fromKey(k)
  return `${WEEKDAYS_FULL[weekdayOf(k)]}, ${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`
}

export function formatShort(k: string) {
  const d = fromKey(k)
  return `${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`
}

export function formatDMY(k: string) {
  const [y, m, d] = k.split('-')
  return `${d}.${m}.${y}`
}

export function ageFrom(birth: string) {
  if (!birth) return null
  const b = fromKey(birth)
  const now = new Date()
  let age = now.getFullYear() - b.getFullYear()
  const beforeBirthday =
    now.getMonth() < b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() < b.getDate())
  if (beforeBirthday) age -= 1
  return age >= 0 && age < 120 ? age : null
}

export function relativeDays(k: string) {
  const n = daysBetween(k, todayKey())
  if (n <= 0) return 'сегодня'
  if (n === 1) return 'вчера'
  return `${n} дн. назад`
}

export function fmtClock(totalSec: number) {
  const s = Math.max(0, Math.floor(totalSec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`
}
