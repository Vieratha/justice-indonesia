// In-game base theme (GDD §14). A visual preference: once characters exist its initial value follows
// the character's gender, but it is never locked. Stored per character profile (state/save.ts),
// apart from the save game.
export const THEMES = [
  { id: 'biru-arsip', label: 'Biru Arsip', swatches: ['#3f4a5c', '#c9d3e0', '#e8edf3', '#9fb3cf'] },
  { id: 'mawar-arsip', label: 'Mawar Arsip', swatches: ['#5c4450', '#e6cdd6', '#f4e9ec', '#dbaebd'] },
] as const
export type ThemeId = (typeof THEMES)[number]['id']

/** Temporary default while there is no choice or gender data yet. */
export const DEFAULT_THEME: ThemeId = 'biru-arsip'

export const isThemeId = (v: unknown): v is ThemeId => THEMES.some((t) => t.id === v)

/** Only `.ingame` reads this attribute, so the Main Menu is never affected. */
export function applyTheme(t: ThemeId) {
  document.documentElement.dataset.theme = t
}
