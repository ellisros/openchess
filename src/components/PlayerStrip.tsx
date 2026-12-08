import type { Color } from 'chess.js'
import { PIECE_VALUE, type CapturedPiece } from '@/lib/game'
import { Skeleton } from '@/components/ui/skeleton'
import { PieceImg } from './Piece'

interface Props {
  name: string
  detail: string
  color: Color
  active: boolean
  /** Pieces this player has captured. */
  captured: CapturedPiece[]
  advantage: number
  loading?: boolean
}

export function PlayerStrip({ name, detail, color, active, captured, advantage, loading }: Props) {
  const sorted = [...captured].sort((a, b) => PIECE_VALUE[b.type] - PIECE_VALUE[a.type])
  return (
    <div className="flex h-12 items-center gap-3">
      <div className="relative grid size-9 shrink-0 place-items-center rounded-md bg-card ring-1 ring-border">
        <PieceImg color={color} type="k" className="size-6" />
        {active && <span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-brand ring-2 ring-background" role="img" aria-label="To move" />}
      </div>
      <div className="min-w-0 flex-1 leading-tight">
        <div className="truncate text-sm font-medium">{name}</div>
        {loading ? <Skeleton className="mt-1 h-3 w-24" /> : <div className="truncate text-xs text-muted-foreground">{detail}</div>}
      </div>
      <div className="flex items-center gap-2" aria-label={`${name} captured pieces`}>
        <div className="flex">
          {sorted.map((p, i) => (
            <PieceImg key={i} color={p.color} type={p.type} className={`size-[18px] ${i > 0 && sorted[i - 1].type !== p.type ? 'ml-1.5' : i > 0 ? '-ml-1.5' : ''}`} />
          ))}
        </div>
        {advantage > 0 && <span className="text-xs font-medium text-muted-foreground tabular-nums">+{advantage}</span>}
      </div>
    </div>
  )
}
