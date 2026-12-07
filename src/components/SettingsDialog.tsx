import { useEffect, useRef } from 'react'
import { BOARD_THEMES, PIECE_STYLES, type BoardThemeId, type ColorPreference, type PieceStyleId, type Settings } from '../lib/settings'
import { playSound } from '../lib/sounds'
import { Field, LevelPicker, Segmented, Toggle } from './ui'

interface Props {
  settings: Settings
  onChange: (patch: Partial<Settings>) => void
  onClose: () => void
}

export function SettingsDialog({ settings, onChange, onClose }: Props) {
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    panel.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      prev?.focus()
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
        className="pop-in flex h-full w-full max-w-sm flex-col border-l border-line bg-panel shadow-2xl outline-none"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-base font-semibold">Settings</h2>
          <button onClick={onClose} aria-label="Close settings" className="rounded p-1.5 text-muted hover:bg-white/10 hover:text-ink">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>

        <div className="thin-scroll flex-1 space-y-7 overflow-y-auto px-5 py-5">
          <Field label="Difficulty">
            <LevelPicker level={settings.level} onChange={(level) => onChange({ level })} />
          </Field>

          <Field label="Play as" hint="Applies to the next game">
            <Segmented<ColorPreference>
              label="Player colour"
              value={settings.playerColor}
              onChange={(playerColor) => onChange({ playerColor })}
              options={[{ value: 'white', label: 'White' }, { value: 'random', label: 'Random' }, { value: 'black', label: 'Black' }]}
            />
          </Field>

          <Field label="Board theme">
            <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Board theme">
              {(Object.keys(BOARD_THEMES) as BoardThemeId[]).map((id) => {
                const t = BOARD_THEMES[id]
                return (
                  <button
                    key={id}
                    role="radio"
                    aria-checked={settings.boardTheme === id}
                    aria-label={t.label}
                    title={t.label}
                    onClick={() => onChange({ boardTheme: id })}
                    className={`grid aspect-square grid-cols-2 overflow-hidden rounded ring-2 transition ${settings.boardTheme === id ? 'ring-accent' : 'ring-transparent hover:ring-white/25'}`}
                  >
                    <span style={{ background: t.light }} />
                    <span style={{ background: t.dark }} />
                    <span style={{ background: t.dark }} />
                    <span style={{ background: t.light }} />
                  </button>
                )
              })}
            </div>
          </Field>

          <Field label="Piece appearance">
            <Segmented<PieceStyleId>
              label="Piece appearance"
              value={settings.pieceStyle}
              onChange={(pieceStyle) => onChange({ pieceStyle })}
              options={(Object.keys(PIECE_STYLES) as PieceStyleId[]).map((value) => ({ value, label: PIECE_STYLES[value] }))}
            />
          </Field>

          <Field label="Sound">
            <div className="flex items-center justify-between">
              <span className="text-sm">Sound effects</span>
              <Toggle label="Sound effects" checked={settings.soundOn} onChange={(soundOn) => onChange({ soundOn })} />
            </div>
            <div className={`flex items-center gap-3 ${settings.soundOn ? '' : 'pointer-events-none opacity-40'}`}>
              <label htmlFor="volume" className="text-sm text-muted">Volume</label>
              <input
                id="volume"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.volume}
                disabled={!settings.soundOn}
                onChange={(e) => onChange({ volume: Number(e.target.value) })}
                onPointerUp={() => playSound('move', settings.volume)}
                className="h-1 flex-1 accent-accent"
              />
              <span className="w-9 text-right text-sm tabular-nums text-muted">{Math.round(settings.volume * 100)}%</span>
            </div>
          </Field>

          <Field label="Animation">
            <div className="flex items-center justify-between">
              <span className="text-sm">Animate piece movement</span>
              <Toggle label="Animate piece movement" checked={settings.animations} onChange={(animations) => onChange({ animations })} />
            </div>
          </Field>
        </div>
      </div>
    </div>
  )
}
