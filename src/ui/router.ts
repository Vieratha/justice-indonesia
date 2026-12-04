import { useSyncExternalStore } from 'react'

// Hash routing with no dependency: browser back/forward and deep links work via `hashchange`.

export const CASE_TABS = [
  { id: 'berkas', label: 'Berkas Perkara' },
  { id: 'bukti', label: 'Papan Bukti' },
  { id: 'saksi', label: 'Pemeriksaan Saksi' },
  { id: 'investigasi', label: 'Pusat Investigasi' },
  { id: 'dakwaan', label: 'Penyusunan Dakwaan' },
  { id: 'sidang', label: 'Persidangan' },
  { id: 'putusan', label: 'Putusan & Evaluasi' },
] as const

export type CaseTab = (typeof CASE_TABS)[number]['id']

export type Route =
  | { name: 'menu' }
  | { name: 'office' }
  | { name: 'chapter' }
  | { name: 'career' }
  | { name: 'case'; id: string; tab: CaseTab }
  | { name: 'archive' }
  | { name: 'notifications' }
  | { name: 'settings' }
  | { name: 'saves' }
  | { name: 'chapter-end' }
  | { name: 'dev-components' }
  | { name: 'not-found'; path: string }

const SIMPLE = ['office', 'chapter', 'career', 'archive', 'notifications', 'settings', 'saves', 'chapter-end'] as const

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#/, '') || '/'
  const parts = path.split('/').filter(Boolean)
  if (parts.length === 0) return { name: 'menu' }
  const [head, a, b] = parts
  if (parts.length === 1 && (SIMPLE as readonly string[]).includes(head)) {
    return { name: head as (typeof SIMPLE)[number] }
  }
  if (head === 'case' && a) {
    const tab = CASE_TABS.find((t) => t.id === b)?.id
    if (!b || tab) return { name: 'case', id: decodeURIComponent(a), tab: tab ?? 'berkas' }
  }
  if (head === 'dev' && a === 'components' && import.meta.env.DEV) return { name: 'dev-components' }
  return { name: 'not-found', path }
}

export function routeToPath(r: Route): string {
  switch (r.name) {
    case 'menu': return '/'
    case 'case': return `/case/${encodeURIComponent(r.id)}/${r.tab}`
    case 'dev-components': return '/dev/components'
    case 'not-found': return r.path
    default: return `/${r.name}`
  }
}

export function navigate(path: string, { replace = false } = {}) {
  const hash = '#' + path
  if (replace) location.replace(hash)
  else location.hash = hash
}

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

export function useRoute(): Route {
  return parseHash(useSyncExternalStore(subscribe, () => location.hash))
}
