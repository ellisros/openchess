import type { PieceSymbol } from 'chess.js'
import { ChevronRight, Play } from 'lucide-react'
import { TextureButton } from '@/components/ui/texture-button'
import { TextureCard } from '@/components/ui/texture-card'
import { PieceImg } from './Piece'

interface Option {
  title: string
  text: string
  /** Pieces drawn as the row's icon: [colour, type]. */
  pieces: ['w' | 'b', PieceSymbol][]
  onClick: () => void
}

function Row({ title, text, pieces, onClick }: Option) {
  return (
    <TextureCard className="transition-transform duration-150 active:scale-[0.99]">
      <button onClick={onClick} className="group flex w-full items-center gap-4 rounded-[inherit] px-4 py-3.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="flex w-12 shrink-0 justify-center">
          {pieces.map(([c, t], i) => (
            <PieceImg key={i} color={c} type={t} className={i > 0 ? '-ml-3 size-9' : 'size-9'} />
          ))}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold text-foreground">{title}</span>
          <span className="block text-sm text-muted-foreground">{text}</span>
        </span>
        <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
      </button>
    </TextureCard>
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
    <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center px-4 py-8 animate-in fade-in-0 slide-in-from-bottom-1 duration-300">
      <h1 className="text-2xl font-semibold tracking-tight">Play chess</h1>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">Pick how you want to play.</p>

      <div className="space-y-3">
        {inProgress && (
          <TextureButton variant="accent" size="lg" className="h-11" onClick={onResume}>
            <Play className="size-4 fill-current" /> Resume your game
          </TextureButton>
        )}
        <Row title="Play multiplayer" text="Online, with a lobby code" pieces={[['w', 'n'], ['b', 'n']]} onClick={onMultiplayer} />
        <Row title="Play local" text="Two players, one device" pieces={[['w', 'p'], ['b', 'p']]} onClick={onLocal} />
        <Row title="Play against a bot" text="Rated 100 to 3000" pieces={[['b', 'r']]} onClick={onBot} />
      </div>

      <p className="mt-8 text-xs text-muted-foreground">
        Pieces by{' '}
        <a className="underline underline-offset-2 hover:text-foreground" href="https://rhosgfx.itch.io/vector-chess-pieces" target="_blank" rel="noreferrer">
          RhosGFX
        </a>{' '}
        · Stockfish 19 · chess.js
      </p>
    </div>
  )
}
