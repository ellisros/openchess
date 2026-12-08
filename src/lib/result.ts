import type { Color } from 'chess.js'
import type { Outcome } from './game'

const REASONS = {
  checkmate: 'by checkmate',
  stalemate: 'by stalemate',
  repetition: 'by threefold repetition',
  'fifty-move': 'by the fifty-move rule',
  insufficient: 'by insufficient material',
} as const

export function resultText(outcome: Extract<Outcome, { over: true }>, player: Color) {
  const sub = REASONS[outcome.reason]
  if (!outcome.winner) return { title: 'Draw', sub, winner: null }
  return { title: outcome.winner === player ? 'You won' : 'Stockfish won', sub, winner: outcome.winner }
}
