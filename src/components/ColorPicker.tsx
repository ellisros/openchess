import { Shuffle } from 'lucide-react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { ColorPreference } from '@/lib/settings'
import { PieceImg } from './Piece'

const OPTIONS: { value: ColorPreference; label: string }[] = [
  { value: 'white', label: 'White' },
  { value: 'random', label: 'Random' },
  { value: 'black', label: 'Black' },
]

export function ColorPicker({ value, onChange, label = 'Play as' }: { value: ColorPreference; onChange: (v: ColorPreference) => void; label?: string }) {
  return (
    <ToggleGroup type="single" variant="outline" value={value} onValueChange={(v) => v && onChange(v as ColorPreference)} aria-label={label} className="grid w-full grid-cols-3">
      {OPTIONS.map((o) => (
        <ToggleGroupItem key={o.value} value={o.value} aria-label={o.label} className="h-11 gap-2 data-[state=on]:border-brand data-[state=on]:bg-brand/10 data-[state=on]:text-foreground">
          {o.value === 'random' ? <Shuffle className="size-4" /> : <PieceImg color={o.value === 'white' ? 'w' : 'b'} type="k" className="size-6" />}
          <span className="text-sm">{o.label}</span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
