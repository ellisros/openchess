import { useEffect, useRef, useState } from 'react'
import type { Color } from 'chess.js'
import { Check, Copy, LoaderCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { isCode, Link } from '@/lib/online'
import type { Settings } from '@/lib/settings'
import { ColorPicker } from './ColorPicker'
import { SetupFrame } from './SetupFrame'

interface Props {
  settings: Settings
  update: (patch: Partial<Settings>) => void
  onBack: () => void
  /** Both players are connected. The game screen takes over the link. */
  onStart: (link: Link, color: Color) => void
}

type Phase = 'idle' | 'working' | 'waiting' | 'joining'

export function OnlineSetup({ settings, update, onBack, onStart }: Props) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [tab, setTab] = useState('create')
  const [code, setCode] = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const link = useRef<Link | null>(null)
  const handedOff = useRef(false)
  const onStartRef = useRef(onStart)
  onStartRef.current = onStart

  // Leaving the screen without a game abandons the lobby.
  useEffect(
    () => () => {
      if (!handedOff.current) link.current?.close()
    },
    [],
  )

  function watch(l: Link) {
    link.current = l
    const off = l.on((e) => {
      if (e.type === 'open') {
        handedOff.current = true
        off()
        onStartRef.current(l, e.color)
      } else if (e.type === 'error') {
        off()
        l.close()
        link.current = null
        setError(e.message)
        setPhase('idle')
      }
    })
  }

  async function open(make: () => Promise<Link>, next: Phase) {
    setError(null)
    setPhase('working')
    try {
      const l = await make()
      setCode(l.code)
      setPhase(next)
      watch(l)
    } catch (err) {
      setError((err as Error).message)
      setPhase('idle')
    }
  }

  function cancel() {
    link.current?.close()
    link.current = null
    setPhase('idle')
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard blocked: the code is on screen anyway */
    }
  }

  const busy = phase !== 'idle'

  return (
    <SetupFrame title="Play multiplayer" subtitle="Play a friend online. Moves go directly between your browsers." onBack={onBack}>
      {phase === 'waiting' ? (
        <div className="space-y-5 rounded-lg border bg-card p-5 text-center animate-in fade-in-0 duration-200">
          <p className="text-sm text-muted-foreground">Share this code with your opponent</p>
          <p className="text-4xl font-semibold tracking-widest tabular-nums" aria-label={`Lobby code ${code.split('').join(' ')}`}>
            {code.slice(0, 3)} {code.slice(3)}
          </p>
          <Button variant="outline" size="sm" onClick={copy}>
            {copied ? <Check /> : <Copy />} {copied ? 'Copied' : 'Copy code'}
          </Button>
          <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground" role="status">
            <LoaderCircle className="size-4 animate-spin" /> Waiting for a player…
          </p>
          <Button variant="ghost" size="sm" onClick={cancel}>
            Cancel lobby
          </Button>
        </div>
      ) : phase === 'joining' ? (
        <div className="space-y-4 rounded-lg border bg-card p-5 text-center animate-in fade-in-0 duration-200">
          <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground" role="status">
            <LoaderCircle className="size-4 animate-spin" /> Connecting to lobby {joinCode}…
          </p>
          <Button variant="ghost" size="sm" onClick={cancel}>
            Cancel
          </Button>
        </div>
      ) : (
        <>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <Tabs
            value={tab}
            onValueChange={(t) => {
              setTab(t)
              setError(null)
            }}
          >
            <TabsList className="grid h-10 w-full grid-cols-2">
              <TabsTrigger value="create">Create lobby</TabsTrigger>
              <TabsTrigger value="join">Join lobby</TabsTrigger>
            </TabsList>

            <TabsContent value="create" className="mt-5 space-y-5">
              <section className="space-y-3">
                <h2 className="text-sm font-medium text-muted-foreground">You play</h2>
                <ColorPicker label="You play" value={settings.playerColor} onChange={(playerColor) => update({ playerColor })} />
              </section>
              <Button size="lg" className="h-11 w-full text-[15px]" disabled={busy} onClick={() => open(() => Link.host(settings.playerColor), 'waiting')}>
                {phase === 'working' && <LoaderCircle className="animate-spin" />} Create lobby
              </Button>
            </TabsContent>

            <TabsContent value="join" className="mt-5 space-y-5">
              <section className="space-y-3">
                <label htmlFor="room-code" className="text-sm font-medium text-muted-foreground">
                  Six-digit room code
                </label>
                <Input
                  id="room-code"
                  value={joinCode}
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={6}
                  placeholder="000000"
                  className="h-12 text-center text-2xl font-semibold tracking-widest tabular-nums"
                  onChange={(e) => setJoinCode(e.target.value.replace(/\D/g, ''))}
                  onKeyDown={(e) => e.key === 'Enter' && isCode(joinCode) && open(() => Link.join(joinCode), 'joining')}
                />
              </section>
              <Button size="lg" className="h-11 w-full text-[15px]" disabled={busy || !isCode(joinCode)} onClick={() => open(() => Link.join(joinCode), 'joining')}>
                {phase === 'working' && <LoaderCircle className="animate-spin" />} Join lobby
              </Button>
            </TabsContent>
          </Tabs>
        </>
      )}
    </SetupFrame>
  )
}
