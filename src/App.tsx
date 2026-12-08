import { useCallback, useState } from 'react'
import type { Color } from 'chess.js'
import { AppShell } from './components/AppShell'
import { GameOverDialog, NewGameConfirm } from './components/GameDialogs'
import { HomeView } from './components/HomeView'
import { PlayView } from './components/PlayView'
import { SettingsDialog } from './components/SettingsDialog'
import { TooltipProvider } from './components/ui/tooltip'
import { useChessGame } from './hooks/useChessGame'
import { useHashView } from './hooks/useHashView'
import { resultText } from './lib/result'
import { useSettings } from './lib/settings'
import { playSound, type SoundKind } from './lib/sounds'

export default function App() {
  const [settings, update] = useSettings()
  const [view, go] = useHashView()
  const [showSettings, setShowSettings] = useState(false)
  const [confirmNew, setConfirmNew] = useState(false)
  const [flipped, setFlipped] = useState(false)
  const [dismissedAt, setDismissedAt] = useState<number | null>(null)

  const play = useCallback((kind: SoundKind) => settings.soundOn && playSound(kind, settings.volume), [settings.soundOn, settings.volume])
  const game = useChessGame(settings.level, settings.playerColor, play, view === 'play')
  const { position, player } = game
  const { history, outcome } = position
  const result = outcome.over ? resultText(outcome, player) : null
  const orientation: Color = flipped ? (player === 'w' ? 'b' : 'w') : player

  const startNew = useCallback(() => {
    setConfirmNew(false)
    setFlipped(false)
    setDismissedAt(null)
    game.newGame()
    go('play')
  }, [game, go])

  // Replacing a game that is under way needs a confirmation; an empty or finished one does not.
  const requestNew = useCallback(() => (game.inProgress ? setConfirmNew(true) : startNew()), [game.inProgress, startNew])

  return (
    <TooltipProvider delayDuration={250}>
      <AppShell view={view} onNavigate={go} onOpenSettings={() => setShowSettings(true)}>
        {view === 'home' ? (
          <HomeView settings={settings} update={update} inProgress={game.inProgress} onStart={requestNew} onContinue={() => go('play')} />
        ) : (
          <PlayView game={game} settings={settings} update={update} orientation={orientation} onFlip={() => setFlipped((f) => !f)} onNewGame={requestNew} onOpenSettings={() => setShowSettings(true)} />
        )}
      </AppShell>

      <SettingsDialog open={showSettings} onOpenChange={setShowSettings} settings={settings} onChange={update} />
      <NewGameConfirm open={confirmNew} onOpenChange={setConfirmNew} onConfirm={startNew} />
      <GameOverDialog
        open={view === 'play' && !!result && dismissedAt !== history.length}
        title={result?.title ?? ''}
        sub={result?.sub ?? ''}
        winner={result?.winner ?? null}
        onViewBoard={() => setDismissedAt(history.length)}
        onNewGame={startNew}
      />
    </TooltipProvider>
  )
}
