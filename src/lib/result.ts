import type { Color } from 'chess.js'
import type { Outcome } from './game'

const REASONS = {
  checkmate: 'by checkmate',
  stalemate: 'by stalemate',
  repetition: 'by threefold repetition',
  'fifty-move': 'by the fifty-move rule',
  insufficient: 'by insufficient material',
} as const

/** `perspective` is the viewing player's colour, or null when two people share the screen. */
export function resultText(outcome: Extract<Outcome, { over: true }>, perspective: Color | null, opponent: string) {
  const sub = REASONS[outcome.reason]
  if (!outcome.winner) return { title: 'Draw', sub, winner: null }
  const title = perspective === null ? `${outcome.winner === 'w' ? 'White' : 'Black'} won` : outcome.winner === perspective ? 'You won' : `${opponent} won`
  return { title, sub, winner: outcome.winner }
}
