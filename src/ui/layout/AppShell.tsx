import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Resources } from '../../types/game'
import { Icon } from '../components/Icon'
import type { Route } from '../router'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

// ≥1280 full sidebar · 768–1279 icon rail · <768 drawer (native <dialog>: Esc closes, focus stays inside).
export function AppShell({ route, title, portrait, office, rank, chapter, resources, onSave, children }: { route: Route; title: string; portrait?: ReactNode; office: string; rank: string; chapter: number; resources: Resources; onSave: () => void; children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const drawer = useRef<HTMLDialogElement>(null)
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    const d = drawer.current
    if (drawerOpen && d && !d.open) d.showModal()
    if (!drawerOpen && d?.open) d.close()
  }, [drawerOpen])

  // Move focus to the new screen's content after navigation, for keyboard and screen-reader users.
  // Switching case tabs keeps focus on the tablist, so the tab is left out of the key.
  const routeKey = route.name === 'case' ? `case:${route.id}` : route.name
  useEffect(() => { main.current?.focus({ preventScroll: true }); window.scrollTo(0, 0) }, [routeKey])

  return (
    <div className="ingame min-h-screen bg-beige md:grid md:grid-cols-[4.5rem_1fr] xl:grid-cols-[16rem_1fr]">
      <a href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus() }} className="sr-only z-50 rounded bg-brass-deep px-3 py-2 text-on-accent focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Lewati ke konten
      </a>

      <aside className="sticky top-0 hidden h-screen border-r border-line bg-sidebar md:block">
        <div className="h-full xl:hidden"><Sidebar route={route} office={office} rail /></div>
        <div className="hidden h-full xl:block"><Sidebar route={route} office={office} /></div>
      </aside>

      <dialog
        ref={drawer}
        aria-label="Menu navigasi"
        onClose={() => setDrawerOpen(false)}
        onClick={(e) => { if (e.target === drawer.current) setDrawerOpen(false) }}
        className="m-0 h-full max-h-none w-72 max-w-[85vw] bg-sidebar p-0 text-ink shadow-lift"
      >
        <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Tutup menu navigasi" className="absolute top-3 right-3 rounded p-1 text-sidebar-text-soft hover:text-ink">
          <Icon name="close" />
        </button>
        <Sidebar route={route} office={office} onNavigate={() => setDrawerOpen(false)} />
      </dialog>

      <div className="min-w-0">
        <TopBar title={title} portrait={portrait} rank={rank} chapter={chapter} resources={resources} onOpenMenu={() => setDrawerOpen(true)} onSave={onSave} />
        <main id="main" ref={main} tabIndex={-1} className="mx-auto max-w-7xl px-4 py-6 outline-none sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  )
}
