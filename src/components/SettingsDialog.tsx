import type { ReactNode } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { BOARD_THEMES, PIECE_STYLES, type BoardThemeId, type PieceStyleId, type Settings } from '@/lib/settings'
import { playSound } from '@/lib/sounds'
import { cn } from '@/lib/utils'
import { ColorPicker } from './ColorPicker'
import { LevelSlider } from './LevelSlider'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  settings: Settings
  onChange: (patch: Partial<Settings>) => void
}

const tab = 'h-full flex-none px-0.5 text-[13px] after:bottom-[-1px]'

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 py-3.5">
      <div>
        <div className="text-[13px] font-medium">{label}</div>
        {hint && <div className="mt-0.5 text-xs text-muted-foreground">{hint}</div>}
      </div>
      {children}
    </div>
  )
}

function Section({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between">
        <h3 className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">{label}</h3>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
    </section>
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
            className={cn('flex flex-col items-center gap-1.5 rounded-md p-1.5 text-[11px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring', on ? 'bg-accent text-foreground ring-1 ring-brass/70' : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground')}
          >
            <span className="grid aspect-square w-full grid-cols-4 overflow-hidden rounded-[3px]">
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
      <DialogContent className="gap-0 p-0 sm:max-w-md">
        <DialogHeader className="px-5 pt-5 pb-4">
          <DialogTitle className="font-display text-xl font-medium">Settings</DialogTitle>
          <DialogDescription className="sr-only">Difficulty, board, piece and sound settings. Changes save automatically.</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="game" className="gap-0">
          <TabsList variant="line" className="h-10 w-full justify-start gap-5 border-y px-5">
            <TabsTrigger value="game" className={tab}>Game</TabsTrigger>
            <TabsTrigger value="board" className={tab}>Board</TabsTrigger>
            <TabsTrigger value="sound" className={tab}>Sound</TabsTrigger>
          </TabsList>

          <div className="min-h-[340px] px-5 py-5">
            <TabsContent value="game" className="space-y-7">
              <Section label="Difficulty">
                <LevelSlider level={settings.level} onChange={(level) => onChange({ level })} />
              </Section>
              <Section label="Play as" hint="Applies to the next game">
                <ColorPicker value={settings.playerColor} onChange={(playerColor) => onChange({ playerColor })} />
              </Section>
            </TabsContent>

            <TabsContent value="board" className="space-y-7">
              <Section label="Board theme">
                <ThemeSwatches value={settings.boardTheme} onChange={(boardTheme) => onChange({ boardTheme })} />
              </Section>
              <Section label="Piece appearance">
                <ToggleGroup type="single" variant="outline" value={settings.pieceStyle} onValueChange={(v) => v && onChange({ pieceStyle: v as PieceStyleId })} aria-label="Piece appearance" className="grid w-full grid-cols-3">
                  {(Object.keys(PIECE_STYLES) as PieceStyleId[]).map((id) => (
                    <ToggleGroupItem key={id} value={id} className="h-9 text-[13px] data-[state=on]:bg-accent data-[state=on]:ring-1 data-[state=on]:ring-brass/70">
                      {PIECE_STYLES[id]}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </Section>
              <div className="divide-y rounded-md border px-4">
                <Row label="Animate pieces" hint="Smooth sliding when pieces move">
                  <Switch aria-label="Animate pieces" checked={settings.animations} onCheckedChange={(animations) => onChange({ animations })} />
                </Row>
              </div>
            </TabsContent>

            <TabsContent value="sound" className="space-y-1">
              <div className="divide-y rounded-md border px-4">
                <Row label="Sound effects" hint="Moves, captures, checks and results">
                  <Switch aria-label="Sound effects" checked={settings.soundOn} onCheckedChange={(soundOn) => onChange({ soundOn })} />
                </Row>
                <div className={cn('py-3.5 transition-opacity', !settings.soundOn && 'pointer-events-none opacity-40')}>
                  <div className="mb-3 flex items-baseline justify-between">
                    <span className="text-[13px] font-medium">Volume</span>
                    <span className="font-mono text-xs text-muted-foreground">{Math.round(settings.volume * 100)}%</span>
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
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
