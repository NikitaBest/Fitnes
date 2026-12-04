export interface Exercise {
  id: string
  name: string
  /** например "2" или "2–3" */
  sets: string
  /** например "12–15", "20–30 сек", "10 на сторону" */
  reps: string
  /** нужно ли записывать вес */
  weighted: boolean
  note: string
}

export interface Workout {
  id: string
  name: string
  /** 0 = Пн ... 6 = Вс */
  days: number[]
  warmup: string
  exercises: Exercise[]
}

export interface SetLog {
  weight: number | null
  done: boolean
}

export interface ExerciseLog {
  exerciseId: string
  name: string
  sets: string
  reps: string
  weighted: boolean
  note: string
  setLogs: SetLog[]
}

export interface Session {
  id: string
  workoutId: string
  name: string
  date: string
  warmup: string
  warmupDone: boolean
  exercises: ExerciseLog[]
  finished: boolean
  note: string
}

export type Feeling =
  | 'good'
  | 'tired'
  | 'weak'
  | 'back'
  | 'neck'
  | 'shoulder'
  | 'knee'
  | 'pain'
  | 'sleep'

export const FEELINGS: { id: Feeling; label: string; tone: 'good' | 'bad' }[] = [
  { id: 'good', label: 'Хорошее состояние', tone: 'good' },
  { id: 'tired', label: 'Усталость', tone: 'bad' },
  { id: 'weak', label: 'Слабость', tone: 'bad' },
  { id: 'back', label: 'Боль в спине', tone: 'bad' },
  { id: 'neck', label: 'Боль в шее', tone: 'bad' },
  { id: 'shoulder', label: 'Боль в плече', tone: 'bad' },
  { id: 'knee', label: 'Боль в колене', tone: 'bad' },
  { id: 'pain', label: 'Другая боль', tone: 'bad' },
  { id: 'sleep', label: 'Плохой сон', tone: 'bad' },
]

export interface DiaryEntry {
  id: string
  date: string
  feelings: Feeling[]
  /** 0–10, необязательно */
  pain: number | null
  note: string
}

export type MeasureKey = 'weight' | 'chest' | 'waist' | 'belly' | 'glutes' | 'thigh' | 'calf' | 'biceps' | 'neck'

export const MEASURES: { key: MeasureKey; label: string; hint: string; unit: string }[] = [
  { key: 'weight', label: 'Вес', hint: 'утром, натощак', unit: 'кг' },
  { key: 'chest', label: 'Грудь', hint: 'на уровне сосков, на выдохе', unit: 'см' },
  { key: 'waist', label: 'Талия', hint: 'самое узкое место, выше пупка', unit: 'см' },
  { key: 'belly', label: 'Живот', hint: 'на уровне пупка, расслабленно', unit: 'см' },
  { key: 'glutes', label: 'Ягодицы', hint: 'по самым выступающим точкам', unit: 'см' },
  { key: 'thigh', label: 'Бедро (правое)', hint: 'середина, стоя', unit: 'см' },
  { key: 'calf', label: 'Голень', hint: 'самое широкое место', unit: 'см' },
  { key: 'biceps', label: 'Плечо / бицепс', hint: 'согнутая рука, самая широкая точка', unit: 'см' },
  { key: 'neck', label: 'Шея', hint: 'под кадыком', unit: 'см' },
]

export interface Measurement {
  id: string
  date: string
  weight: number | null
  chest: number | null
  waist: number | null
  belly: number | null
  glutes: number | null
  thigh: number | null
  calf: number | null
  biceps: number | null
  neck: number | null
}

export interface Profile {
  height: number | null
  /** ГГГГ-ММ-ДД */
  birthDate: string
}

export interface AppState {
  version: 2
  profile: Profile
  workouts: Workout[]
  sessions: Session[]
  diary: DiaryEntry[]
  measurements: Measurement[]
}
