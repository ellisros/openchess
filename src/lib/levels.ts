export interface Level {
  name: string
  /** Stockfish "Skill Level" (0–20): lower values make it deliberately pick weaker moves. */
  skill: number
  /** Search limits: the search stops at whichever is reached first. */
  depth: number
  movetime: number
}

export const LEVELS: readonly Level[] = [
  { name: 'Beginner', skill: 0, depth: 1, movetime: 100 },
  { name: 'Easy', skill: 3, depth: 2, movetime: 200 },
  { name: 'Casual', skill: 6, depth: 4, movetime: 300 },
  { name: 'Intermediate', skill: 10, depth: 7, movetime: 500 },
  { name: 'Advanced', skill: 14, depth: 10, movetime: 800 },
  { name: 'Expert', skill: 18, depth: 14, movetime: 1200 },
  { name: 'Master', skill: 20, depth: 22, movetime: 2000 },
]
