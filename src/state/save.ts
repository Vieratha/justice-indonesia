import { DEFAULT_THEME, isThemeId, type ThemeId } from '../ui/theme.ts'
import { normalizeCasework, type Casework } from './casework.ts'
import { defaultCharacter, displayName, normalizeCharacter, splitName, type CharacterData, type Gender } from './character.ts'

// Local persistence (Tahap 1). One LocalStorage key per record (D7):
//   justice-indonesia:profile:<id>        CharacterProfile — identity and preferences
//   justice-indonesia:save:<id>:<slot>    SaveGame — progress; slot is "auto" or 1–5 (D2)
//   justice-indonesia:migration           marker for the one-time migration of Batch 1 data
// Profiles are found by scanning keys, so there is no index that could fall out of sync.
// shortcut: LocalStorage only (GDD §15 prototype), move to IndexedDB when saves outgrow ~5 MB.

const NS = 'justice-indonesia:'
const PROFILE_PREFIX = `${NS}profile:`
const SAVE_PREFIX = `${NS}save:`
const MARKER_KEY = `${NS}migration`
/** Batch 1 single save. Kept untouched as a backup after migration (D5). */
export const LEGACY_SAVE_KEY = `${NS}save`
/** Tahap 0 global theme. Removed only after its value is verified in a profile (D5). */
export const LEGACY_THEME_KEY = `${NS}theme`
/** Fixed id so an interrupted migration rewrites the same records when it runs again. */
export const LEGACY_PROFILE_ID = 'legacy-v1'

/** Version 1 (Tahap 1: name + profession) is still read and upgraded in memory; it is never rewritten unasked. */
export const PROFILE_VERSION = 2 as const
export const SAVE_VERSION = 2 // version 1 is the Batch 1 save under LEGACY_SAVE_KEY
export const MANUAL_SLOTS = [1, 2, 3, 4, 5] as const
export type ManualSlot = (typeof MANUAL_SLOTS)[number]
export type SlotId = 'auto' | ManualSlot
export const SLOTS: readonly SlotId[] = ['auto', ...MANUAL_SLOTS]

export type { Profession } from './character.ts'

/** A character (D1: profile = one character). Drafts come from an unfinished Character Creator (addendum 01 §2). */
export type CharacterProfile = {
  version: typeof PROFILE_VERSION
  id: string
  status: 'draft' | 'confirmed'
  /** Creator output; identity.firstName/middleName/lastName are the only source of the name. */
  character: CharacterData
  /** Base theme. `themeChosen` = picked by the player, so gender no longer sets it (GDD §14). */
  preferences: { theme: ThemeId; themeChosen: boolean }
  createdAt: string
  updatedAt: string
}

export const profileName = (p: CharacterProfile) => displayName(p.character.identity)

/** Progress. `casework` (Tahap 4) is optional: older saves without it start the case engine fresh. */
export type SaveGame = {
  version: typeof SAVE_VERSION
  profileId: string
  slot: SlotId
  chapter: number
  casework?: Casework
  savedAt: string
}

export type SlotState =
  | { slot: SlotId; status: 'empty' }
  | { slot: SlotId; status: 'ok'; save: SaveGame }
  | { slot: SlotId; status: 'broken' }

/** `profile` is null when the record is missing or unreadable (its saves may still exist). */
export type ProfileEntry = { id: string; profile: CharacterProfile | null; slots: SlotState[]; lastPlayed: string }

export class SaveError extends Error {}

const profileKey = (id: string) => PROFILE_PREFIX + id
const saveKey = (id: string, slot: SlotId) => `${SAVE_PREFIX}${id}:${slot}`
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null
const isDate = (v: unknown): v is string => typeof v === 'string' && !Number.isNaN(Date.parse(v))
const isName = (v: unknown): v is string => typeof v === 'string' && v.trim() !== ''

function parseJson(raw: string | null): unknown {
  if (raw === null) return undefined
  try { return JSON.parse(raw) } catch { return null }
}

function parseProfile(v: unknown, id: string): CharacterProfile | null {
  if (!isObj(v) || v.id !== id || !isObj(v.preferences) || !isThemeId(v.preferences.theme) || !isDate(v.createdAt) || !isDate(v.updatedAt)) return null
  const base = { version: PROFILE_VERSION, id, createdAt: v.createdAt, updatedAt: v.updatedAt }
  if (v.version === 1) {
    // Tahap 1 profile: a confirmed, playing character with only name, profession and theme.
    if (!isName(v.name) || (v.profession !== 'jaksa' && v.profession !== 'advokat')) return null
    const character = normalizeCharacter({ profession: v.profession, identity: splitName(v.name) }, v.name)
    return { ...base, status: 'confirmed', character, preferences: { theme: v.preferences.theme, themeChosen: true } }
  }
  if (v.version !== PROFILE_VERSION || (v.status !== 'draft' && v.status !== 'confirmed') || !isObj(v.character)) return null
  const character = normalizeCharacter(v.character, '')
  if (!isName(character.identity.firstName)) return null
  return { ...base, status: v.status, character, preferences: { theme: v.preferences.theme, themeChosen: v.preferences.themeChosen === true } }
}

function parseSave(v: unknown, profileId: string, slot: SlotId): SaveGame | null {
  if (!isObj(v) || v.version !== SAVE_VERSION || v.profileId !== profileId || v.slot !== slot) return null
  if (!Number.isInteger(v.chapter) || (v.chapter as number) < 1 || !isDate(v.savedAt)) return null
  const save = { ...(v as SaveGame) }
  const casework = normalizeCasework(v.casework)
  if (casework) save.casework = casework
  else delete save.casework // unreadable casework: the game starts the case engine fresh, the save stays loadable
  return save
}

/** Writes and reads back. Throws SaveError on failure; a failed setItem leaves the previous value intact. */
function writeVerified(key: string, value: unknown) {
  const s = JSON.stringify(value)
  try {
    localStorage.setItem(key, s)
  } catch (e) {
    throw new SaveError(`Penyimpanan lokal menolak penulisan (${key}).`, { cause: e })
  }
  if (localStorage.getItem(key) !== s) throw new SaveError(`Verifikasi penulisan gagal (${key}).`)
}

export function readSlot(profileId: string, slot: SlotId): SlotState {
  const v = parseJson(localStorage.getItem(saveKey(profileId, slot)))
  if (v === undefined) return { slot, status: 'empty' }
  const save = parseSave(v, profileId, slot)
  return save ? { slot, status: 'ok', save } : { slot, status: 'broken' }
}

export const validSaves = (e: ProfileEntry) => e.slots.flatMap((s) => (s.status === 'ok' ? [s.save] : []))

/** All profiles, most recently played first. Includes unreadable profiles and orphaned saves. */
export function listProfiles(): ProfileEntry[] {
  try {
    const ids = new Set<string>()
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) ?? ''
      if (k.startsWith(PROFILE_PREFIX)) ids.add(k.slice(PROFILE_PREFIX.length))
      else if (k.startsWith(SAVE_PREFIX)) ids.add(k.slice(SAVE_PREFIX.length, k.lastIndexOf(':')))
    }
    return [...ids].map((id): ProfileEntry => {
      const profile = parseProfile(parseJson(localStorage.getItem(profileKey(id))), id)
      const slots = SLOTS.map((s) => readSlot(id, s))
      const times = slots.flatMap((s) => (s.status === 'ok' ? [s.save.savedAt] : []))
      const lastPlayed = times.sort().at(-1) ?? profile?.updatedAt ?? ''
      return { id, profile, slots, lastPlayed }
    }).sort((a, b) => b.lastPlayed.localeCompare(a.lastPlayed))
  } catch (e) {
    console.error('Tidak dapat membaca penyimpanan lokal.', e)
    return []
  }
}

type Marker = { version: 1; legacySave: 'migrated' | 'absent' | 'unreadable'; theme: 'migrated' | 'pending' | 'absent' }

function readMarker(): Marker | null {
  const v = parseJson(localStorage.getItem(MARKER_KEY))
  if (!isObj(v) || v.version !== 1) return null
  if (!['migrated', 'absent', 'unreadable'].includes(v.legacySave as string) || !['migrated', 'pending', 'absent'].includes(v.theme as string)) return null
  return v as Marker
}

function legacyTheme(): ThemeId | null {
  const t = localStorage.getItem(LEGACY_THEME_KEY)
  return isThemeId(t) ? t : null
}

function parseLegacySave(raw: string): { playerName: string; chapter: number; savedAt: string } | null {
  const v = parseJson(raw)
  if (!isObj(v) || v.version !== 1 || !isName(v.playerName) || !Number.isInteger(v.chapter) || (v.chapter as number) < 1 || !isDate(v.savedAt)) return null
  return { playerName: v.playerName, chapter: v.chapter as number, savedAt: v.savedAt }
}

/**
 * One-time move of Batch 1 / Tahap 0 data into profiles (D5, C). Safe to stop at any point and run again:
 * records are built deterministically from the legacy data, the marker is written only after every record
 * has been read back and validated, and the legacy theme key is removed only after the marker is verified.
 * The legacy save key is never removed. On failure nothing old is touched and the next start retries.
 */
export function migrateLegacyData(): 'done' | 'skipped' | 'failed' {
  try {
    const marker = readMarker()
    if (marker) {
      // Finishes a run that stopped between writing the marker and removing the old theme key.
      if (marker.theme === 'migrated') localStorage.removeItem(LEGACY_THEME_KEY)
      return 'skipped'
    }
    const theme = legacyTheme()
    const raw = localStorage.getItem(LEGACY_SAVE_KEY)
    let legacySave: Marker['legacySave'] = 'absent'
    let themeState: Marker['theme'] = theme ? 'pending' : 'absent'

    if (raw !== null) {
      const old = parseLegacySave(raw)
      if (!old) {
        legacySave = 'unreadable'
      } else {
        const id = LEGACY_PROFILE_ID
        const profile: CharacterProfile = { version: PROFILE_VERSION, id, status: 'confirmed', character: defaultCharacter(old.playerName), preferences: { theme: theme ?? DEFAULT_THEME, themeChosen: true }, createdAt: old.savedAt, updatedAt: old.savedAt }
        const save: SaveGame = { version: SAVE_VERSION, profileId: id, slot: 1, chapter: old.chapter, savedAt: old.savedAt }
        writeVerified(profileKey(id), profile)
        writeVerified(saveKey(id, 1), save)
        if (!parseProfile(parseJson(localStorage.getItem(profileKey(id))), id) || readSlot(id, 1).status !== 'ok') {
          throw new SaveError('Data hasil migrasi tidak valid.')
        }
        legacySave = 'migrated'
        if (theme) themeState = 'migrated'
      }
    }

    writeVerified(MARKER_KEY, { version: 1, legacySave, theme: themeState } satisfies Marker)
    if (themeState === 'migrated') localStorage.removeItem(LEGACY_THEME_KEY)
    return 'done'
  } catch (e) {
    console.error('Migrasi data lama gagal; data lama dibiarkan utuh dan migrasi dicoba lagi saat aplikasi dibuka.', e)
    return 'failed'
  }
}

/**
 * Creates a draft character from the Main Menu "Nama Karakter" (Permainan Baru). The Character Creator fills it in.
 * Takes over a pending Tahap 0 theme for the first profile (D5); that was the player's own choice, so it counts as chosen.
 */
export function createProfile(name: string): CharacterProfile {
  if (!isName(name)) throw new SaveError('Nama karakter kosong.')
  const marker = readMarker()
  const pending = marker?.theme === 'pending' ? legacyTheme() : null
  const now = new Date().toISOString()
  const profile: CharacterProfile = { version: PROFILE_VERSION, id: crypto.randomUUID(), status: 'draft', character: defaultCharacter(name), preferences: { theme: pending ?? DEFAULT_THEME, themeChosen: pending !== null }, createdAt: now, updatedAt: now }
  writeVerified(profileKey(profile.id), profile)
  if (marker && pending) {
    try {
      writeVerified(MARKER_KEY, { ...marker, theme: 'migrated' } satisfies Marker)
      localStorage.removeItem(LEGACY_THEME_KEY)
    } catch (e) {
      console.error('Tema lama belum dibersihkan; akan dicoba lagi.', e)
    }
  }
  return profile
}

export function updateProfile(profile: CharacterProfile, patch: Partial<Pick<CharacterProfile, 'preferences' | 'character' | 'status'>>): CharacterProfile {
  if (patch.character && !isName(patch.character.identity.firstName)) throw new SaveError('Nama depan karakter kosong.')
  const next: CharacterProfile = { ...profile, ...patch, version: PROFILE_VERSION, updatedAt: new Date().toISOString() }
  writeVerified(profileKey(next.id), next)
  return next
}

/**
 * Fills in the gender identity of a profile that has none yet (Tahap 1 profiles). The player picks it; nothing is
 * guessed, and only identity.gender changes: profession, appearance, clothing, theme and save slots stay as they are.
 */
export function completeGender(profile: CharacterProfile, gender: Gender): CharacterProfile {
  if (profile.character.identity.gender) throw new SaveError('Identitas gender sudah terisi.')
  return updateProfile(profile, { character: { ...profile.character, identity: { ...profile.character.identity, gender } } })
}

/**
 * Writes progress to a slot. Manual overwrites are confirmed by the UI before calling this.
 * Autosave never replaces an unreadable autosave record (D2): it throws instead.
 */
export function writeSave(profileId: string, slot: SlotId, progress: { chapter: number; casework?: Casework }): SaveGame {
  if (slot === 'auto' && readSlot(profileId, 'auto').status === 'broken') {
    throw new SaveError('Autosave tidak ditulis karena data autosave sebelumnya rusak.')
  }
  const save: SaveGame = { version: SAVE_VERSION, profileId, slot, chapter: progress.chapter, ...(progress.casework && { casework: progress.casework }), savedAt: new Date().toISOString() }
  writeVerified(saveKey(profileId, slot), save)
  return save
}

export function deleteSave(profileId: string, slot: SlotId) {
  localStorage.removeItem(saveKey(profileId, slot))
}

/** Deletes the profile and every save that belongs to it (D6). Saves first, so a stop halfway leaves no orphans. */
export function deleteProfile(profileId: string) {
  for (const s of SLOTS) localStorage.removeItem(saveKey(profileId, s))
  localStorage.removeItem(profileKey(profileId))
}
