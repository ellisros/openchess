import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js'

export interface PlayedMove {
  from: Square
  to: Square
  promotion?: PieceSymbol
}

export interface TrackedPiece {
  /** Stable across moves so the board can animate a piece sliding between squares. */
  id: string
  color: Color
  type: PieceSymbol
  square: Square
}

export interface CapturedPiece {
  color: Color
  type: PieceSymbol
}

export type Outcome =
  | { over: false }
  | {
      over: true
      winner: Color | null
      reason: 'checkmate' | 'stalemate' | 'repetition' | 'fifty-move' | 'insufficient'
    }

export interface Position {
  chess: Chess
  history: Move[]
  pieces: TrackedPiece[]
  captured: CapturedPiece[]
  outcome: Outcome
}

export const PIECE_VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }

const CASTLE_ROOK: Record<string, [Square, Square]> = {
  e1g1: ['h1', 'f1'],
  e1c1: ['a1', 'd1'],
  e8g8: ['h8', 'f8'],
  e8c8: ['a8', 'd8'],
}

function outcomeOf(chess: Chess): Outcome {
  if (chess.isCheckmate()) return { over: true, winner: chess.turn() === 'w' ? 'b' : 'w', reason: 'checkmate' }
  if (chess.isStalemate()) return { over: true, winner: null, reason: 'stalemate' }
  if (chess.isInsufficientMaterial()) return { over: true, winner: null, reason: 'insufficient' }
  if (chess.isThreefoldRepetition()) return { over: true, winner: null, reason: 'repetition' }
  if (chess.isDrawByFiftyMoves()) return { over: true, winner: null, reason: 'fifty-move' }
  return { over: false }
}

/** Replays the game from the start. chess.js stays the only source of rules truth. */
export function buildPosition(moves: PlayedMove[]): Position {
  const chess = new Chess()
  const bySquare = new Map<Square, TrackedPiece>()
  for (const row of chess.board())
    for (const cell of row)
      if (cell) bySquare.set(cell.square, { id: `${cell.color}${cell.type}-${cell.square}`, color: cell.color, type: cell.type, square: cell.square })

  const captured: CapturedPiece[] = []
  for (const m of moves) {
    const move = chess.move(m)
    const mover = bySquare.get(move.from)
    if (!mover) throw new Error(`No piece on ${move.from}`)
    if (move.isCapture() || move.isEnPassant()) {
      // En passant removes the pawn beside the destination, not on it.
      const victimSquare = (move.isEnPassant() ? move.to[0] + move.from[1] : move.to) as Square
      const victim = bySquare.get(victimSquare)
      if (victim) {
        captured.push({ color: victim.color, type: victim.type })
        bySquare.delete(victimSquare)
      }
    }
    bySquare.delete(move.from)
    mover.square = move.to
    if (move.promotion) mover.type = move.promotion
    bySquare.set(move.to, mover)
    if (move.isKingsideCastle() || move.isQueensideCastle()) {
      const [from, to] = CASTLE_ROOK[move.from + move.to]
      const rook = bySquare.get(from)
      if (rook) {
        bySquare.delete(from)
        rook.square = to
        bySquare.set(to, rook)
      }
    }
  }
  return { chess, history: chess.history({ verbose: true }), pieces: [...bySquare.values()], captured, outcome: outcomeOf(chess) }
}

export function material(pieces: TrackedPiece[], color: Color): number {
  return pieces.reduce((sum, p) => (p.color === color ? sum + PIECE_VALUE[p.type] : sum), 0)
}

/**
 * Ply count to roll back to so it is the player's turn again, or null when there is
 * nothing to undo. Undoing mid-AI-turn removes only the player's move; otherwise both plies.
 */
export function undoTarget(plies: number, player: Color): number | null {
  const first = player === 'w' ? 0 : 1 // the player's first turn comes after 0 or 1 plies
  for (let n = plies - 1; n >= first; n--) if ((n % 2 === 0) === (player === 'w')) return n
  return null
}

export function parseUci(uci: string): PlayedMove {
  return { from: uci.slice(0, 2) as Square, to: uci.slice(2, 4) as Square, promotion: uci[4] as PieceSymbol | undefined }
}
