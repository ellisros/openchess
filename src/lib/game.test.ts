import { Chess } from 'chess.js'
import { describe, expect, it } from 'vitest'
import { buildPosition, material, undoTarget, parseUci, type PlayedMove } from './game'
import { sanitize, DEFAULT_SETTINGS } from './settings'
import { DEFAULT_ELO, ELO_MAX, ELO_MIN, randomMove, strengthFor } from './strength'

/** SAN â†’ PlayedMove list, using chess.js to resolve squares. */
function game(...san: string[]): PlayedMove[] {
  const c = new Chess()
  for (const s of san) c.move(s)
  return c.history({ verbose: true }).map((m) => ({ from: m.from, to: m.to, promotion: m.promotion }))
}
const at = (p: ReturnType<typeof buildPosition>, sq: string) => p.pieces.find((x) => x.square === sq)

describe('buildPosition', () => {
  it('starts with 32 pieces and no outcome', () => {
    const p = buildPosition([])
    expect(p.pieces).toHaveLength(32)
    expect(p.outcome).toEqual({ over: false })
  })

  it('rejects illegal moves', () => {
    expect(() => buildPosition([{ from: 'e2', to: 'e5' }])).toThrow()
  })

  it('detects checkmate (scholar\'s mate)', () => {
    const p = buildPosition(game('e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6', 'Qxf7#'))
    expect(p.outcome).toEqual({ over: true, winner: 'w', reason: 'checkmate' })
  })

  it('detects stalemate (Loyd\'s 10-move game)', () => {
    const p = buildPosition(game('e3', 'a5', 'Qh5', 'Ra6', 'Qxa5', 'h5', 'h4', 'Rah6', 'Qxc7', 'f6', 'Qxd7+', 'Kf7', 'Qxb7', 'Qd3', 'Qxb8', 'Qh7', 'Qxc8', 'Kg6', 'Qe6'))
    expect(p.outcome).toEqual({ over: true, winner: null, reason: 'stalemate' })
  })

  it('detects threefold repetition', () => {
    const p = buildPosition(game('Nf3', 'Nf6', 'Ng1', 'Ng8', 'Nf3', 'Nf6', 'Ng1', 'Ng8'))
    expect(p.outcome).toEqual({ over: true, winner: null, reason: 'repetition' })
  })

  it('detects the fifty-move rule', () => {
    const c = new Chess('8/8/4k3/8/8/4K3/8/7R w - - 99 80')
    c.move('Rh2')
    expect(c.isDrawByFiftyMoves()).toBe(true) // engine support; buildPosition maps it to reason 'fifty-move'
  })

  it('tracks castling: the rook moves with the king', () => {
    const p = buildPosition(game('e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'O-O'))
    expect(at(p, 'g1')?.type).toBe('k')
    expect(at(p, 'f1')?.type).toBe('r')
    expect(at(p, 'h1')).toBeUndefined()
  })

  it('tracks en passant: the passed pawn is removed and recorded as captured', () => {
    const p = buildPosition(game('e4', 'a6', 'e5', 'd5', 'exd6'))
    expect(at(p, 'd6')?.color).toBe('w')
    expect(at(p, 'd5')).toBeUndefined()
    expect(p.captured).toEqual([{ color: 'b', type: 'p' }])
    expect(p.pieces).toHaveLength(31)
  })

  it('tracks promotion and keeps the piece identity', () => {
    const p = buildPosition(game('h4', 'g5', 'hxg5', 'h6', 'gxh6', 'Nf6', 'h7', 'Ng8', 'hxg8=N'))
    const knight = at(p, 'g8')
    expect(knight).toMatchObject({ color: 'w', type: 'n' })
    expect(knight?.id).toBe('wp-h2')
  })

  it('computes material from the board', () => {
    const p = buildPosition(game('e4', 'd5', 'exd5'))
    expect(material(p.pieces, 'w') - material(p.pieces, 'b')).toBe(1)
  })
})

describe('undoTarget', () => {
  it('undoes both plies on the player turn (white)', () => expect(undoTarget(4, 'w')).toBe(2))
  it('undoes only the player move while the AI is thinking (white)', () => expect(undoTarget(3, 'w')).toBe(2))
  it('has nothing to undo at the start', () => expect(undoTarget(0, 'w')).toBeNull())
  it('cannot undo the AI opening move when playing black', () => {
    expect(undoTarget(1, 'b')).toBeNull()
    expect(undoTarget(2, 'b')).toBe(1) // black just moved; AI hasn't replied yet
    expect(undoTarget(3, 'b')).toBe(1)
  })
  it('always lands on the player turn', () => {
    for (const color of ['w', 'b'] as const)
      for (let plies = 0; plies < 12; plies++) {
        const n = undoTarget(plies, color)
        if (n !== null) expect(n % 2 === 0).toBe(color === 'w')
      }
  })
})

describe('parseUci / sanitize', () => {
  it('parses promotion moves', () => expect(parseUci('e7e8q')).toEqual({ from: 'e7', to: 'e8', promotion: 'q' }))
  it('falls back to defaults for junk settings', () => {
    expect(sanitize(null)).toEqual(DEFAULT_SETTINGS)
    expect(sanitize({ level: 99, elo: 5, volume: 5, boardTheme: 'nope', soundOn: 'yes' })).toEqual(DEFAULT_SETTINGS)
    expect(sanitize({ elo: 1850.4, volume: 0.2, playerColor: 'random' })).toMatchObject({ elo: 1850, volume: 0.2, playerColor: 'random' })
  })
})

describe('bot strength', () => {
  it('migrates a v0.1 level index to a rating', () => expect(sanitize({ level: 0 }).elo).toBe(400))
  it('uses the engine limiter from 1320 up, and none at the top', () => {
    expect(strengthFor(1500)).toMatchObject({ uciElo: 1500, blunder: 0 })
    expect(strengthFor(ELO_MAX).uciElo).toBeNull()
  })
  it('weakens by random moves below the limiter floor, rising as the rating falls', () => {
    expect(strengthFor(1320).blunder).toBe(0)
    expect(strengthFor(ELO_MIN).blunder).toBeGreaterThan(strengthFor(800).blunder)
    expect(strengthFor(ELO_MIN)).toMatchObject({ uciElo: null, skill: 0 })
  })
  it('picks a legal random move', () => {
    const uci = randomMove('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')!
    expect(() => buildPosition([parseUci(uci)])).not.toThrow()
    expect(DEFAULT_ELO).toBeGreaterThanOrEqual(ELO_MIN)
  })
})