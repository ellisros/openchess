import type { Color } from 'chess.js'
import type { useChessGame } from '@/hooks/useChessGame'
import { material } from '@/lib/game'
import { LEVELS } from '@/lib/levels'
import { resultText } from '@/lib/result'
import type { Settings } from '@/lib/settings'
import { Board } from './Board'
import { SidePanel, Status, Toolbar } from './GamePanel'
import { PlayerStrip } from './PlayerStrip'

interface Props {
  game: ReturnType<typeof useChessGame>
  settings: Settings
  update: (patch: Partial<Settings>) => void
  orientation: Color
  onFlip: () => void
  onNewGame: () => void
  onOpenSettings: () => void
}

export function PlayView({ game, settings, update, orientation, onFlip, onNewGame, onOpenSettings }: Props) {
  const { position, player } = game
  const { chess, history, outcome } = position
  const turn = chess.turn()
  const lastMove = history.length ? history[history.length - 1] : null
  const result = outcome.over ? resultText(outcome, player) : null
  const lead = material(position.pieces, 'w') - material(position.pieces, 'b')
  const level = LEVELS[settings.level]

  const strip = (color: Color) => {
    const isPlayer = color === player
    return (
      <PlayerStrip
        name={isPlayer ? 'You' : 'Stockfish 19'}
        detail={isPlayer ? (color === 'w' ? 'White' : 'Black') : `${level.name} · level ${settings.level + 1}`}
        color={color}
        active={!outcome.over && turn === color}
        captured={position.captured.filter((c) => c.color !== color)}
        advantage={Math.max(0, color === 'w' ? lead : -lead)}
        loading={!isPlayer && !game.engineReady}
      />
    )
  }

  return (
    <div className="mx-auto grid w-full max-w-[1180px] gap-x-8 gap-y-4 px-4 py-3 animate-in fade-in-0 duration-300 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-6 lg:py-4">
      <section className="mx-auto w-full" style={{ maxWidth: 'max(300px, calc(100dvh - 136px))' }}>
        {strip(orientation === 'w' ? 'b' : 'w')}
        <Board
          pieces={position.pieces}
          legalMoves={game.playerToMove ? chess.moves({ verbose: true }) : []}
          interactive={game.playerToMove}
          playerColor={player}
          orientation={orientation}
          lastMove={lastMove}
          checkSquare={chess.inCheck() ? (position.pieces.find((p) => p.type === 'k' && p.color === turn)?.square ?? null) : null}
          theme={settings.boardTheme}
          pieceStyle={settings.pieceStyle}
          animate={settings.animations}
          onMove={(from, to, promotion) => game.makeMove({ from, to, promotion })}
        />
        {strip(orientation)}
      </section>

      <aside className="flex min-h-0 flex-col gap-4 lg:h-0 lg:min-h-full lg:pt-11">
        <Status
          result={result}
          thinking={game.thinking}
          engineReady={game.engineReady}
          engineError={game.engineError}
          inCheck={chess.inCheck()}
          turn={turn}
          onRetry={game.retryEngine}
        />
        <Toolbar settings={settings} update={update} canUndo={game.canUndo} onUndo={game.undo} onFlip={onFlip} onNewGame={onNewGame} onOpenSettings={onOpenSettings} />
        <div className="flex min-h-64 flex-1 flex-col max-lg:h-72 max-lg:flex-none">
          <SidePanel history={history} settings={settings} update={update} />
        </div>
      </aside>
    </div>
  )
}
