import { Shuffle } from 'lucide-react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { ColorPreference } from '@/lib/settings'
import { PieceImg } from './Piece'

const OPTIONS: { value: ColorPreference; label: string }[] = [
  { value: 'white', label: 'White' },
  { value: 'random', label: 'Random' },
  { value: 'black', label: 'Black' },
]

export function ColorPicker({ value, onChange }: { value: ColorPreference; onChange: (v: ColorPreference) => void }) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      value={value}
      onValueChange={(v) => v && onChange(v as ColorPreference)}
      aria-label="Play as"
      className="grid w-full grid-cols-3"
    >
      {OPTIONS.map((o) => (
        <ToggleGroupItem key={o.value} value={o.value} aria-label={o.label} className="h-11 gap-2 data-[state=on]:bg-accent data-[state=on]:text-foreground data-[state=on]:ring-1 data-[state=on]:ring-brass/70">
          {o.value === 'random' ? <Shuffle className="size-4" /> : <PieceImg color={o.value === 'white' ? 'w' : 'b'} type="k" className="size-6" />}
          <span className="text-[13px]">{o.label}</span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
