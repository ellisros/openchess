import type { Strength as Level } from './strength'

interface Waiter {
  match: (line: string) => boolean
  resolve: (line: string) => void
  reject: (err: Error) => void
}

/**
 * Thin UCI wrapper around Stockfish running in a Web Worker.
 * Searches are serialised: a new search never starts until the previous one has returned.
 */
export class Engine {
  private worker: Worker
  private waiters: Waiter[] = []
  private chain: Promise<unknown> = Promise.resolve()
  readonly ready: Promise<void>
  private generation = 0
  private searching = false

  constructor(url: string) {
    this.worker = new Worker(url)
    this.worker.onmessage = (e: MessageEvent) => {
      const line = String(e.data)
      const i = this.waiters.findIndex((w) => w.match(line))
      if (i >= 0) this.waiters.splice(i, 1)[0].resolve(line)
    }
    this.worker.onerror = (e) => this.fail(new Error(e.message || 'Stockfish failed to load'))
    this.ready = this.handshake()
    this.ready.catch(() => {}) // surfaced through search(); avoids an unhandled rejection
  }

  private send(cmd: string) {
    this.worker.postMessage(cmd)
  }

  private waitFor(match: (line: string) => boolean): Promise<string> {
    return new Promise((resolve, reject) => this.waiters.push({ match, resolve, reject }))
  }

  private fail(err: Error) {
    for (const w of this.waiters.splice(0)) w.reject(err)
  }

  private async handshake() {
    const uciok = this.waitFor((l) => l === 'uciok')
    this.send('uci')
    await uciok
    const readyok = this.waitFor((l) => l === 'readyok')
    this.send('isready')
    await readyok
  }

  /** Resolves to a UCI move such as "e2e4" or "e7e8q", or null if cancelled / no legal move. */
  search(fen: string, level: Level): Promise<string | null> {
    const gen = this.generation
    const run = this.chain.then(() => this.run(gen, fen, level))
    this.chain = run.catch(() => {})
    return run
  }

  private async run(gen: number, fen: string, level: Level): Promise<string | null> {
    await this.ready
    if (gen !== this.generation) return null
    this.send(`setoption name UCI_LimitStrength value ${level.uciElo !== null}`)
    if (level.uciElo !== null) this.send(`setoption name UCI_Elo value ${level.uciElo}`)
    this.send(`setoption name Skill Level value ${level.skill}`)
    this.send(`position fen ${fen}`)
    const best = this.waitFor((l) => l.startsWith('bestmove'))
    this.searching = true
    this.send(`go depth ${level.depth} movetime ${level.movetime}`)
    const line = await best.finally(() => (this.searching = false))
    if (gen !== this.generation) return null
    const move = line.split(' ')[1]
    return move && move !== '(none)' ? move : null
  }

  /** Invalidates any queued or running search; its promise resolves to null. */
  cancel() {
    this.generation++
    if (this.searching) this.send('stop')
  }

  newGame() {
    this.cancel()
    this.chain = this.chain.then(() => this.send('ucinewgame'))
  }
}

let shared: Engine | null = null

/** Resolved against the page URL so it works under any GitHub Pages sub-path. */
export function getEngine(): Engine {
  shared ??= new Engine(new URL(`${import.meta.env.BASE_URL}stockfish/stockfish-19-lite-single.js`, location.href).href)
  return shared
}

/** Drops a crashed engine so the next getEngine() starts a fresh worker. */
export function resetEngine() {
  shared = null
}
