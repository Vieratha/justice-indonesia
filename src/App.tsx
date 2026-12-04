import { useEffect, useState } from 'react'
import { MOCK_PLAYER } from './data/mock/player'
import { saveGame, type GameState } from './state/save'
import { ToastProvider } from './ui/components/Toast'
import { useToast } from './ui/components/toastContext'
import { AppShell } from './ui/layout/AppShell'
import { navigate, useRoute, type Route } from './ui/router'
import { CaseWorkspace } from './ui/screens/CaseWorkspace'
import { ComponentCatalog } from './ui/screens/ComponentCatalog'
import { MainMenu } from './ui/screens/MainMenu'
import { NotFound, Placeholder } from './ui/screens/Placeholder'

function Screen({ route }: { route: Route }) {
  switch (route.name) {
    case 'case': return <CaseWorkspace id={route.id} tab={route.tab} />
    case 'dev-components': return <ComponentCatalog />
    case 'not-found': return <NotFound path={route.path} />
    case 'menu': return null
    default: return <Placeholder screen={route.name} />
  }
}

function Game() {
  const route = useRoute()
  const toast = useToast()
  const [game, setGame] = useState<GameState | null>(null)

  // No loaded game: every in-game route falls back to the main menu.
  useEffect(() => {
    if (!game && route.name !== 'menu') navigate('/', { replace: true })
  }, [game, route.name])

  if (!game || route.name === 'menu') {
    return <MainMenu onStart={(g) => { setGame(g); navigate('/office') }} />
  }

  const onSave = () => {
    setGame(saveGame(game))
    toast({ title: 'Permainan tersimpan', message: `Disimpan ${new Date().toLocaleString('id-ID')}`, tone: 'success' })
  }

  return (
    <AppShell route={route} playerName={game.playerName} rank={MOCK_PLAYER.rank} resources={MOCK_PLAYER.resources} onSave={onSave}>
      <Screen route={route} />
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
