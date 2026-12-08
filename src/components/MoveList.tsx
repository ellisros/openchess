import { useEffect, useRef } from 'react'
import type { Move } from 'chess.js'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'

function Ply({ san, current }: { san?: string; current: boolean }) {
  return <span className={cn('w-fit rounded-sm px-1.5 py-0.5', current && 'bg-brand/15 font-medium text-brand')}>{san}</span>
}

export function MoveList({ history }: { history: Move[] }) {
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' })
  }, [history.length])

  if (history.length === 0)
    return (
      <div className="grid h-full place-items-center p-6 text-center">
        <p className="text-sm text-muted-foreground">Moves will show up here.</p>
      </div>
    )

  const rows: { n: number; w: Move; b?: Move }[] = []
  for (let i = 0; i < history.length; i += 2) rows.push({ n: i / 2 + 1, w: history[i], b: history[i + 1] })
  const last = history.length - 1

  return (
    <ScrollArea className="h-full">
      <ol className="py-1.5 text-sm tabular-nums" aria-label="Move history">
        {rows.map((r, i) => (
          <li key={r.n} className="grid grid-cols-[2.5rem_1fr_1fr] items-center px-3 py-0.5">
            <span className="text-muted-foreground">{r.n}.</span>
            <Ply san={r.w.san} current={i * 2 === last} />
            <Ply san={r.b?.san} current={i * 2 + 1 === last} />
          </li>
        ))}
      </ol>
      <div ref={end} />
    </ScrollArea>
  )
}
