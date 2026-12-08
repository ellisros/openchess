import { useCallback, useEffect, useState } from 'react'
import type { Color } from 'chess.js'
import { AppShell } from './components/AppShell'
import { BotSetup } from './components/BotSetup'
import { GameHost } from './components/GameHost'
import { HomeView } from './components/HomeView'
import { OnlineSetup } from './components/OnlineSetup'
import { SettingsDialog } from './components/SettingsDialog'
import { TooltipProvider } from './components/ui/tooltip'
import type { GameConfig } from './hooks/useChessGame'
import { useHashView } from './hooks/useHashView'
import type { Link } from './lib/online'
import { useSettings, type ColorPreference } from './lib/settings'
import { playSound } from './lib/sounds'

const resolveColor = (pref: ColorPreference): Color => (pref === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : pref === 'white' ? 'w' : 'b')

interface Session {
  id: number
  config: GameConfig
}

export default function App() {
  const [settings, update] = useSettings()
  const [view, go] = useHashView()
  const [showSettings, setShowSettings] = useState(false)
  const [session, setSession] = useState<Session | null>(null)
  const [inProgress, setInProgress] = useState(false)

  // A game screen with no game (fresh load on #/play) falls back to the launcher.
  const shown = view === 'play' && !session ? 'home' : view
  useEffect(() => {
    if (view === 'play' && !session) go('home')
  }, [view, session, go])

  const begin = useCallback(
    (config: GameConfig) => {
      setSession((old) => {
        if (old?.config.kind === 'online') old.config.link.close()
        return { id: (old?.id ?? 0) + 1, config }
      })
      setInProgress(false)
      if (settings.soundOn) playSound('start', settings.volume)
      go('play')
    },
    [go, settings.soundOn, settings.volume],
  )

  const startBot = () => begin({ kind: 'bot', elo: settings.elo, color: resolveColor(settings.playerColor) })
  const startOnline = (link: Link, color: Color) => begin({ kind: 'online', link, color })

  // "New game" replays the same mode; leaving an online game ends it.
  const restart = () => {
    const c = session?.config
    if (c?.kind === 'bot') startBot()
    else if (c?.kind === 'local') begin({ kind: 'local' })
    else {
      if (c?.kind === 'online') c.link.close()
      setSession(null)
      setInProgress(false)
      go('home')
    }
  }

  return (
    <TooltipProvider delayDuration={250}>
      <AppShell onHome={() => go('home')} onOpenSettings={() => setShowSettings(true)}>
        {shown === 'home' && <HomeView inProgress={inProgress} onMultiplayer={() => go('online')} onLocal={() => begin({ kind: 'local' })} onBot={() => go('bot')} onResume={() => go('play')} />}
        {shown === 'bot' && <BotSetup settings={settings} update={update} onBack={() => go('home')} onStart={startBot} />}
        {shown === 'online' && <OnlineSetup settings={settings} update={update} onBack={() => go('home')} onStart={startOnline} />}
        {session && <GameHost key={session.id} config={session.config} settings={settings} update={update} active={shown === 'play'} onProgress={setInProgress} onNewGame={restart} />}
      </AppShell>
      <SettingsDialog open={showSettings} onOpenChange={setShowSettings} settings={settings} onChange={update} />
    </TooltipProvider>
  )
}
