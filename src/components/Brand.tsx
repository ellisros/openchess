import { cn } from '@/lib/utils'
import { PieceImg } from './Piece'

export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn('grid size-9 shrink-0 place-items-center rounded-md bg-card ring-1 ring-border', className)}>
      <PieceImg color="w" type="n" className="size-6" />
    </span>
  )
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('font-display text-[19px] leading-none font-semibold tracking-tight', className)}>
      Open<span className="font-normal italic">Chess</span>
    </span>
  )
}
