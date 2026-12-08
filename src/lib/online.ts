import type { Color, PieceSymbol, Square } from 'chess.js'
import type { DataConnection, Peer } from 'peerjs'
import type { ColorPreference } from './settings'

/**
 * Two-player link over WebRTC (PeerJS). The public PeerJS broker only introduces the two
 * browsers; moves then travel directly between them. A lobby code is the host's peer id.
 */
type Wire = { t: 'hello'; guest: Color } | { t: 'ping' } | { t: 'bye' } | { t: 'move'; ply: number; from: Square; to: Square; promotion?: PieceSymbol }

export type LinkEvent =
  | { type: 'open'; color: Color }
  | { type: 'move'; ply: number; from: Square; to: Square; promotion?: PieceSymbol }
  | { type: 'close' }
  | { type: 'error'; message: string }

const PREFIX = 'openchess-'
const CONNECT_TIMEOUT_MS = 15000
const PING_MS = 5000
const SILENCE_MS = 40000

export const isCode = (s: string) => /^\d{6}$/.test(s)

const randomCode = () => String(Math.floor(Math.random() * 1_000_000)).padStart(6, '0')
const other = (c: Color): Color => (c === 'w' ? 'b' : 'w')

export class Link {
  code = ''
  /** My colour; known once the link is open. */
  color: Color | null = null
  private peer!: Peer
  private conn: DataConnection | null = null
  private handlers = new Set<(e: LinkEvent) => void>()
  private queue: LinkEvent[] = []
  private closed = false
  private timer: ReturnType<typeof setTimeout> | undefined
  private beat: ReturnType<typeof setInterval> | undefined
  private seen = 0

  /** Events that arrive while nobody listens (screen hand-over) are kept and replayed. */
  on(fn: (e: LinkEvent) => void) {
    this.handlers.add(fn)
    for (const e of this.queue.splice(0)) fn(e)
    return () => void this.handlers.delete(fn)
  }

  private emit(e: LinkEvent) {
    if (this.closed && e.type !== 'close') return
    if (this.handlers.size === 0) this.queue.push(e)
    else for (const h of [...this.handlers]) h(e)
  }

  /** Opens a lobby. Resolves with the six-digit code; `open` fires when a guest joins. */
  static async host(pref: ColorPreference): Promise<Link> {
    const { Peer } = await import('peerjs')
    const link = new Link()
    const mine: Color = pref === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : pref === 'white' ? 'w' : 'b'
    for (let attempt = 0; ; attempt++) {
      const code = randomCode()
      const peer = new Peer(PREFIX + code)
      try {
        await new Promise<void>((resolve, reject) => {
          peer.on('open', () => resolve())
          peer.on('error', reject)
        })
      } catch (err) {
        peer.destroy()
        if ((err as { type?: string }).type === 'unavailable-id' && attempt < 4) continue
        throw new Error(friendly(err))
      }
      link.peer = peer
      link.code = code
      break
    }
    link.color = mine
    link.peer.on('error', (err) => link.fail(friendly(err)))
    link.peer.on('connection', (conn) => {
      if (link.conn) return conn.close() // lobby is full
      link.attach(conn)
      conn.on('open', () => {
        conn.send({ t: 'hello', guest: other(mine) } satisfies Wire)
        link.emit({ type: 'open', color: mine })
      })
    })
    return link
  }

  /** Joins a lobby. Resolves once the broker accepts us; `open` fires when the host answers. */
  static async join(code: string): Promise<Link> {
    const { Peer } = await import('peerjs')
    const link = new Link()
    link.code = code
    link.peer = new Peer()
    await new Promise<void>((resolve, reject) => {
      link.peer.on('open', () => resolve())
      link.peer.on('error', reject)
    }).catch((err) => {
      link.peer.destroy()
      throw new Error(friendly(err))
    })
    link.peer.on('error', (err) => link.fail(friendly(err)))
    link.attach(link.peer.connect(PREFIX + code, { reliable: true }))
    link.timer = setTimeout(() => !link.color && link.fail('Could not reach that lobby. Check the code and try again.'), CONNECT_TIMEOUT_MS)
    return link
  }

  private attach(conn: DataConnection) {
    this.conn = conn
    // Closing a tab is not always noticed by WebRTC for a long while, so also say goodbye
    // on page hide and ping while connected: silence for SILENCE_MS counts as a disconnect.
    this.seen = Date.now()
    this.beat = setInterval(() => {
      conn.send({ t: 'ping' } satisfies Wire)
      if (Date.now() - this.seen > SILENCE_MS) this.emit({ type: 'close' })
    }, PING_MS)
    addEventListener('pagehide', this.bye)
    conn.on('data', (raw) => {
      const msg = raw as Wire
      this.seen = Date.now()
      if (msg.t === 'bye') this.emit({ type: 'close' })
      else if (msg.t === 'hello') {
        clearTimeout(this.timer)
        this.color = msg.guest
        this.emit({ type: 'open', color: msg.guest })
      } else if (msg.t === 'move') this.emit({ type: 'move', ply: msg.ply, from: msg.from, to: msg.to, promotion: msg.promotion })
    })
    conn.on('close', () => {
      clearInterval(this.beat)
      this.emit({ type: 'close' })
    })
    conn.on('error', () => this.emit({ type: 'close' }))
  }

  private fail(message: string) {
    this.emit({ type: 'error', message })
  }

  sendMove(ply: number, from: Square, to: Square, promotion?: PieceSymbol) {
    this.conn?.send({ t: 'move', ply, from, to, promotion } satisfies Wire)
  }

  private bye = () => this.conn?.send({ t: 'bye' } satisfies Wire)

  close() {
    if (this.closed) return
    this.bye()
    clearTimeout(this.timer)
    clearInterval(this.beat)
    removeEventListener('pagehide', this.bye)
    this.closed = true
    this.conn?.close()
    this.peer?.destroy()
    this.handlers.clear()
  }
}

function friendly(err: unknown): string {
  switch ((err as { type?: string })?.type) {
    case 'peer-unavailable':
      return 'No lobby with that code. Check it and try again.'
    case 'network':
    case 'server-error':
    case 'socket-error':
    case 'socket-closed':
      return 'Could not reach the matchmaking server. Check your connection.'
    case 'webrtc':
      return 'The direct connection failed. Your network may be blocking it.'
    default:
      return (err as Error)?.message || 'Something went wrong with the connection.'
  }
}
