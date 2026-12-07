import type { ReactNode } from 'react'
import { LEVELS } from '../lib/levels'

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: readonly { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-md bg-bg p-0.5 ring-1 ring-line">
      {options.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={`flex-1 rounded px-3 py-1.5 text-sm transition-colors ${o.value === value ? 'bg-raised text-ink shadow-sm ring-1 ring-line' : 'text-muted hover:text-ink'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${checked ? 'bg-accent' : 'bg-raised ring-1 ring-line'}`}
    >
      <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-4' : ''}`} />
    </button>
  )
}

export function LevelPicker({ level, onChange }: { level: number; onChange: (l: number) => void }) {
  return (
    <div>
      <div role="radiogroup" aria-label="Difficulty" className="grid grid-cols-7 gap-1">
        {LEVELS.map((l, i) => (
          <button
            key={l.name}
            role="radio"
            aria-checked={i === level}
            aria-label={`${l.name}, level ${i + 1}`}
            title={l.name}
            onClick={() => onChange(i)}
            className={`h-8 rounded text-sm font-medium transition-colors ${i === level ? 'bg-accent text-accent-ink' : i < level ? 'bg-raised text-ink ring-1 ring-line hover:bg-white/10' : 'bg-bg text-muted ring-1 ring-line hover:text-ink'}`}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <p className="mt-2 text-sm text-muted">
        <span className="font-medium text-ink">{LEVELS[level].name}</span> · Stockfish skill {LEVELS[level].skill}, up to depth {LEVELS[level].depth}
      </p>
    </div>
  )
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-xs font-medium uppercase tracking-wider text-muted">{label}</h3>
        {hint && <span className="text-xs text-muted/80">{hint}</span>}
      </div>
      {children}
    </div>
  )
}
