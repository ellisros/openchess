import { cn } from '@/lib/utils'
import { PieceImg } from './Piece'

export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn('grid size-8 shrink-0 place-items-center rounded-md bg-brand/15 ring-1 ring-brand/30', className)}>
      <PieceImg color="w" type="n" className="size-5" />
    </span>
  )
}

export function Wordmark({ className }: { className?: string }) {
  return <span className={cn('text-[17px] leading-none font-semibold tracking-tight', className)}>OpenChess</span>
}
