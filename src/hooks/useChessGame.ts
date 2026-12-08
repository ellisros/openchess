import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chess, type Color } from 'chess.js'
import { buildPosition, parseUci, undoTarget, type PlayedMove } from '../lib/game'
import { getEngine, resetEngine } from '../lib/engine'
import type { Link } from '../lib/online'
import { randomMove, strengthFor } from '../lib/strength'
import type { SoundKind } from '../lib/sounds'

/** Keeps instant replies (low ratings) from feeling like a glitch and lets the player's move land first. */
const MIN_THINK_MS = 450

export type GameConfig = { kind: 'bot'; elo: number; color: Color } | { kind: 'local' } | { kind: 'online'; link: Link; color: Color }

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Dev-only test hook: `?moves=h2h4,g7g5,...` preloads a game. Stripped from production builds. */
function devPreload(): PlayedMove[] {
  if (!import.meta.env.DEV) return []
  try {
    const list = (new URLSearchParams(location.search).get('moves') ?? '').split(',').filter(Boolean).map(parseUci)
    buildPosition(list)
    return list
  } catch {
    return []
  }
}

/** `active` pauses the engine while the game is not on screen. The component is keyed per game, so a new game is a fresh mount. */
export function useChessGame(config: GameConfig, play: (kind: SoundKind) => void, active = true) {
  const [moves, setMoves] = useState<PlayedMove[]>(devPreload)
  const [engineError, setEngineError] = useState<string | null>(null)
  const [engineReady, setEngineReady] = useState(config.kind !== 'bot')
  const [peerGone, setPeerGone] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const position = useMemo(() => buildPosition(moves), [moves])
  const movesRef = useRef(moves)
  movesRef.current = moves
  const playRef = useRef(play)
  playRef.current = play

  const turn = position.chess.turn()
  const over = position.outcome.over
  const bot = config.kind === 'bot' ? config : null
  const player: Color = config.kind === 'local' ? 'w' : config.color
  const botToMove = !!bot && active && !over && turn !== bot.color
  const playerToMove = !over && (config.kind === 'local' || (turn === player && !peerGone))

  // One effect owns the whole bot turn. Any change that makes it stale (undo, unmount)
  // runs the cleanup, which cancels the search, so two searches never overlap.
  useEffect(() => {
    if (!bot || !botToMove || engineError) return
    let stale = false
    const engine = getEngine()
    const fen = position.chess.fen()
    const plies = position.history.length
    const strength = strengthFor(bot.elo)
    const started = performance.now()
    ;(Math.random() < strength.blunder ? Promise.resolve(randomMove(fen)) : engine.search(fen, strength))
      .then(async (uci) => {
        if (stale || !uci) return
        const wait = MIN_THINK_MS - (performance.now() - started)
        if (wait > 0) await sleep(wait)
        if (stale) return
        const move = parseUci(uci)
        try {
          new Chess(fen).move(move)
        } catch {
          throw new Error(`Engine returned an illegal move (${uci})`)
        }
        setMoves((ms) => (ms.length === plies ? [...ms, move] : ms))
      })
      .catch((err: Error) => {
        if (stale) return
        resetEngine()
        setEngineError(err.message || 'Stockfish failed to run')
      })
    return () => {
      stale = true
      engine.cancel()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `bot` is fixed for the life of this mount
  }, [botToMove, engineError, position, attempt])

  // Start loading Stockfish at once and report when it is ready.
  useEffect(() => {
    if (!bot) return
    let off = false
    setEngineReady(false)
    getEngine().ready.then(
      () => !off && setEngineReady(true),
      () => {}, // failures surface through the search error path
    )
    return () => {
      off = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt])

  // Opponent's moves and disconnects.
  useEffect(() => {
    if (config.kind !== 'online') return
    return config.link.on((e) => {
      if (e.type === 'move') {
        const ms = movesRef.current
        const fromOpponent = (e.ply % 2 === 0) === (config.color === 'b')
        const move: PlayedMove = { from: e.from, to: e.to, promotion: e.promotion }
        if (e.ply !== ms.length || !fromOpponent) return
        try {
          buildPosition([...ms, move])
        } catch {
          return // illegal: ignore
        }
        movesRef.current = [...ms, move]
        setMoves(movesRef.current)
        setPeerGone(false) // a move proves they are still there
      } else if (e.type === 'close' || e.type === 'error') setPeerGone(true)
    })
  }, [config])

  // Sound for each move that is added (not for undo).
  const lastCount = useRef(0)
  useEffect(() => {
    const n = position.history.length
    if (n > lastCount.current) {
      const m = position.history[n - 1]
      const { outcome } = position
      playRef.current(
        outcome.over && outcome.winner ? 'checkmate' : outcome.over ? 'gameover' : m.promotion ? 'promote' : position.chess.inCheck() ? 'check' : m.isCapture() || m.isEnPassant() ? 'capture' : 'move',
      )
    }
    lastCount.current = n
  }, [position])

  const makeMove = useCallback(
    (move: PlayedMove) => {
      const ms = movesRef.current
      // Parity guard: a stray double-submit can never play a move for the other side.
      if (config.kind !== 'local' && (ms.length % 2 === 0) !== (config.color === 'w')) return
      if (config.kind === 'online') config.link.sendMove(ms.length, move.from, move.to, move.promotion)
      movesRef.current = [...ms, move]
      setMoves(movesRef.current)
    },
    [config],
  )

  const undoPlies = config.kind === 'bot' ? undoTarget(moves.length, config.color) : config.kind === 'local' && moves.length ? moves.length - 1 : null
  const undo = useCallback(() => undoPlies !== null && setMoves((ms) => ms.slice(0, undoPlies)), [undoPlies])

  const retryEngine = useCallback(() => {
    setEngineError(null)
    setAttempt((a) => a + 1)
  }, [])

  return {
    config,
    position,
    player,
    turn,
    thinking: botToMove && !engineError,
    engineReady,
    inProgress: position.history.length > 0 && !over && !peerGone,
    playerToMove,
    canUndo: undoPlies !== null,
    engineError,
    peerGone,
    makeMove,
    undo,
    retryEngine,
  }
}
