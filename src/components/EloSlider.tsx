import { RollingNumber } from '@/components/ui/rolling-number'
import { Slider } from '@/components/ui/slider'
import { ELO_MAX, ELO_MIN, ratingLabel } from '@/lib/strength'

/** Continuous bot rating control. The selected rating is the headline. */
export function EloSlider({ elo, onChange }: { elo: number; onChange: (elo: number) => void }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-5xl leading-none font-semibold tracking-tight tabular-nums">
          <RollingNumber value={elo} stiffness={300} damping={30} format={(n) => String(n)} />
        </span>
        <span className="text-sm font-medium text-brand">{ratingLabel(elo)}</span>
      </div>
      <Slider className="mt-5" min={ELO_MIN} max={ELO_MAX} step={1} value={[elo]} onValueChange={([v]) => onChange(v)} aria-label="Bot rating" />
      <div className="mt-2 flex justify-between text-xs text-muted-foreground tabular-nums">
        <span>{ELO_MIN}</span>
        <span>{ELO_MAX}</span>
      </div>
    </div>
  )
}
