import { useCallback, useEffect, useState } from 'react'
import type { Color } from 'chess.js'
import { Board } from './components/Board'
import { MoveList } from './components/MoveList'
import { PlayerBar } from './components/PlayerBar'
import { SettingsDialog } from './components/SettingsDialog'
import { LevelPicker } from './components/ui'
import { useChessGame } from './hooks/useChessGame'
import { getEngine } from './lib/engine'
import { material, type Outcome } from './lib/game'
import { LEVELS } from './lib/levels'
import { useSettings } from './lib/settings'
import { playSound, type SoundKind } from './lib/sounds'

const REASONS = { checkmate: 'checkmate', stalemate: 'stalemate', repetition: 'threefold repetition', 'fifty-move': 'the fifty-move rule', insufficient: 'insufficient material' } as const

function resultText(outcome: Extract<Outcome, { over: true }>, player: Color) {
  if (outcome.winner) return { title: outcome.winner === player ? 'You won' : 'Stockfish won', sub: `by ${REASONS[outcome.reason]}` }
  return { title: 'Draw', sub: `by ${REASONS[outcome.reason]}` }
}

export default function App() {
  const [settings, update] = useSettings()
  const [showSettings, setShowSettings] = useState(false)
  const [flipped, setFlipped] = useState(false)
  const [confirmNew, setConfirmNew] = useState(false)
  const [dismissedAt, setDismissedAt] = useState<number | null>(null)

  const play = useCallback((kind: SoundKind) => settings.soundOn && playSound(kind, settings.volume), [settings.soundOn, settings.volume])
  const game = useChessGame(settings.level, settings.playerColor, play)
  const { position, player } = game
  const { chess, history, outcome } = position

  useEffect(() => {
    getEngine() // start loading Stockfish immediately
  }, [])
  useEffect(() => {
    if (!confirmNew) return
    const t = setTimeout(() => setConfirmNew(false), 3000)
    return () => clearTimeout(t)
  }, [confirmNew])

  const orientation: Color = flipped ? (player === 'w' ? 'b' : 'w') : player
  const lastMove = history.length ? history[history.length - 1] : null
  const level = LEVELS[settings.level]
  const turn = chess.turn()
  const result = outcome.over ? resultText(outcome, player) : null
  const lead = material(position.pieces, 'w') - material(position.pieces, 'b')

  function startNew() {
    if (!outcome.over && history.length > 0 && !confirmNew) return setConfirmNew(true)
    setConfirmNew(false)
    setFlipped(false)
    setDismissedAt(null)
    game.newGame()
  }

  const bars = (color: Color) => {
    const isPlayer = color === player
    return (
      <PlayerBar
        name={isPlayer ? 'You' : 'Stockfish 19'}
        detail={isPlayer ? (color === 'w' ? 'White' : 'Black') : `${level.name} · level ${settings.level + 1}`}
        color={color}
        active={!outcome.over && turn === color}
        activeLabel={isPlayer ? 'Your move' : 'Thinking…'}
        captured={position.captured.filter((c) => c.color !== color)}
        advantage={Math.max(0, color === 'w' ? lead : -lead)}
      />
    )
  }
  const topColor: Color = orientation === 'w' ? 'b' : 'w'

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line">
        <div className="mx-auto flex h-14 max-w-[1180px] items-center justify-between px-4">
          <div className="flex items-baseline gap-2.5">
            <h1 className="text-lg font-semibold tracking-tight">
              Open<span className="text-accent">Chess</span>
            </h1>
            <span className="hidden text-xs text-muted sm:inline">by AltProductions</span>
          </div>
          <button onClick={() => setShowSettings(true)} className="flex items-center gap-2 rounded-md px-3 py-1.5 text-sm text-muted transition-colors hover:bg-white/10 hover:text-ink">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" /></svg>
            Settings
          </button>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-[1180px] flex-1 gap-x-8 gap-y-4 px-4 py-3 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <section className="mx-auto w-full" style={{ maxWidth: 'max(300px, calc(100dvh - 170px))' }}>
          {bars(topColor)}
          <div className="relative">
            <Board
              pieces={position.pieces}
              legalMoves={game.playerToMove ? chess.moves({ verbose: true }) : []}
              interactive={game.playerToMove}
              playerColor={player}
              orientation={orientation}
              lastMove={lastMove}
              checkSquare={chess.inCheck() ? position.pieces.find((p) => p.type === 'k' && p.color === turn)?.square ?? null : null}
              theme={settings.boardTheme}
              pieceStyle={settings.pieceStyle}
              animate={settings.animations}
              onMove={(from, to, promotion) => game.makeMove({ from, to, promotion })}
            />
            {result && dismissedAt !== history.length && (
              <div className="pop-in absolute inset-0 z-50 grid place-items-center bg-black/55" role="alertdialog" aria-label="Game over">
                <div className="w-64 rounded-lg border border-line bg-panel p-5 text-center shadow-2xl">
                  <div className="text-xl font-semibold">{result.title}</div>
                  <div className="mt-0.5 text-sm text-muted">{result.sub}</div>
                  <div className="mt-5 flex gap-2">
                    <button onClick={() => setDismissedAt(history.length)} className="flex-1 rounded-md bg-raised px-3 py-2 text-sm ring-1 ring-line hover:bg-white/10">View board</button>
                    <button onClick={startNew} className="flex-1 rounded-md bg-accent px-3 py-2 text-sm font-semibold text-accent-ink hover:brightness-110">New game</button>
                  </div>
                </div>
              </div>
            )}
          </div>
          {bars(orientation)}
        </section>

        <aside className="flex flex-col gap-4 lg:h-0 lg:min-h-full">
          <div className="rounded-lg border border-line bg-panel p-4" aria-live="polite">
            {game.engineError ? (
              <>
                <div className="text-sm font-semibold text-red-400">Engine error</div>
                <p className="mt-1 text-sm text-muted">{game.engineError}</p>
                <button onClick={game.retryEngine} className="mt-3 rounded-md bg-raised px-3 py-1.5 text-sm ring-1 ring-line hover:bg-white/10">Retry</button>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <div className="text-base font-semibold">{result ? `${result.title} ${result.sub}` : game.thinking ? 'Stockfish is thinking…' : 'Your move'}</div>
                  {!result && chess.inCheck() && <span className="rounded bg-red-500/15 px-2 py-0.5 text-xs font-medium text-red-400">Check</span>}
                </div>
                <div className="mt-0.5 text-sm text-muted">{result ? 'Start a new game to play again' : `${turn === 'w' ? 'White' : 'Black'} to move`}</div>
              </>
            )}
          </div>

          <div className="rounded-lg border border-line bg-panel p-4">
            <h2 className="mb-3 text-xs font-medium uppercase tracking-wider text-muted">Difficulty</h2>
            <LevelPicker level={settings.level} onChange={(l) => update({ level: l })} />
          </div>

          <div className="flex min-h-48 flex-1 flex-col overflow-hidden rounded-lg border border-line bg-panel max-lg:h-64 max-lg:flex-none">
            <h2 className="border-b border-line px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-muted">Moves</h2>
            <div className="min-h-0 flex-1">
              <MoveList history={history} />
            </div>
          </div>

          <div className="grid grid-cols-[1fr_auto_auto] gap-2 max-lg:-order-1">
            <button
              onClick={startNew}
              className={`rounded-md px-4 py-2.5 text-sm font-semibold transition ${confirmNew ? 'bg-red-500 text-white' : 'bg-accent text-accent-ink hover:brightness-110'}`}
            >
              {confirmNew ? 'Click again to confirm' : 'New game'}
            </button>
            <button onClick={game.undo} disabled={!game.canUndo} className="rounded-md bg-raised px-4 py-2.5 text-sm ring-1 ring-line transition hover:bg-white/10 disabled:opacity-40 disabled:hover:bg-raised">Undo</button>
            <button onClick={() => setFlipped((f) => !f)} aria-label="Flip board" title="Flip board" className="rounded-md bg-raised px-3 py-2.5 ring-1 ring-line transition hover:bg-white/10">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3" /></svg>
            </button>
          </div>
        </aside>
      </main>

      <footer className="border-t border-line py-3 text-center text-xs text-muted">
        OpenChess v0.1 · AltProductions · Pieces by <a className="underline hover:text-ink" href="https://rhosgfx.itch.io/vector-chess-pieces">RhosGFX</a> (CC0) · Engine: Stockfish 19 (GPL-3.0)
      </footer>

      {showSettings && <SettingsDialog settings={settings} onChange={update} onClose={() => setShowSettings(false)} />}
    </div>
  )
}
