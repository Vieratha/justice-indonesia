import { useEffect, useRef, useState } from 'react'
import { MOCK_PLAYER } from './data/mock/player'
import { createProfile, listProfiles, migrateLegacyData, updateProfile, validSaves, writeSave, type CharacterProfile, type SaveGame } from './state/save'
import { ToastProvider } from './ui/components/Toast'
import { useToast } from './ui/components/toastContext'
import { AppShell } from './ui/layout/AppShell'
import { navigate, useRoute, type Route } from './ui/router'
import { CaseWorkspace } from './ui/screens/CaseWorkspace'
import { ComponentCatalog } from './ui/screens/ComponentCatalog'
import { MainMenu } from './ui/screens/MainMenu'
import { NotFound, Placeholder } from './ui/screens/Placeholder'
import { ContinueScreen, SaveScreen } from './ui/screens/SaveSlots'
import { Settings } from './ui/screens/Settings'
import { applyTheme, DEFAULT_THEME, type ThemeId } from './ui/theme'

// Runs before the first render so the Main Menu already sees migrated profiles. Idempotent (state/save.ts).
const migration = migrateLegacyData()

type Session = { profile: CharacterProfile; chapter: number }

const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e))

function Screen({ route, session, onThemeChange }: { route: Route; session: Session; onThemeChange: (t: ThemeId) => void }) {
  switch (route.name) {
    case 'case': return <CaseWorkspace id={route.id} tab={route.tab} />
    case 'dev-components': return <ComponentCatalog />
    case 'not-found': return <NotFound path={route.path} />
    case 'settings': return <Settings theme={session.profile.preferences.theme} onThemeChange={onThemeChange} />
    case 'saves': return <SaveScreen profile={session.profile} chapter={session.chapter} />
    case 'menu': return null
    default: return <Placeholder screen={route.name} />
  }
}

function Game() {
  const route = useRoute()
  const toast = useToast()
  const [session, setSession] = useState<Session | null>(null)
  /** Pre-game Lanjutkan picker; local state, not a route. */
  const [picker, setPicker] = useState<{ profileId: string | null } | null>(null)
  const prevRoute = useRef(route.name)

  useEffect(() => {
    if (migration === 'failed') toast({ title: 'Migrasi simpanan lama tertunda', message: 'Data lama tetap utuh dan akan dicoba lagi saat aplikasi dibuka.', tone: 'warning' })
  }, [toast])

  // No loaded game: every in-game route falls back to the main menu.
  useEffect(() => {
    if (!session && route.name !== 'menu') navigate('/', { replace: true })
  }, [session, route.name])

  // Autosave when leaving the game for the Main Menu (D2: autosave only, never a manual slot).
  useEffect(() => {
    const leftGame = prevRoute.current !== 'menu' && route.name === 'menu'
    prevRoute.current = route.name
    if (!leftGame || !session) return
    try {
      writeSave(session.profile.id, 'auto', { chapter: session.chapter })
    } catch (e) {
      toast({ title: 'Autosave gagal', message: `${errorText(e)} Autosave sebelumnya tidak berubah.`, tone: 'danger' })
    }
    setSession(null)
  }, [route.name, session, toast])

  // The base theme belongs to the profile (GDD §14). Only `.ingame` reads it.
  useEffect(() => applyTheme(session?.profile.preferences.theme ?? DEFAULT_THEME), [session])

  const play = (profile: CharacterProfile, save: SaveGame) => {
    setPicker(null)
    setSession({ profile, chapter: save.chapter })
    navigate('/office')
  }

  const startNew = (name: string) => {
    let profile: CharacterProfile
    try {
      profile = createProfile(name)
    } catch (e) {
      toast({ title: 'Profil tidak dapat dibuat', message: errorText(e), tone: 'danger' })
      return
    }
    try {
      writeSave(profile.id, 'auto', { chapter: 1 })
    } catch (e) {
      toast({ title: 'Autosave awal gagal', message: errorText(e), tone: 'warning' })
    }
    setSession({ profile, chapter: 1 })
    navigate('/office')
  }

  // Addendum 01 §3: one profile with exactly one valid save continues directly; otherwise choose.
  const continueGame = () => {
    const entries = listProfiles()
    const only = entries.length === 1 ? entries[0] : null
    const saves = only ? validSaves(only) : []
    if (only?.profile && saves.length === 1) play(only.profile, saves[0])
    else setPicker({ profileId: only?.id ?? null })
  }

  if (!session || route.name === 'menu') {
    if (picker) return <ContinueScreen initialProfileId={picker.profileId} onLoad={play} onBack={() => setPicker(null)} />
    return <MainMenu onNewGame={startNew} onContinue={continueGame} />
  }

  const changeTheme = (theme: ThemeId) => {
    try {
      setSession({ ...session, profile: updateProfile(session.profile, { preferences: { theme } }) })
    } catch (e) {
      toast({ title: 'Tema tidak tersimpan', message: errorText(e), tone: 'danger' })
    }
  }

  return (
    <AppShell route={route} playerName={session.profile.name} rank={MOCK_PLAYER.rank} chapter={session.chapter} resources={MOCK_PLAYER.resources} onSave={() => navigate('/saves')}>
      <Screen route={route} session={session} onThemeChange={changeTheme} />
    </AppShell>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <Game />
    </ToastProvider>
  )
}
