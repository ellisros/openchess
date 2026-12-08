import type { ReactNode } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { LogoMark, Wordmark } from './Brand'
import { IconButton } from './IconButton'

interface Props {
  onHome: () => void
  onOpenSettings: () => void
  children: ReactNode
}

export function AppShell({ onHome, onOpenSettings, children }: Props) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-14 shrink-0 items-center justify-between border-b px-4 sm:px-6">
        <button onClick={onHome} aria-label="OpenChess home" className="flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <LogoMark />
          <Wordmark />
        </button>
        <IconButton label="Settings" side="bottom" variant="ghost" size="icon" onClick={onOpenSettings}>
          <SlidersHorizontal />
        </IconButton>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  )
}
