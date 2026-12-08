import type { ReactNode } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { BOARD_THEMES, PIECE_STYLES, type BoardThemeId, type PieceStyleId, type Settings } from '@/lib/settings'
import { playSound } from '@/lib/sounds'
import { cn } from '@/lib/utils'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  settings: Settings
  onChange: (patch: Partial<Settings>) => void
}

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="text-sm font-medium text-muted-foreground">{label}</h3>
      {children}
    </section>
  )
}

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 py-3">
      <div>
        <div className="text-sm font-medium">{label}</div>
        {hint && <div className="mt-0.5 text-xs text-muted-foreground">{hint}</div>}
      </div>
      {children}
    </div>
  )
}

function ThemeSwatches({ value, onChange }: { value: BoardThemeId; onChange: (id: BoardThemeId) => void }) {
  return (
    <div role="radiogroup" aria-label="Board theme" className="grid grid-cols-5 gap-2">
      {(Object.keys(BOARD_THEMES) as BoardThemeId[]).map((id) => {
        const t = BOARD_THEMES[id]
        const on = id === value
        return (
          <button
            key={id}
            role="radio"
            aria-checked={on}
            aria-label={t.label}
            onClick={() => onChange(id)}
            className={cn('flex flex-col items-center gap-1.5 rounded-md border p-1.5 text-xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring', on ? 'border-brand bg-brand/10 text-foreground' : 'border-transparent text-muted-foreground hover:bg-accent hover:text-foreground')}
          >
            <span className="grid aspect-square w-full grid-cols-4 overflow-hidden rounded-sm">
              {Array.from({ length: 16 }, (_, i) => (
                <span key={i} style={{ background: (i + Math.floor(i / 4)) % 2 === 0 ? t.light : t.dark }} />
              ))}
            </span>
            {t.label}
          </button>
        )
      })}
    </div>
  )
}

export function SettingsDialog({ open, onOpenChange, settings, onChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Settings</DialogTitle>
          <DialogDescription className="sr-only">Board, piece and sound settings. Changes save automatically.</DialogDescription>
        </DialogHeader>

        <Section label="Board theme">
          <ThemeSwatches value={settings.boardTheme} onChange={(boardTheme) => onChange({ boardTheme })} />
        </Section>

        <Section label="Piece appearance">
          <ToggleGroup type="single" variant="outline" value={settings.pieceStyle} onValueChange={(v) => v && onChange({ pieceStyle: v as PieceStyleId })} aria-label="Piece appearance" className="grid w-full grid-cols-3">
            {(Object.keys(PIECE_STYLES) as PieceStyleId[]).map((id) => (
              <ToggleGroupItem key={id} value={id} className="h-9 text-sm data-[state=on]:border-brand data-[state=on]:bg-brand/10">
                {PIECE_STYLES[id]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </Section>

        <div className="divide-y rounded-lg border px-4">
          <Row label="Animate pieces" hint="Smooth sliding when pieces move">
            <Switch aria-label="Animate pieces" checked={settings.animations} onCheckedChange={(animations) => onChange({ animations })} />
          </Row>
          <Row label="Sound effects" hint="Moves, captures, checks and results">
            <Switch aria-label="Sound effects" checked={settings.soundOn} onCheckedChange={(soundOn) => onChange({ soundOn })} />
          </Row>
          <div className={cn('py-3 transition-opacity', !settings.soundOn && 'pointer-events-none opacity-40')}>
            <div className="mb-3 flex items-baseline justify-between">
              <span className="text-sm font-medium">Volume</span>
              <span className="text-xs text-muted-foreground tabular-nums">{Math.round(settings.volume * 100)}%</span>
            </div>
            <Slider
              min={0}
              max={1}
              step={0.05}
              value={[settings.volume]}
              disabled={!settings.soundOn}
              aria-label="Volume"
              onValueChange={([volume]) => onChange({ volume })}
              onValueCommit={([volume]) => playSound('move', volume)}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
