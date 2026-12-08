import { useEffect, useState } from 'react'
import type { Color } from 'chess.js'
import { useChessGame, type GameConfig } from '@/hooks/useChessGame'
import { resultText } from '@/lib/result'
import type { Settings } from '@/lib/settings'
import { playSound } from '@/lib/sounds'
import { GameOverDialog, NewGameConfirm } from './GameDialogs'
import { GameScreen } from './GameScreen'

interface Props {
  config: GameConfig
  settings: Settings
  update: (patch: Partial<Settings>) => void
  /** False while another screen is showing: the game keeps its state but pauses the engine. */
  active: boolean
  onProgress: (inProgress: boolean) => void
  onNewGame: () => void
}

/** Owns one game. Mounted with a fresh key per game, so a new game is a clean slate. */
export function GameHost({ config, settings, update, active, onProgress, onNewGame }: Props) {
  const [flipped, setFlipped] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [dismissedAt, setDismissedAt] = useState<number | null>(null)

  const game = useChessGame(config, (kind) => settings.soundOn && playSound(kind, settings.volume), active)
  const { position, player } = game
  const { history, outcome } = position
  const online = config.kind === 'online'
  const result = outcome.over ? resultText(outcome, config.kind === 'local' ? null : player, config.kind === 'bot' ? 'Stockfish' : 'Opponent') : null
  const orientation: Color = flipped ? (player === 'w' ? 'b' : 'w') : player

  useEffect(() => {
    onProgress(game.inProgress)
  }, [game.inProgress, onProgress])

  // Replacing a game that is under way needs a confirmation; an empty or finished one does not.
  const needsConfirm = online ? !outcome.over && !game.peerGone : game.inProgress

  return (
    <div className={active ? 'flex-1' : 'hidden'}>
      <GameScreen game={game} settings={settings} update={update} orientation={orientation} onFlip={() => setFlipped((f) => !f)} onNewGame={() => (needsConfirm ? setConfirming(true) : onNewGame())} />
      <NewGameConfirm open={active && confirming} online={online} onOpenChange={setConfirming} onConfirm={onNewGame} />
      <GameOverDialog
        open={active && !!result && dismissedAt !== history.length}
        title={result?.title ?? ''}
        sub={result?.sub ?? ''}
        winner={result?.winner ?? null}
        newGameLabel={online ? 'Leave' : 'New game'}
        onViewBoard={() => setDismissedAt(history.length)}
        onNewGame={onNewGame}
      />
    </div>
  )
}
