'use client'

import { useState } from 'react'
import { CalendarDays, Dumbbell, NotebookPen, User } from 'lucide-react'
import { useAppState } from '@/lib/store'
import { cn } from '@/lib/utils'
import { TodayScreen } from './screens/today'
import { PlanScreen } from './screens/plan'
import { DiaryScreen } from './screens/diary'
import { MeScreen } from './screens/me'
import { WorkoutEditor } from './workout-editor'

export type Tab = 'today' | 'plan' | 'diary' | 'me'

const TABS: { id: Tab; label: string; icon: typeof Dumbbell }[] = [
  { id: 'today', label: 'Сегодня', icon: Dumbbell },
  { id: 'plan', label: 'План', icon: CalendarDays },
  { id: 'diary', label: 'Дневник', icon: NotebookPen },
  { id: 'me', label: 'Обо мне', icon: User },
]

export function AppShell() {
  const state = useAppState()
  const [tab, setTab] = useState<Tab>('today')
  const [editor, setEditor] = useState<{ id: string | null; day: number | null } | null>(null)

  if (!state) {
    return (
      <main className="mx-auto grid min-h-dvh w-full max-w-[430px] place-items-center">
        <p className="text-sm text-muted-foreground">Загрузка…</p>
      </main>
    )
  }

  return (
    <div className="mx-auto min-h-dvh w-full max-w-[430px]">
      <main className="px-4 pb-[calc(112px+env(safe-area-inset-bottom))] pt-[max(env(safe-area-inset-top),20px)]">
        {tab === 'today' && <TodayScreen state={state} onGoPlan={() => setTab('plan')} />}
        {tab === 'plan' && (
          <PlanScreen
            state={state}
            onEdit={(id) => setEditor({ id, day: null })}
            onCreate={(day) => setEditor({ id: null, day })}
          />
        )}
        {tab === 'diary' && <DiaryScreen state={state} onGoToday={() => setTab('today')} />}
        {tab === 'me' && <MeScreen state={state} />}
      </main>

      <nav
        aria-label="Основная навигация"
        className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 border-t border-border bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
      >
        <ul className="flex">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = tab === id
            return (
              <li key={id} className="flex-1">
                <button
                  type="button"
                  onClick={() => setTab(id)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex h-[72px] w-full flex-col items-center justify-center gap-1.5 transition-colors',
                    active ? 'text-foreground' : 'text-muted-foreground/60',
                  )}
                >
                  <Icon className="size-6" strokeWidth={active ? 2.2 : 1.6} />
                  <span className="text-[11px] font-medium">{label}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      {editor && (
        <WorkoutEditor
          key={editor.id ?? `new-${editor.day}`}
          workoutId={editor.id}
          initialDay={editor.day}
          onClose={() => setEditor(null)}
        />
      )}
    </div>
  )
}
