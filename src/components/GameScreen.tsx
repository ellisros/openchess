import type { Color } from 'chess.js'
import { ArrowUpDown, DoorOpen, LoaderCircle, Plus, Undo2, Volume2, VolumeOff } from 'lucide-react'
import type { useChessGame } from '@/hooks/useChessGame'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AnimatedShinyText } from '@/components/ui/animated-shiny-text'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TextureButton } from '@/components/ui/texture-button'
import { TextureCard } from '@/components/ui/texture-card'
import { material } from '@/lib/game'
import { resultText } from '@/lib/result'
import type { Settings } from '@/lib/settings'
import { ratingLabel } from '@/lib/strength'
import { Board } from './Board'
import { IconButton } from './IconButton'
import { MoveList } from './MoveList'
import { PlayerStrip } from './PlayerStrip'

interface Props {
  game: ReturnType<typeof useChessGame>
  settings: Settings
  update: (patch: Partial<Settings>) => void
  orientation: Color
  onFlip: () => void
  onNewGame: () => void
}

const colorName = (c: Color) => (c === 'w' ? 'White' : 'Black')

export function GameScreen({ game, settings, update, orientation, onFlip, onNewGame }: Props) {
  const { config, position, player, turn } = game
  const { chess, history, outcome } = position
  const lastMove = history.length ? history[history.length - 1] : null
  const lead = material(position.pieces, 'w') - material(position.pieces, 'b')
  const opponent = config.kind === 'bot' ? 'Stockfish' : 'Opponent'
  const result = outcome.over ? resultText(outcome, config.kind === 'local' ? null : player, opponent) : null
  const inCheck = chess.inCheck()

  const info =
    config.kind === 'bot'
      ? { title: 'Playing Stockfish', sub: `Rating ${config.elo} · ${ratingLabel(config.elo)}` }
      : config.kind === 'local'
        ? { title: 'Local game', sub: 'Two players, one device' }
        : { title: 'Online game', sub: `Lobby ${config.link.code} · you are ${colorName(config.color)}` }

  let headline: string
  let sub: string | null = null
  if (result) {
    headline = result.title
    sub = result.sub
  } else if (game.peerGone) {
    headline = 'Opponent left'
    sub = 'The connection was closed.'
  } else if (game.thinking) headline = 'Stockfish is thinking…'
  else if (config.kind === 'local') headline = `${colorName(turn)} to move`
  else if (turn === player) headline = 'Your move'
  else headline = 'Waiting for opponent…'
  if (!result && !game.peerGone && config.kind === 'bot' && !game.engineReady) sub = 'Loading Stockfish…'

  const strip = (color: Color) => {
    const mine = color === player
    const name = config.kind === 'local' ? colorName(color) : mine ? 'You' : opponent
    const detail =
      config.kind === 'bot'
        ? mine
          ? colorName(color)
          : `Rating ${config.elo}`
        : config.kind === 'online'
          ? mine
            ? colorName(color)
            : game.peerGone
              ? 'Disconnected'
              : 'Connected'
          : color === 'w'
            ? 'Player 1'
            : 'Player 2'
    return (
      <PlayerStrip
        name={name}
        detail={detail}
        color={color}
        active={!outcome.over && turn === color}
        captured={position.captured.filter((c) => c.color !== color)}
        advantage={Math.max(0, color === 'w' ? lead : -lead)}
        loading={config.kind === 'bot' && !mine && !game.engineReady}
      />
    )
  }

  return (
    <div
      className="mx-auto grid w-full max-w-[1100px] gap-x-8 gap-y-3 px-3 py-3 animate-in fade-in-0 duration-300 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-6 lg:py-4"
      style={{ ['--bw' as string]: 'max(300px, calc(100dvh - 196px))' }}
    >
      <section className="mx-auto w-full max-w-[min(var(--bw),640px)] lg:max-w-[var(--bw)]">
        {strip(orientation === 'w' ? 'b' : 'w')}
        <Board
          pieces={position.pieces}
          legalMoves={game.playerToMove ? chess.moves({ verbose: true }) : []}
          interactive={game.playerToMove}
          playerColor={config.kind === 'local' ? turn : player}
          orientation={orientation}
          lastMove={lastMove}
          checkSquare={inCheck ? (position.pieces.find((p) => p.type === 'k' && p.color === turn)?.square ?? null) : null}
          theme={settings.boardTheme}
          pieceStyle={settings.pieceStyle}
          animate={settings.animations}
          onMove={(from, to, promotion) => game.makeMove({ from, to, promotion })}
        />
        {strip(orientation)}
      </section>

      <TextureCard className="fill-card flex min-h-0 flex-col lg:h-0 lg:min-h-full">
        <div className="space-y-3 border-b p-4 text-foreground">
          <div>
            <h2 className="text-sm font-semibold">{info.title}</h2>
            <p className="text-xs text-muted-foreground">{info.sub}</p>
          </div>
          {game.engineError ? (
            <Alert variant="destructive">
              <AlertTitle>Stockfish stopped</AlertTitle>
              <AlertDescription>
                <p>{game.engineError}</p>
                <Button size="sm" variant="outline" className="mt-2" onClick={game.retryEngine}>
                  Retry
                </Button>
              </AlertDescription>
            </Alert>
          ) : (
            <div aria-live="polite">
              <div className="flex items-center justify-between gap-3">
                {game.thinking ? <AnimatedShinyText className="mx-0 text-lg font-semibold text-foreground/60">{headline}</AnimatedShinyText> : <span className="text-lg font-semibold">{headline}</span>}
                {!result && inCheck && <Badge variant="destructive">Check</Badge>}
              </div>
              {sub && (
                <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-muted-foreground">
                  {sub.startsWith('Loading') && <LoaderCircle className="size-3.5 animate-spin" />} {sub}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="h-28 min-h-0 flex-1 text-foreground sm:h-44 max-lg:flex-none">
          <MoveList history={history} />
        </div>

        <div className="flex items-center gap-1.5 border-t p-3 text-foreground">
          {config.kind !== 'online' && (
            <IconButton label="Undo move" variant="ghost" size="icon" disabled={!game.canUndo} onClick={game.undo}>
              <Undo2 />
            </IconButton>
          )}
          <IconButton label="Flip board" variant="ghost" size="icon" onClick={onFlip}>
            <ArrowUpDown />
          </IconButton>
          <IconButton label={settings.soundOn ? 'Mute sound' : 'Unmute sound'} variant="ghost" size="icon" onClick={() => update({ soundOn: !settings.soundOn })}>
            {settings.soundOn ? <Volume2 /> : <VolumeOff />}
          </IconButton>
          <TextureButton variant="secondary" className="ml-auto w-auto" onClick={onNewGame}>
            <span className="flex items-center gap-2 text-foreground">
              {config.kind === 'online' ? <DoorOpen className="size-4" /> : <Plus className="size-4" />} {config.kind === 'online' ? 'Leave game' : 'New game'}
            </span>
          </TextureButton>
        </div>
      </TextureCard>
    </div>
  )
}
