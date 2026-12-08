import { Chess } from 'chess.js'

export const ELO_MIN = 100
export const ELO_MAX = 3000
export const DEFAULT_ELO = 1200

/** Stockfish's own UCI_Elo scale starts here; below it we weaken the engine ourselves. */
const UCI_FLOOR = 1320

export interface Strength {
  /** Value for UCI_Elo, or null to leave UCI_LimitStrength off. */
  uciElo: number | null
  /** Stockfish "Skill Level" (0–20) while UCI_LimitStrength is off. */
  skill: number
  depth: number
  movetime: number
  /** Chance of playing a random legal move instead of searching (ratings below the UCI floor). */
  blunder: number
}

/** Approximate: Stockfish's rating limiter is calibrated against engines, not people. */
export function strengthFor(elo: number): Strength {
  if (elo >= ELO_MAX) return { uciElo: null, skill: 20, depth: 22, movetime: 1500, blunder: 0 }
  if (elo >= UCI_FLOOR) return { uciElo: elo, skill: 20, depth: 40, movetime: Math.round(250 + ((elo - UCI_FLOOR) / (ELO_MAX - UCI_FLOOR)) * 1000), blunder: 0 }
  return { uciElo: null, skill: 0, depth: 1, movetime: 60, blunder: ((UCI_FLOOR - elo) / (UCI_FLOOR - ELO_MIN)) * 0.8 }
}

const LABELS: [number, string][] = [
  [500, 'Beginner'],
  [900, 'Casual'],
  [1300, 'Improving'],
  [1700, 'Club player'],
  [2100, 'Strong'],
  [2500, 'Expert'],
  [2800, 'Master'],
  [Infinity, 'Grandmaster'],
]
export const ratingLabel = (elo: number) => LABELS.find(([max]) => elo < max)![1]

export function randomMove(fen: string): string | null {
  const moves = new Chess(fen).moves({ verbose: true })
  if (!moves.length) return null
  const m = moves[Math.floor(Math.random() * moves.length)]
  return m.from + m.to + (m.promotion ?? '')
}

/** Settings written by v0.1/v0.2 stored a level index 0–6; map it to a rating. */
export const LEGACY_LEVEL_ELO = [400, 700, 1000, 1400, 1800, 2300, 3000]
