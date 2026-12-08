import { Play } from 'lucide-react'
import { TextureButton } from '@/components/ui/texture-button'
import type { Settings } from '@/lib/settings'
import { ColorPicker } from './ColorPicker'
import { EloSlider } from './EloSlider'
import { SetupFrame } from './SetupFrame'

interface Props {
  settings: Settings
  update: (patch: Partial<Settings>) => void
  onBack: () => void
  onStart: () => void
}

export function BotSetup({ settings, update, onBack, onStart }: Props) {
  return (
    <SetupFrame title="Play against a bot" subtitle="Stockfish, tuned to the rating you choose." onBack={onBack}>
      <div className="space-y-7">
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground">Bot rating</h2>
          <EloSlider elo={settings.elo} onChange={(elo) => update({ elo })} />
        </section>
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground">Play as</h2>
          <ColorPicker value={settings.playerColor} onChange={(playerColor) => update({ playerColor })} />
        </section>
        <TextureButton variant="accent" size="lg" className="h-11" onClick={onStart}>
          <Play className="size-4 fill-current" /> Start game
        </TextureButton>
      </div>
    </SetupFrame>
  )
}
