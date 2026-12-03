// shortcut: LocalStorage only (GDD §15 prototype), move to IndexedDB when saves outgrow ~5 MB.
export const SAVE_VERSION = 1
const KEY = 'justice-indonesia:save'

export type GameState = {
  version: number
  playerName: string
  chapter: number
  savedAt: string
}

export function newGame(playerName: string): GameState {
  return { version: SAVE_VERSION, playerName, chapter: 1, savedAt: new Date().toISOString() }
}

export function saveGame(state: GameState): GameState {
  const saved = { ...state, savedAt: new Date().toISOString() }
  localStorage.setItem(KEY, JSON.stringify(saved))
  return saved
}

// Returns null for missing, corrupt or wrong-version saves instead of crashing the menu.
export function loadGame(): GameState | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (s?.version !== SAVE_VERSION || typeof s.playerName !== 'string' || typeof s.chapter !== 'number') return null
    return s
  } catch {
    return null
  }
}
