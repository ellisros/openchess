import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chess, type Color } from 'chess.js'
import { buildPosition, parseUci, undoTarget, type PlayedMove } from '../lib/game'
import { getEngine, resetEngine } from '../lib/engine'
import { LEVELS } from '../lib/levels'
import type { ColorPreference } from '../lib/settings'
import type { SoundKind } from '../lib/sounds'

/** Keeps instant replies (Beginner) from feeling like a glitch and lets the player's move land first. */
const MIN_THINK_MS = 450

const resolveColor = (pref: ColorPreference): Color => (pref === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : pref === 'white' ? 'w' : 'b')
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

/** `enabled` pauses the engine (e.g. while the player is on the home screen). */
export function useChessGame(level: number, colorPref: ColorPreference, play: (kind: SoundKind) => void, enabled = true) {
  const [moves, setMoves] = useState<PlayedMove[]>(devPreload)
  const [player, setPlayer] = useState<Color>(() => resolveColor(colorPref))
  const [engineError, setEngineError] = useState<string | null>(null)
  const [engineReady, setEngineReady] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const position = useMemo(() => buildPosition(moves), [moves])
  const playRef = useRef(play)
  playRef.current = play

  const ai: Color = player === 'w' ? 'b' : 'w'
  const aiToMove = enabled && !position.outcome.over && position.chess.turn() === ai
  const playerToMove = !position.outcome.over && position.chess.turn() === player

  // One effect owns the whole AI turn. Any change that makes it stale (undo, new game,
  // difficulty change) runs the cleanup, which cancels the search, so two searches never overlap.
  useEffect(() => {
    if (!aiToMove || engineError) return
    let stale = false
    const engine = getEngine()
    const fen = position.chess.fen()
    const plies = position.history.length
    const started = performance.now()
    engine
      .search(fen, LEVELS[level])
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
  }, [aiToMove, engineError, position, level, attempt])

  // Start loading Stockfish at once and report when it is ready.
  useEffect(() => {
    let off = false
    setEngineReady(false)
    getEngine().ready.then(
      () => !off && setEngineReady(true),
      () => {}, // failures surface through the search error path
    )
    return () => {
      off = true
    }
  }, [attempt])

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
    (move: PlayedMove) =>
      // Parity guard: a stray double-submit can never play a move for the engine's side.
      setMoves((ms) => ((ms.length % 2 === 0) === (player === 'w') ? [...ms, move] : ms)),
    [player],
  )

  const undo = useCallback(
    () =>
      setMoves((ms) => {
        const n = undoTarget(ms.length, player)
        return n === null ? ms : ms.slice(0, n)
      }),
    [player],
  )

  const newGame = useCallback(() => {
    getEngine().newGame()
    setPlayer(resolveColor(colorPref))
    setMoves([])
    setEngineError(null)
    playRef.current('start')
  }, [colorPref])

  const retryEngine = useCallback(() => {
    setEngineError(null)
    setAttempt((a) => a + 1)
  }, [])

  return {
    position,
    player,
    ai,
    thinking: aiToMove && !engineError,
    engineReady,
    inProgress: position.history.length > 0 && !position.outcome.over,
    playerToMove,
    canUndo: undoTarget(moves.length, player) !== null,
    engineError,
    makeMove,
    undo,
    newGame,
    retryEngine,
  }
}
