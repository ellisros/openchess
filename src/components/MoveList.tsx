import { useEffect, useRef } from 'react'
import type { Move } from 'chess.js'

export function MoveList({ history }: { history: Move[] }) {
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' })
  }, [history.length])
  const rows: { n: number; w: string; b?: string }[] = []
  for (let i = 0; i < history.length; i += 2) rows.push({ n: i / 2 + 1, w: history[i].san, b: history[i + 1]?.san })

  return (
    <div className="thin-scroll h-full overflow-y-auto font-mono text-sm" aria-label="Move history" role="log">
      {rows.length === 0 ? (
        <p className="p-4 font-sans text-sm text-muted">Moves will appear here.</p>
      ) : (
        <ol>
          {rows.map((r, i) => (
            <li key={r.n} className={`grid grid-cols-[2.5rem_1fr_1fr] px-3 py-1 ${i % 2 ? '' : 'bg-white/[0.025]'}`}>
              <span className="text-muted">{r.n}.</span>
              <span className={i * 2 === history.length - 1 ? 'font-semibold text-accent' : ''}>{r.w}</span>
              <span className={i * 2 + 1 === history.length - 1 ? 'font-semibold text-accent' : ''}>{r.b}</span>
            </li>
          ))}
        </ol>
      )}
      <div ref={end} />
    </div>
  )
}
