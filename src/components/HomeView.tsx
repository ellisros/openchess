import { useEffect, useMemo, useState } from 'react'
import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DEMO_MOVES } from '@/lib/demo'
import { buildPosition } from '@/lib/game'
import type { Settings } from '@/lib/settings'
import { Board } from './Board'
import { ColorPicker } from './ColorPicker'
import { LevelSlider } from './LevelSlider'

/** Non-interactive board that plays through an opening on a loop. */
function DemoBoard({ settings }: { settings: Settings }) {
  const [step, setStep] = useState(0)
  const [run, setRun] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => (step < DEMO_MOVES.length + 3 ? setStep(step + 1) : (setStep(0), setRun(run + 1))), step === 0 ? 1600 : 1100)
    return () => clearTimeout(t)
  }, [step, run])
  const position = useMemo(() => buildPosition(DEMO_MOVES.slice(0, Math.min(step, DEMO_MOVES.length))), [step])
  const last = position.history.at(-1) ?? null

  return (
    <figure>
      <Board
        key={run}
        pieces={position.pieces}
        legalMoves={[]}
        interactive={false}
        playerColor="w"
        orientation="w"
        lastMove={last}
        checkSquare={null}
        theme={settings.boardTheme}
        pieceStyle={settings.pieceStyle}
        animate={settings.animations}
        onMove={() => {}}
      />
      <figcaption className="mt-3 flex items-center justify-between font-mono text-[11px] text-muted-foreground">
        <span>Ruy López · Closed</span>
        <span>{String(Math.min(step, DEMO_MOVES.length)).padStart(2, '0')} / {DEMO_MOVES.length}</span>
      </figcaption>
    </figure>
  )
}

interface Props {
  settings: Settings
  update: (patch: Partial<Settings>) => void
  inProgress: boolean
  onStart: () => void
  onContinue: () => void
}

export function HomeView({ settings, update, inProgress, onStart, onContinue }: Props) {
  return (
    <div className="mx-auto w-full max-w-[1120px] px-5 py-8 animate-in fade-in-0 slide-in-from-bottom-1 duration-500 lg:py-12">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:items-center lg:gap-16">
        <section>
          <p className="font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">Stockfish 19 · runs in your browser</p>
          <h1 className="mt-4 font-display text-[40px] leading-[1.04] font-medium tracking-tight sm:text-5xl">
            Play chess against
            <br />
            <span className="italic">a real engine.</span>
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted-foreground">Seven levels, from Beginner to Master. No account, no ads, nothing to install.</p>

          <div className="mt-8 max-w-md space-y-6 border-t pt-6">
            <div className="space-y-2.5">
              <h2 className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">Play as</h2>
              <ColorPicker value={settings.playerColor} onChange={(playerColor) => update({ playerColor })} />
            </div>
            <div className="space-y-2.5">
              <h2 className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">Difficulty</h2>
              <LevelSlider level={settings.level} onChange={(level) => update({ level })} />
            </div>
            <div className="flex gap-2 pt-1">
              <Button size="lg" className="h-11 flex-1" onClick={onStart}>
                <Play className="fill-current" /> Start game
              </Button>
              {inProgress && (
                <Button size="lg" variant="outline" className="h-11" onClick={onContinue}>
                  Continue
                </Button>
              )}
            </div>
          </div>
        </section>

        <section aria-label="Demo game">
          <DemoBoard settings={settings} />
        </section>
      </div>

      <footer className="mt-14 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t pt-4 text-xs text-muted-foreground">
        <span>OpenChess v0.1 · by AltProductions</span>
        <span>
          Pieces by{' '}
          <a className="underline underline-offset-2 hover:text-foreground" href="https://rhosgfx.itch.io/vector-chess-pieces" target="_blank" rel="noreferrer">
            RhosGFX
          </a>{' '}
          (CC0) · Stockfish 19 (GPL-3.0) · chess.js
        </span>
      </footer>
    </div>
  )
}
