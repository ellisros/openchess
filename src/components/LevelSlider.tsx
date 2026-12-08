import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'
import { LEVELS } from '@/lib/levels'

/** Seven-step difficulty control shared by the home screen, the game panel and settings. */
export function LevelSlider({ level, onChange }: { level: number; onChange: (level: number) => void }) {
  const l = LEVELS[level]
  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <span className="font-display text-[22px] leading-none font-medium">{l.name}</span>
        <span className="font-mono text-xs text-muted-foreground">
          {level + 1} / {LEVELS.length}
        </span>
      </div>
      <Slider min={0} max={LEVELS.length - 1} step={1} value={[level]} onValueChange={([v]) => onChange(v)} aria-label="Difficulty" />
      <div className="flex justify-between px-[7px]" aria-hidden>
        {LEVELS.map((_, i) => (
          <span key={i} className={cn('h-1.5 w-px', i <= level ? 'bg-foreground/60' : 'bg-foreground/20')} />
        ))}
      </div>
      <p className="font-mono text-[11px] text-muted-foreground">
        skill {l.skill} · depth ≤ {l.depth} · ≤ {l.movetime / 1000}s a move
      </p>
    </div>
  )
}
