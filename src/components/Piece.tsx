import type { Color, PieceSymbol } from 'chess.js'

export const NAMES: Record<PieceSymbol, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }

export function pieceUrl(color: Color, type: PieceSymbol) {
  return `${import.meta.env.BASE_URL}pieces/rhosgfx/${color}${type.toUpperCase()}.svg`
}

export function PieceImg({ color, type, className }: { color: Color; type: PieceSymbol; className?: string }) {
  return (
    <img
      src={pieceUrl(color, type)}
      alt={`${color === 'w' ? 'White' : 'Black'} ${NAMES[type]}`}
      draggable={false}
      className={`piece-img ${className ?? ''}`}
      data-color={color}
    />
  )
}
