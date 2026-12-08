import type { ComponentType } from 'react'
import { Bot, ChevronRight, Globe, Play, Users } from 'lucide-react'
import { LogoMark } from './Brand'

interface Option {
  title: string
  text: string
  Icon: ComponentType<{ className?: string }>
  onClick: () => void
}

function Row({ title, text, Icon, onClick }: Option) {
  return (
    <button
      onClick={onClick}
      className="group flex w-full items-center gap-4 rounded-lg border bg-card px-4 py-3.5 text-left transition-[background-color,border-color,transform] duration-150 outline-none hover:border-input hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99]"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-md bg-brand/15 text-brand">
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold">{title}</span>
        <span className="block text-sm text-muted-foreground">{text}</span>
      </span>
      <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </button>
  )
}

interface Props {
  inProgress: boolean
  onMultiplayer: () => void
  onLocal: () => void
  onBot: () => void
  onResume: () => void
}

export function HomeView({ inProgress, onMultiplayer, onLocal, onBot, onResume }: Props) {
  return (
    <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center px-4 py-8 animate-in fade-in-0 slide-in-from-bottom-1 duration-300">
      <div className="mb-6 flex flex-col items-center text-center">
        <LogoMark className="size-12 rounded-lg" />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">Play chess</h1>
        <p className="mt-1 text-sm text-muted-foreground">Free, in your browser. No account needed.</p>
      </div>

      <div className="space-y-2.5">
        {inProgress && (
          <button onClick={onResume} className="flex w-full items-center justify-between rounded-lg bg-primary px-4 py-3 text-left text-sm font-medium text-primary-foreground transition-[opacity,transform] outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99]">
            <span className="flex items-center gap-2">
              <Play className="size-4 fill-current" /> Resume your game
            </span>
            <ChevronRight className="size-4" />
          </button>
        )}
        <Row title="Play multiplayer" text="Create or join a lobby with a code" Icon={Globe} onClick={onMultiplayer} />
        <Row title="Play local" text="Two players on this device" Icon={Users} onClick={onLocal} />
        <Row title="Play against a bot" text="Pick a rating from 100 to 3000" Icon={Bot} onClick={onBot} />
      </div>

      <p className="mt-8 text-center text-xs text-muted-foreground">
        Pieces by{' '}
        <a className="underline underline-offset-2 hover:text-foreground" href="https://rhosgfx.itch.io/vector-chess-pieces" target="_blank" rel="noreferrer">
          RhosGFX
        </a>{' '}
        · Stockfish 19 · chess.js
      </p>
    </div>
  )
}
