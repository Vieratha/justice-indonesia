import type { IconName } from '../components/Icon'
import type { Route } from '../router'

export type NavItem = { path: string; label: string; icon: IconName; match: Route['name'] }

export const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: 'Kantor',
    items: [
      { path: '/office', label: 'Ruang Kerja', icon: 'office', match: 'office' },
      { path: '/chapter', label: 'Bab & Perkara', icon: 'chapter', match: 'chapter' },
    ],
  },
  {
    title: 'Arsip & Karier',
    items: [
      { path: '/archive', label: 'Arsip Perkara', icon: 'archive', match: 'archive' },
      { path: '/career', label: 'Profil Karier', icon: 'career', match: 'career' },
    ],
  },
  {
    title: 'Sistem',
    items: [
      { path: '/notifications', label: 'Notifikasi', icon: 'bell', match: 'notifications' },
      { path: '/saves', label: 'Simpan & Muat', icon: 'save', match: 'saves' },
      { path: '/settings', label: 'Pengaturan', icon: 'settings', match: 'settings' },
    ],
  },
]
