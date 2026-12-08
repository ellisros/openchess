import type { Color, Move } from 'chess.js'
import { ArrowUpDown, LoaderCircle, Plus, SlidersHorizontal, Undo2, Volume2, VolumeOff } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AnimatedShinyText } from '@/components/ui/animated-shiny-text'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { playSound } from '@/lib/sounds'
import type { Settings } from '@/lib/settings'
import { ColorPicker } from './ColorPicker'
import { IconButton } from './IconButton'
import { LevelSlider } from './LevelSlider'
import { MoveList } from './MoveList'

interface StatusProps {
  result: { title: string; sub: string } | null
  thinking: boolean
  engineReady: boolean
  engineError: string | null
  inCheck: boolean
  turn: Color
  onRetry: () => void
}

export function Status({ result, thinking, engineReady, engineError, inCheck, turn, onRetry }: StatusProps) {
  if (engineError)
    return (
      <Alert variant="destructive">
        <AlertTitle>Stockfish stopped</AlertTitle>
        <AlertDescription>
          <p>{engineError}</p>
          <Button size="sm" variant="outline" className="mt-2" onClick={onRetry}>
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    )

  const headline = result ? (
    <span className="font-display text-2xl leading-none font-medium">{result.title}</span>
  ) : thinking ? (
    <AnimatedShinyText className="font-display text-2xl leading-none font-medium text-foreground/50">Stockfish is thinking</AnimatedShinyText>
  ) : (
    <span className="font-display text-2xl leading-none font-medium">Your move</span>
  )

  return (
    <div className="space-y-1.5" aria-live="polite">
      <div className="flex items-center justify-between gap-3">
        {headline}
        {!result && inCheck && <Badge variant="destructive">Check</Badge>}
      </div>
      <p className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
        {result ? (
          result.sub
        ) : !engineReady ? (
          <>
            <LoaderCircle className="size-3.5 animate-spin" /> Loading Stockfish…
          </>
        ) : (
          `${turn === 'w' ? 'White' : 'Black'} to move`
        )}
      </p>
    </div>
  )
}

interface ToolbarProps {
  settings: Settings
  update: (patch: Partial<Settings>) => void
  canUndo: boolean
  onUndo: () => void
  onFlip: () => void
  onNewGame: () => void
  onOpenSettings: () => void
}

export function Toolbar({ settings, update, canUndo, onUndo, onFlip, onNewGame, onOpenSettings }: ToolbarProps) {
  return (
    <div className="flex items-center gap-1.5">
      <IconButton label="Undo move" variant="outline" size="icon" disabled={!canUndo} onClick={onUndo}>
        <Undo2 />
      </IconButton>
      <IconButton label="Flip board" variant="outline" size="icon" onClick={onFlip}>
        <ArrowUpDown />
      </IconButton>
      <Popover>
        <PopoverTrigger asChild>
          <IconButton label="Sound" variant="outline" size="icon">
            {settings.soundOn && settings.volume > 0 ? <Volume2 /> : <VolumeOff />}
          </IconButton>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-60 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium">Sound effects</span>
            <Switch aria-label="Sound effects" checked={settings.soundOn} onCheckedChange={(soundOn) => update({ soundOn })} />
          </div>
          <Slider
            min={0}
            max={1}
            step={0.05}
            value={[settings.volume]}
            disabled={!settings.soundOn}
            aria-label="Volume"
            onValueChange={([volume]) => update({ volume })}
            onValueCommit={([volume]) => playSound('move', volume)}
          />
        </PopoverContent>
      </Popover>
      <IconButton label="Settings" variant="outline" size="icon" onClick={onOpenSettings}>
        <SlidersHorizontal />
      </IconButton>
      <Button className="ml-auto" onClick={onNewGame}>
        <Plus /> New game
      </Button>
    </div>
  )
}

const tab = 'h-full flex-none px-0.5 text-[13px] after:bottom-[-1px]'

export function SidePanel({ history, settings, update }: { history: Move[]; settings: Settings; update: (patch: Partial<Settings>) => void }) {
  return (
    <Tabs defaultValue="moves" className="min-h-0 flex-1 gap-0 overflow-hidden rounded-md border bg-card/60">
      <TabsList variant="line" className="h-10 w-full shrink-0 justify-start gap-5 border-b px-4">
        <TabsTrigger value="moves" className={tab}>
          Moves
        </TabsTrigger>
        <TabsTrigger value="game" className={tab}>
          Game
        </TabsTrigger>
      </TabsList>
      <TabsContent value="moves" className="min-h-0">
        <MoveList history={history} />
      </TabsContent>
      <TabsContent value="game" className="min-h-0 space-y-6 overflow-y-auto p-4">
        <div className="space-y-3">
          <h3 className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">Difficulty</h3>
          <LevelSlider level={settings.level} onChange={(level) => update({ level })} />
        </div>
        <div className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h3 className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">Play as</h3>
            <span className="text-xs text-muted-foreground">Next game</span>
          </div>
          <ColorPicker value={settings.playerColor} onChange={(playerColor) => update({ playerColor })} />
        </div>
      </TabsContent>
    </Tabs>
  )
}
