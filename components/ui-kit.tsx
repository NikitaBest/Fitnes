'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { Minus, Plus, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Card({
  className,
  children,
  onClick,
  label,
}: {
  className?: string
  children: ReactNode
  onClick?: () => void
  label?: string
}) {
  const base = 'surface rounded-[28px] p-5 text-left w-full'
  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-label={label} className={cn(base, 'transition-transform active:scale-[0.98]', className)}>
        {children}
      </button>
    )
  }
  return <div className={cn(base, className)}>{children}</div>
}

export function IconButton({
  children,
  label,
  onClick,
  className,
  disabled,
}: {
  children: ReactNode
  label: string
  onClick?: () => void
  className?: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'grid size-12 shrink-0 place-items-center rounded-full bg-secondary text-foreground transition-transform active:scale-95 disabled:opacity-30',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function Ring({
  value,
  size = 72,
  stroke = 4,
  children,
  className,
}: {
  value: number
  size?: number
  stroke?: number
  children?: ReactNode
  className?: string
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const v = Math.min(1, Math.max(0, value))
  return (
    <div className={cn('relative grid shrink-0 place-items-center', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#fff"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v)}
          className="transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <div className="relative">{children}</div>
    </div>
  )
}

export function Chip({
  active,
  onClick,
  children,
  className,
}: {
  active?: boolean
  onClick?: () => void
  children: ReactNode
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'h-10 rounded-full px-4 text-sm font-medium transition-colors active:scale-95',
        active ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function ScaleChips({
  value,
  onChange,
  min = 0,
  max = 10,
  label,
}: {
  value: number | null
  onChange: (v: number | null) => void
  min?: number
  max?: number
  label: string
}) {
  const items = Array.from({ length: max - min + 1 }, (_, i) => min + i)
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1">
      {items.map((n) => {
        const active = value === n
        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(active ? null : n)}
            className={cn(
              'h-10 min-w-0 flex-1 rounded-xl text-sm font-medium tabular-nums transition-colors active:scale-95',
              active ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground',
            )}
          >
            {n}
          </button>
        )
      })}
    </div>
  )
}

export function Stepper({
  value,
  onChange,
  step = 1,
  min = 0,
  max = 99999,
  compact,
  label,
}: {
  value: number
  onChange: (v: number) => void
  step?: number
  min?: number
  max?: number
  compact?: boolean
  label: string
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v * 100) / 100))
  const btn = compact ? 'size-8' : 'size-11'
  return (
    <div className={cn('flex items-center rounded-full bg-secondary', compact ? 'h-10' : 'h-12')}>
      <button
        type="button"
        aria-label={`${label}: меньше`}
        onClick={() => onChange(clamp(value - step))}
        className={cn('grid shrink-0 place-items-center rounded-full text-muted-foreground active:scale-90', btn)}
      >
        <Minus className="size-4" />
      </button>
      <input
        aria-label={label}
        inputMode="decimal"
        value={draft ?? String(value)}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => {
          const t = e.target.value.replace(',', '.')
          setDraft(t)
          const n = parseFloat(t)
          if (!Number.isNaN(n)) onChange(clamp(n))
        }}
        onBlur={() => setDraft(null)}
        className={cn(
          'min-w-0 flex-1 bg-transparent text-center font-medium tabular-nums outline-none',
          compact ? 'w-10 text-base' : 'w-14 text-lg',
        )}
      />
      <button
        type="button"
        aria-label={`${label}: больше`}
        onClick={() => onChange(clamp(value + step))}
        className={cn('grid shrink-0 place-items-center rounded-full text-muted-foreground active:scale-90', btn)}
      >
        <Plus className="size-4" />
      </button>
    </div>
  )
}

export function NumberInput({
  value,
  onChange,
  placeholder,
  label,
  suffix,
}: {
  value: number | null
  onChange: (v: number | null) => void
  placeholder?: string
  label: string
  suffix?: string
}) {
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <label className="flex h-12 items-center gap-2 rounded-2xl bg-secondary px-4">
      <span className="sr-only">{label}</span>
      <input
        inputMode="decimal"
        placeholder={placeholder ?? '—'}
        value={draft ?? (value === null ? '' : String(value))}
        onChange={(e) => {
          const t = e.target.value.replace(',', '.')
          setDraft(t)
          if (t.trim() === '') onChange(null)
          else {
            const n = parseFloat(t)
            if (!Number.isNaN(n)) onChange(n)
          }
        }}
        onBlur={() => setDraft(null)}
        className="min-w-0 flex-1 bg-transparent text-lg font-medium tabular-nums outline-none placeholder:text-muted-foreground/50"
      />
      {suffix && <span className="text-sm text-muted-foreground">{suffix}</span>}
    </label>
  )
}

export function TextArea({
  value,
  onChange,
  placeholder,
  label,
  rows = 3,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  label: string
  rows?: number
}) {
  return (
    <textarea
      aria-label={label}
      value={value}
      rows={rows}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="w-full resize-none rounded-2xl bg-secondary px-4 py-3 leading-relaxed outline-none placeholder:text-muted-foreground/50"
    />
  )
}

export function TextInput({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  label: string
}) {
  return (
    <input
      aria-label={label}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="h-12 w-full rounded-2xl bg-secondary px-4 font-medium outline-none placeholder:text-muted-foreground/50"
    />
  )
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        {hint && <span className="text-xs text-muted-foreground/70">{hint}</span>}
      </div>
      {children}
    </div>
  )
}

export function PrimaryButton({
  children,
  onClick,
  className,
  disabled,
}: {
  children: ReactNode
  onClick?: () => void
  className?: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex h-14 items-center justify-center gap-2 rounded-full bg-primary px-6 text-base font-semibold text-primary-foreground transition-transform active:scale-[0.97] disabled:opacity-40',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function GhostButton({
  children,
  onClick,
  className,
}: {
  children: ReactNode
  onClick?: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex h-12 items-center justify-center gap-2 rounded-full bg-secondary px-5 text-sm font-medium transition-transform active:scale-[0.97]',
        className,
      )}
    >
      {children}
    </button>
  )
}

/** Полноэкранный слой в рамках мобильной колонки */
export function Screen({ children, className, label }: { children: ReactNode; className?: string; label: string }) {
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className={cn(
        'fixed inset-y-0 left-1/2 z-50 w-full max-w-[430px] -translate-x-1/2 overflow-y-auto bg-background animate-in fade-in slide-in-from-bottom-4 duration-300',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-[70] flex justify-center">
      <button
        type="button"
        aria-label="Закрыть"
        onClick={onClose}
        className="absolute inset-0 bg-black/70 animate-in fade-in duration-200"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="surface-flat relative mt-auto flex max-h-[90dvh] w-full max-w-[430px] flex-col rounded-t-[32px] bg-card animate-in slide-in-from-bottom duration-300"
      >
        <div className="flex items-center justify-between px-6 pb-2 pt-5">
          <h2 className="text-xl font-semibold text-balance">{title}</h2>
          <IconButton label="Закрыть" onClick={onClose} className="size-10">
            <X className="size-5" />
          </IconButton>
        </div>
        <div className="flex-1 overflow-y-auto px-6 pb-[max(env(safe-area-inset-bottom),24px)] pt-2">{children}</div>
      </div>
    </div>
  )
}

export function Spark({ values, className }: { values: number[]; className?: string }) {
  if (values.length < 2) {
    return <p className={cn('text-xs text-muted-foreground/70', className)}>Нужно хотя бы 2 записи</p>
  }
  const W = 200
  const H = 56
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * (W - 8) + 4
    const y = H - 6 - ((v - min) / span) * (H - 14)
    return [x, y] as const
  })
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const area = `${pts[0][0]},${H} ${line} ${pts[pts.length - 1][0]},${H}`
  const last = pts[pts.length - 1]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={cn('w-full', className)} role="img" aria-label="График динамики">
      <polygon points={area} fill="rgba(255,255,255,0.06)" />
      <polyline points={line} fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={last[0]} cy={last[1]} r="3.5" fill="#fff" />
    </svg>
  )
}
