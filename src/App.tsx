import { useEffect, useRef, useState } from 'react'
import { MOCK_PLAYER } from './data/mock/player'
import { initialCasework, type Casework, type Outcome } from './state/casework'
import { OUTFITS, professionLabel, type Gender } from './state/character'
import { completeGender, createProfile, listProfiles, migrateLegacyData, profileName, updateProfile, validSaves, writeSave, type CharacterProfile, type SaveGame } from './state/save'
import { Avatar } from './ui/avatar/Avatar'
import { ToastProvider } from './ui/components/Toast'
import { useToast } from './ui/components/toastContext'
import { CaseworkContext } from './ui/caseworkContext'
import { AppShell } from './ui/layout/AppShell'
import { navigate, useRoute, type Route } from './ui/router'
import { CareerProfile } from './ui/screens/CareerProfile'
import { CaseWorkspace } from './ui/screens/CaseWorkspace'
import { ChapterOverview } from './ui/screens/ChapterOverview'
import { Office } from './ui/screens/Office'
import { CharacterCreator, type CreatorResult } from './ui/screens/CharacterCreator'
import { ComponentCatalog } from './ui/screens/ComponentCatalog'
import { MainMenu } from './ui/screens/MainMenu'
import { Archive } from './ui/screens/Archive'
import { ChapterEnd } from './ui/screens/ChapterEnd'
import { Notifications } from './ui/screens/Notifications'
import { NotFound } from './ui/screens/NotFound'
import { ContinueScreen, SaveScreen } from './ui/screens/SaveSlots'
import { Settings } from './ui/screens/Settings'
import { applyTheme, DEFAULT_THEME, type ThemeId } from './ui/theme'

// Runs before the first render so the Main Menu already sees migrated profiles. Idempotent (state/save.ts).
const migration = migrateLegacyData()

type Session = { profile: CharacterProfile; chapter: number; casework: Casework }

const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e))

function Screen({ route, session, rank, office, onThemeChange, onCompleteGender }: { route: Route; session: Session; rank: string; office: string; onThemeChange: (t: ThemeId) => void; onCompleteGender: (g: Gender) => void }) {
  switch (route.name) {
    case 'office': return <Office profile={session.profile} />
    case 'chapter': return <ChapterOverview />
    case 'career': return <CareerProfile profile={session.profile} rank={rank} office={office} onCompleteGender={onCompleteGender} />
    case 'case': return <CaseWorkspace id={route.id} tab={route.tab} profession={session.profile.character.profession} />
    case 'archive': return <Archive />
    case 'dev-components': return <ComponentCatalog />
    case 'not-found': return <NotFound path={route.path} />
    case 'settings': return <Settings theme={session.profile.preferences.theme} onThemeChange={onThemeChange} />
    case 'saves': return <SaveScreen profile={session.profile} chapter={session.chapter} casework={session.casework} />
    case 'notifications': return <Notifications />
    case 'chapter-end': return <ChapterEnd />
    case 'menu': return null
  }
}

function Game() {
  const route = useRoute()
  const toast = useToast()
  const [session, setSession] = useState<Session | null>(null)
  /** Pre-game Lanjutkan picker; local state, not a route. */
  const [picker, setPicker] = useState<{ profileId: string | null } | null>(null)
  /** Draft character open in the Character Creator (Tahap 2); local state, not a route. */
  const [creating, setCreating] = useState<CharacterProfile | null>(null)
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
      writeSave(session.profile.id, 'auto', { chapter: session.chapter, casework: session.casework })
    } catch (e) {
      toast({ title: 'Autosave gagal', message: `${errorText(e)} Autosave sebelumnya tidak berubah.`, tone: 'danger' })
    }
    setSession(null)
  }, [route.name, session, toast])

  // The base theme belongs to the profile (GDD §14). Only `.ingame` reads it.
  useEffect(() => applyTheme((session?.profile ?? creating)?.preferences.theme ?? DEFAULT_THEME), [session, creating])

  const play = (profile: CharacterProfile, save: SaveGame) => {
    setPicker(null)
    // Saves from before Tahap 4 have no casework: the case engine starts fresh for them.
    setSession({ profile, chapter: save.chapter, casework: save.casework ?? initialCasework() })
    navigate('/office')
  }

  // Permainan Baru: a draft character from the Main Menu name, then the Character Creator (addendum 01 §2).
  const startNew = (name: string) => {
    try {
      setCreating(createProfile(name))
    } catch (e) {
      toast({ title: 'Profil tidak dapat dibuat', message: errorText(e), tone: 'danger' })
    }
  }

  const persistDraft = (draft: CharacterProfile, r: CreatorResult) => {
    try {
      setCreating(updateProfile(draft, r))
      return true
    } catch (e) {
      toast({ title: 'Draf karakter tidak tersimpan', message: errorText(e), tone: 'danger' })
      return false
    }
  }

  // Explicit confirmation starts the game; the initial progress goes to the autosave (Tahap 1).
  const confirmCharacter = (draft: CharacterProfile, r: CreatorResult) => {
    let profile: CharacterProfile
    try {
      profile = updateProfile(draft, { ...r, status: 'confirmed' })
    } catch (e) {
      toast({ title: 'Karakter tidak tersimpan', message: errorText(e), tone: 'danger' })
      return
    }
    const casework = initialCasework()
    try {
      writeSave(profile.id, 'auto', { chapter: 1, casework })
    } catch (e) {
      toast({ title: 'Autosave awal gagal', message: errorText(e), tone: 'warning' })
    }
    setCreating(null)
    setSession({ profile, chapter: 1, casework })
    navigate('/office')
  }

  // Addendum 01 §3: one profile with exactly one valid save continues directly; otherwise choose.
  // A single unfinished draft resumes the Character Creator (addendum 01 §2).
  const continueGame = () => {
    const entries = listProfiles()
    const only = entries.length === 1 ? entries[0] : null
    const saves = only ? validSaves(only) : []
    if (only?.profile?.status === 'draft') setCreating(only.profile)
    else if (only?.profile && saves.length === 1) play(only.profile, saves[0])
    else setPicker({ profileId: only?.id ?? null })
  }

  if (!session || route.name === 'menu') {
    if (creating) return <CharacterCreator key={creating.id} profile={creating} onPersist={(r) => persistDraft(creating, r)} onExit={() => setCreating(null)} onConfirm={(r) => confirmCharacter(creating, r)} />
    if (picker) return <ContinueScreen initialProfileId={picker.profileId} onLoad={play} onEditDraft={(p) => { setPicker(null); setCreating(p) }} onBack={() => setPicker(null)} />
    return <MainMenu onNewGame={startNew} onContinue={continueGame} />
  }

  const character = session.profile.character
  const advokat = character.profession === 'advokat'
  const office = advokat ? 'Kantor Advokat · Kota Adikara' : MOCK_PLAYER.office
  const rank = advokat ? 'Advokat Junior' : MOCK_PLAYER.rank
  const changeTheme = (theme: ThemeId) => {
    try {
      setSession({ ...session, profile: updateProfile(session.profile, { preferences: { theme, themeChosen: true } }) })
    } catch (e) {
      toast({ title: 'Tema tidak tersimpan', message: errorText(e), tone: 'danger' })
    }
  }

  const setGender = (gender: Gender) => {
    try {
      setSession({ ...session, profile: completeGender(session.profile, gender) })
      toast({ title: 'Identitas gender tersimpan', tone: 'success' })
    } catch (e) {
      toast({ title: 'Identitas gender tidak tersimpan', message: errorText(e), tone: 'danger' })
    }
  }

  // One engine action (Tahap 4). Errors leave the state unchanged. A new day is a checkpoint, so it autosaves.
  const act = (fn: (s: Casework) => Outcome) => {
    const out = fn(session.casework)
    if (!out.ok) {
      toast({ title: 'Tindakan tidak dapat dilakukan', message: out.error, tone: 'warning' })
      return false
    }
    setSession({ ...session, casework: out.state })
    if (out.message) toast({ title: out.message, tone: 'info' })
    if (out.state.day !== session.casework.day) {
      try {
        writeSave(session.profile.id, 'auto', { chapter: session.chapter, casework: out.state })
      } catch (e) {
        toast({ title: 'Autosave gagal', message: `${errorText(e)} Autosave sebelumnya tidak berubah.`, tone: 'danger' })
      }
    }
    return true
  }
  const { energy, energyMax, budget, day, dayMax } = session.casework

  return (
    <CaseworkContext value={{ work: session.casework, act }}>
    <AppShell
      route={route}
      title={`${professionLabel(character.profession)} ${profileName(session.profile)}`}
      portrait={<Avatar base={character.identity.gender} appearance={character.appearance} outfit={OUTFITS.find((o) => o.id === character.clothing.kantor)!} view="portrait" label={`Potret ${profileName(session.profile)}`} className="h-full w-full" />}
      office={office}
      rank={rank}
      chapter={session.chapter} resources={{ energy, energyMax, budget, day, dayMax }} onSave={() => navigate('/saves')}>
      <Screen route={route} session={session} rank={rank} office={office} onThemeChange={changeTheme} onCompleteGender={setGender} />
    </AppShell>
    </CaseworkContext>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <Game />
    </ToastProvider>
  )
}
