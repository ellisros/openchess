import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

/** Shared chrome for the setup screens: back link, title, content. */
export function SetupFrame({ title, subtitle, onBack, children }: { title: string; subtitle?: string; onBack: () => void; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[420px] flex-1 px-4 py-6 animate-in fade-in-0 slide-in-from-bottom-1 duration-300 sm:py-12">
      <Button variant="ghost" size="sm" className="-ml-2 text-muted-foreground" onClick={onBack}>
        <ArrowLeft /> Back
      </Button>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">{title}</h1>
      {subtitle && <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>}
      <div className="mt-6">{children}</div>
    </div>
  )
}
