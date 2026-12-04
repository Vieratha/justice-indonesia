import { CASE_INDEX } from '../../data/mock/cases'
import { Card } from '../components/Card'
import { EmptyState } from '../components/EmptyState'
import { Link } from '../components/Link'
import { PrototypeTag } from '../components/PrototypeTag'
import { PageHeader } from '../layout/PageHeader'
import { CASE_TABS } from '../router'

// Phase 1 stand-ins so every route is reachable. Each is replaced by its real screen in Phases 2–5.
const PLACEHOLDERS = {
  office: { title: 'Ruang Kerja', phase: 2 },
  chapter: { title: 'Bab & Perkara', phase: 2 },
  career: { title: 'Profil Karier', phase: 2 },
  archive: { title: 'Arsip Perkara', phase: 4 },
  notifications: { title: 'Pusat Notifikasi', phase: 5 },
  settings: { title: 'Pengaturan', phase: 5 },
  saves: { title: 'Simpan & Muat', phase: 5 },
  'chapter-end': { title: 'Penutup Bab', phase: 5 },
} as const

function RouteDirectory() {
  const links: [string, string][] = [
    ...Object.entries(PLACEHOLDERS).map(([k, v]): [string, string] => [`/${k}`, v.title]),
    ...CASE_INDEX.flatMap((c) => CASE_TABS.slice(0, 1).map((t): [string, string] => [`/case/${c.id}/${t.id}`, `${c.title} — ${t.label}`])),
  ]
  return (
    <Card title="Direktori layar (Fase 1)">
      <ul className="grid gap-1 text-sm sm:grid-cols-2">
        {links.map(([to, label]) => (
          <li key={to}><Link to={to} className="font-medium text-brass-dark underline decoration-brass/50 underline-offset-2 hover:decoration-brass-dark">{label}</Link></li>
        ))}
        {import.meta.env.DEV && <li><Link to="/dev/components" className="font-medium text-brass-dark underline decoration-brass/50 underline-offset-2 hover:decoration-brass-dark">Katalog Komponen (dev)</Link></li>}
      </ul>
    </Card>
  )
}

export function Placeholder({ screen }: { screen: keyof typeof PLACEHOLDERS }) {
  const p = PLACEHOLDERS[screen]
  return (
    <>
      <PageHeader title={p.title} breadcrumb={screen === 'office' ? [] : [{ label: 'Ruang Kerja', to: '/office' }, { label: p.title }]} actions={<PrototypeTag />} />
      <div className="space-y-6">
        <EmptyState icon="document" title="Layar ini sedang disiapkan" message={`Tampilan ${p.title} dibangun pada Fase ${p.phase} Batch 2. Navigasi ke layar ini sudah berfungsi.`} />
        <RouteDirectory />
      </div>
    </>
  )
}

export function NotFound({ path }: { path: string }) {
  return (
    <EmptyState
      icon="info"
      title="Halaman tidak ditemukan"
      message={`Alamat "${path}" tidak dikenal. Mungkin berkasnya dipindahkan ke arsip lain.`}
      action={<Link to="/office" className="font-medium text-brass-dark underline decoration-brass/50 underline-offset-2 hover:decoration-brass-dark">Kembali ke Ruang Kerja</Link>}
    />
  )
}
