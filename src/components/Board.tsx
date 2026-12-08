import { useEffect, useMemo, useRef, useState } from 'react'
import type { Color, Move, PieceSymbol, Square } from 'chess.js'
import type { TrackedPiece } from '../lib/game'
import { BOARD_THEMES, type BoardThemeId, type PieceStyleId } from '../lib/settings'
import { PieceImg } from './Piece'

const FILES = 'abcdefgh'
const PROMOTIONS: PieceSymbol[] = ['q', 'r', 'b', 'n']
const DRAG_THRESHOLD = 5

interface Props {
  pieces: TrackedPiece[]
  legalMoves: Move[]
  /** True only while the human may move. */
  interactive: boolean
  playerColor: Color
  orientation: Color
  lastMove: { from: Square; to: Square } | null
  checkSquare: Square | null
  theme: BoardThemeId
  pieceStyle: PieceStyleId
  animate: boolean
  onMove: (from: Square, to: Square, promotion?: PieceSymbol) => void
}

interface Drag {
  id: string
  from: Square
  x: number
  y: number
  moved: boolean
  wasSelected: boolean
  startX: number
  startY: number
}

function coords(square: Square, orientation: Color) {
  const file = FILES.indexOf(square[0])
  const rank = Number(square[1]) - 1
  return orientation === 'w' ? { col: file, row: 7 - rank } : { col: 7 - file, row: rank }
}

export function Board({ pieces, legalMoves, interactive, playerColor, orientation, lastMove, checkSquare, theme, pieceStyle, animate, onMove }: Props) {
  const boardRef = useRef<HTMLDivElement>(null)
  const [selected, setSelected] = useState<Square | null>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [promo, setPromo] = useState<{ from: Square; to: Square } | null>(null)

  // Any position change (move, undo, new game) invalidates selection state.
  useEffect(() => {
    setSelected(null)
    setDrag(null)
    setPromo(null)
  }, [pieces])
  useEffect(() => {
    if (!promo) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPromo(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [promo])
  useEffect(() => {
    if (!interactive) {
      setSelected(null)
      setDrag(null)
    }
  }, [interactive])

  const bySquare = useMemo(() => new Map(pieces.map((p) => [p.square, p])), [pieces])
  const targets = useMemo(() => {
    const map = new Map<Square, Move>()
    if (selected) for (const m of legalMoves) if (m.from === selected) map.set(m.to, m)
    return map
  }, [selected, legalMoves])

  function squareAt(clientX: number, clientY: number): Square | null {
    const rect = boardRef.current?.getBoundingClientRect()
    if (!rect) return null
    const col = Math.floor(((clientX - rect.left) / rect.width) * 8)
    const row = Math.floor(((clientY - rect.top) / rect.height) * 8)
    if (col < 0 || col > 7 || row < 0 || row > 7) return null
    const file = orientation === 'w' ? col : 7 - col
    const rank = orientation === 'w' ? 8 - row : row + 1
    return `${FILES[file]}${rank}` as Square
  }

  function attempt(from: Square, to: Square) {
    const options = legalMoves.filter((m) => m.from === from && m.to === to)
    setSelected(null)
    if (!options.length) return
    if (options[0].promotion) setPromo({ from, to })
    else onMove(from, to)
  }

  function onPointerDown(e: React.PointerEvent) {
    if (!interactive || promo || e.button !== 0) return
    const sq = squareAt(e.clientX, e.clientY)
    if (!sq) return
    if (selected && targets.has(sq)) return attempt(selected, sq)
    const piece = bySquare.get(sq)
    if (piece && piece.color === playerColor) {
      const rect = boardRef.current!.getBoundingClientRect()
      e.currentTarget.setPointerCapture(e.pointerId)
      setDrag({ id: piece.id, from: sq, x: e.clientX - rect.left, y: e.clientY - rect.top, moved: false, wasSelected: selected === sq, startX: e.clientX, startY: e.clientY })
      setSelected(sq)
    } else setSelected(null)
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!drag) return
    const rect = boardRef.current!.getBoundingClientRect()
    const moved = drag.moved || Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > DRAG_THRESHOLD
    setDrag({ ...drag, x: e.clientX - rect.left, y: e.clientY - rect.top, moved })
  }

  function onPointerUp(e: React.PointerEvent) {
    if (!drag) return
    const { from, moved, wasSelected } = drag
    setDrag(null)
    if (!moved) return wasSelected ? setSelected(null) : undefined // plain click: keep selection, or toggle it off
    const to = squareAt(e.clientX, e.clientY)
    if (to && to !== from) attempt(from, to)
    else setSelected(null)
  }

  const { light, dark } = BOARD_THEMES[theme]
  const squares: Square[] = []
  for (let row = 0; row < 8; row++)
    for (let col = 0; col < 8; col++) {
      const file = orientation === 'w' ? col : 7 - col
      const rank = orientation === 'w' ? 8 - row : row + 1
      squares.push(`${FILES[file]}${rank}` as Square)
    }

  return (
    <div
      ref={boardRef}
      className="board relative aspect-square w-full select-none overflow-hidden rounded-[3px] ring-1 ring-black/50 shadow-[0_24px_48px_-24px_rgb(0_0_0/0.75)]"
      style={{ touchAction: 'none', cursor: drag?.moved ? 'grabbing' : undefined }}
      data-pstyle={pieceStyle}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => setDrag(null)}
      role="application"
      aria-label="Chessboard"
    >
      <div className="grid h-full w-full grid-cols-8 grid-rows-8">
        {squares.map((sq, i) => {
          const col = i % 8
          const row = Math.floor(i / 8)
          const isLight = (FILES.indexOf(sq[0]) + Number(sq[1])) % 2 === 1
          const target = targets.get(sq)
          const isLast = lastMove && (lastMove.from === sq || lastMove.to === sq)
          const labelColor = isLight ? dark : light
          return (
            <div key={sq} data-square={sq} className="relative" style={{ background: isLight ? light : dark }}>
              {isLast && <div className="absolute inset-0 bg-brass/40" />}
              {selected === sq && <div className="absolute inset-0 bg-brass/60" />}
              {checkSquare === sq && <div className="absolute inset-0" style={{ background: 'radial-gradient(circle, rgba(235,64,52,0.95) 0%, rgba(235,64,52,0.55) 45%, transparent 75%)' }} />}
              {target && (
                <div className="pointer-events-none absolute inset-0 grid place-items-center">
                  {target.isCapture() || target.isEnPassant() ? (
                    <div className="h-[88%] w-[88%] rounded-full border-[5px] border-black/30" />
                  ) : (
                    <div className="h-[28%] w-[28%] rounded-full bg-black/30" />
                  )}
                </div>
              )}
              {col === 0 && <span className="pointer-events-none absolute left-[4%] top-[2%] text-[clamp(9px,1.6vw,12px)] font-mono font-semibold leading-none" style={{ color: labelColor }}>{sq[1]}</span>}
              {row === 7 && <span className="pointer-events-none absolute bottom-[3%] right-[5%] text-[clamp(9px,1.6vw,12px)] font-mono font-semibold leading-none" style={{ color: labelColor }}>{sq[0]}</span>}
            </div>
          )
        })}
      </div>

      {pieces.map((p) => {
        const { col, row } = coords(p.square, orientation)
        const dragging = drag?.moved && drag.id === p.id ? drag : null
        const size = boardRef.current?.getBoundingClientRect().width ?? 0
        const transform = dragging ? `translate(${dragging.x - size / 16}px, ${dragging.y - size / 16}px)` : `translate(${col * 100}%, ${row * 100}%)`
        return (
          <div
            key={p.id}
            data-piece={p.id}
            className="pointer-events-none absolute left-0 top-0 h-[12.5%] w-[12.5%]"
            style={{
              transform,
              transition: dragging || !animate ? 'none' : 'transform 180ms cubic-bezier(0.2, 0.7, 0.2, 1)',
              zIndex: dragging ? 30 : 10,
              cursor: 'grab',
            }}
          >
            <PieceImg color={p.color} type={p.type} className="h-full w-full" />
          </div>
        )
      })}

      {promo && (() => {
        const { col, row } = coords(promo.to, orientation)
        const color = playerColor
        const atTop = row === 0
        return (
          <div className="absolute inset-0 z-40 bg-black/60" onPointerDown={(e) => { e.stopPropagation(); setPromo(null) }}>
            <div
              role="dialog"
              aria-label="Choose promotion piece"
              className={`absolute flex w-[12.5%] rounded-sm bg-popover shadow-2xl ring-1 ring-border ${atTop ? 'flex-col' : 'flex-col-reverse'}`}
              style={{ left: `${col * 12.5}%`, [atTop ? 'top' : 'bottom']: 0, height: '50%' }}
              onPointerDown={(e) => e.stopPropagation()}
            >
              {PROMOTIONS.map((t) => (
                <button
                  key={t}
                  aria-label={`Promote to ${t}`}
                  data-promote={t}
                  className="flex-1 p-[6%] transition hover:bg-white/15 focus-visible:bg-white/15 focus-visible:outline-none"
                  onClick={() => { const { from, to } = promo; setPromo(null); onMove(from, to, t) }}
                >
                  <PieceImg color={color} type={t} className="h-full w-full" />
                </button>
              ))}
            </div>
          </div>
        )
      })()}
    </div>
  )
}
