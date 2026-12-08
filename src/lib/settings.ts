import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_ELO, ELO_MAX, ELO_MIN, LEGACY_LEVEL_ELO } from './strength'

export const BOARD_THEMES = {
  walnut: { label: 'Walnut', light: '#e6d3ae', dark: '#a67c52' },
  emerald: { label: 'Emerald', light: '#eeeed2', dark: '#769656' },
  slate: { label: 'Slate', light: '#cfd6df', dark: '#6b7f99' },
  graphite: { label: 'Graphite', light: '#b9b9b9', dark: '#707070' },
  dusk: { label: 'Dusk', light: '#ddd8ea', dark: '#8c7bb0' },
} as const

export const PIECE_STYLES = {
  standard: 'Standard',
  shadow: 'Soft shadow',
  contrast: 'High contrast',
} as const

export type BoardThemeId = keyof typeof BOARD_THEMES
export type PieceStyleId = keyof typeof PIECE_STYLES
export type ColorPreference = 'white' | 'black' | 'random'

export interface Settings {
  /** Bot rating, ELO_MIN–ELO_MAX. */
  elo: number
  playerColor: ColorPreference
  boardTheme: BoardThemeId
  pieceStyle: PieceStyleId
  soundOn: boolean
  volume: number
  animations: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  elo: DEFAULT_ELO,
  playerColor: 'white',
  boardTheme: 'emerald',
  pieceStyle: 'standard',
  soundOn: true,
  volume: 0.5,
  animations: true,
}

const KEY = 'openchess.settings.v1'

/** Keeps only valid values so a stale or hand-edited entry can never break the app. */
export function sanitize(raw: unknown): Settings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const d = DEFAULT_SETTINGS
  const pick = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T => (allowed.includes(v as T) ? (v as T) : fallback)
  return {
    elo: typeof r.elo === 'number' && r.elo >= ELO_MIN && r.elo <= ELO_MAX ? Math.round(r.elo) : (LEGACY_LEVEL_ELO[r.level as number] ?? d.elo),
    playerColor: pick(r.playerColor, ['white', 'black', 'random'], d.playerColor),
    boardTheme: pick(r.boardTheme, Object.keys(BOARD_THEMES) as BoardThemeId[], d.boardTheme),
    pieceStyle: pick(r.pieceStyle, Object.keys(PIECE_STYLES) as PieceStyleId[], d.pieceStyle),
    soundOn: typeof r.soundOn === 'boolean' ? r.soundOn : d.soundOn,
    volume: typeof r.volume === 'number' && r.volume >= 0 && r.volume <= 1 ? r.volume : d.volume,
    animations: typeof r.animations === 'boolean' ? r.animations : d.animations,
  }
}

function load(): Settings {
  try {
    return sanitize(JSON.parse(localStorage.getItem(KEY) ?? 'null'))
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(load)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(settings))
    } catch {
      /* storage unavailable (private mode / quota): settings just won't persist */
    }
  }, [settings])
  const update = useCallback((patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })), [])
  return [settings, update] as const
}
