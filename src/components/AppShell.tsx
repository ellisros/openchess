import type { ReactNode } from 'react'
import { ChessKnight, House, SlidersHorizontal, Swords } from 'lucide-react'
import type { View } from '@/hooks/useHashView'
import { cn } from '@/lib/utils'
import { LogoMark, Wordmark } from './Brand'
import { IconButton } from './IconButton'

interface Props {
  view: View
  onNavigate: (view: View) => void
  onOpenSettings: () => void
  children: ReactNode
}

const NAV = [
  { view: 'home' as const, label: 'Home', Icon: House },
  { view: 'play' as const, label: 'Play', Icon: Swords },
]

export function AppShell({ view, onNavigate, onOpenSettings, children }: Props) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[60px_minmax(0,1fr)]">
      {/* Desktop rail */}
      <nav aria-label="Main" className="sticky top-0 hidden h-dvh flex-col items-center gap-1 border-r py-3 lg:flex">
        <LogoMark className="mb-4" />
        {NAV.map(({ view: v, label, Icon }) => (
          <IconButton
            key={v}
            label={label}
            side="right"
            variant="ghost"
            size="icon"
            aria-current={view === v ? 'page' : undefined}
            onClick={() => onNavigate(v)}
            className={cn('relative text-muted-foreground', view === v && 'bg-accent text-foreground before:absolute before:top-2 before:bottom-2 before:-left-[11px] before:w-0.5 before:rounded-full before:bg-brass')}
          >
            <Icon />
          </IconButton>
        ))}
        <IconButton label="Settings" side="right" variant="ghost" size="icon" className="mt-auto text-muted-foreground" onClick={onOpenSettings}>
          <SlidersHorizontal />
        </IconButton>
      </nav>

      <div className="flex min-h-dvh min-w-0 flex-col">
        {/* Mobile top bar */}
        <header className="flex h-12 items-center gap-2.5 border-b px-4 lg:hidden">
          <ChessKnight className="size-5 text-brass" strokeWidth={1.75} />
          <Wordmark />
        </header>

        <main className="flex-1 pb-[calc(3.5rem+env(safe-area-inset-bottom))] lg:pb-0">{children}</main>

        {/* Mobile bottom nav */}
        <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 grid h-[calc(3.5rem+env(safe-area-inset-bottom))] grid-cols-3 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
          {NAV.map(({ view: v, label, Icon }) => (
            <button key={v} aria-current={view === v ? 'page' : undefined} onClick={() => onNavigate(v)} className={cn('flex flex-col items-center justify-center gap-1 text-[11px] transition-colors', view === v ? 'text-foreground' : 'text-muted-foreground')}>
              <Icon className={cn('size-5', view === v && 'text-brass')} strokeWidth={1.75} />
              {label}
            </button>
          ))}
          <button onClick={onOpenSettings} className="flex flex-col items-center justify-center gap-1 text-[11px] text-muted-foreground">
            <SlidersHorizontal className="size-5" strokeWidth={1.75} />
            Settings
          </button>
        </nav>
      </div>
    </div>
  )
}
