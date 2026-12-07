import type { Color } from 'chess.js'
import { PIECE_VALUE, type CapturedPiece } from '../lib/game'
import { PieceImg } from './Piece'

interface Props {
  name: string
  detail: string
  color: Color
  active: boolean
  activeLabel: string
  /** Pieces this player has captured. */
  captured: CapturedPiece[]
  advantage: number
}

export function PlayerBar({ name, detail, color, active, activeLabel, captured, advantage }: Props) {
  const sorted = [...captured].sort((a, b) => PIECE_VALUE[b.type] - PIECE_VALUE[a.type])
  return (
    <div className="flex min-h-12 items-center gap-3 py-1.5">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded bg-raised ring-1 ring-line">
        <PieceImg color={color} type="k" className="h-7 w-7" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-semibold">{name}</span>
          {active && (
            <span className="flex items-center gap-1.5 text-xs text-accent">
              <span className="pulse h-1.5 w-1.5 rounded-full bg-accent" />
              {activeLabel}
            </span>
          )}
        </div>
        <div className="truncate text-xs text-muted">{detail}</div>
      </div>
      <div className="flex items-center gap-2" aria-label={`${name} captured pieces`}>
        <div className="flex flex-wrap justify-end">
          {sorted.map((p, i) => (
            <PieceImg key={i} color={p.color} type={p.type} className={`h-5 w-5 ${i > 0 && sorted[i - 1].type !== p.type ? 'ml-1' : '-ml-1.5 first:ml-0'}`} />
          ))}
        </div>
        {advantage > 0 && <span className="text-xs font-semibold text-muted">+{advantage}</span>}
      </div>
    </div>
  )
}
