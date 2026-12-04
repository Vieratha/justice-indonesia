import { useState } from 'react'
import { findCase } from '../../data/mock/cases'
import { MOCK_NOTIFICATIONS, NOTIFICATION_KIND_LABEL } from '../../data/mock/notifications'
import type { NotificationKind } from '../../types/game'
import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { Link } from '../components/Link'
import { LINK_CLASS } from '../components/linkStyle'
import { PrototypeTag } from '../components/PrototypeTag'
import { PageHeader } from '../layout/PageHeader'

// Pusat Notifikasi (Batch 2 Phase 5). Developments arrive with a source (GDD §7.3); the player still judges them.
// shortcut: read state is local and the top-bar badge keeps the mock count; move both into game state with the engine (Tahap 4–5).
export function Notifications() {
  const [read, setRead] = useState(() => new Set(MOCK_NOTIFICATIONS.filter((n) => n.read).map((n) => n.id)))
  const [kind, setKind] = useState<NotificationKind | 'semua'>('semua')
  const [unreadOnly, setUnreadOnly] = useState(false)
  const kinds = [...new Set(MOCK_NOTIFICATIONS.map((n) => n.kind))]
  const list = MOCK_NOTIFICATIONS.filter((n) => (kind === 'semua' || n.kind === kind) && (!unreadOnly || !read.has(n.id)))
  const unread = MOCK_NOTIFICATIONS.filter((n) => !read.has(n.id)).length
  const markRead = (id: string) => setRead(new Set([...read, id]))

  return (
    <>
      <PageHeader title="Pusat Notifikasi" subtitle={`${unread} belum dibaca`} breadcrumb={[{ label: 'Ruang Kerja', to: '/office' }, { label: 'Notifikasi' }]} actions={<PrototypeTag note="Status baca belum tersimpan" />} />
      <div className="mb-4 flex flex-wrap items-end gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-ink-soft">Jenis</span>
          <select value={kind} onChange={(e) => setKind(e.target.value as NotificationKind | 'semua')} className="rounded border border-line bg-paper px-2 py-1.5 text-ink">
            <option value="semua">Semua jenis</option>
            {kinds.map((k) => <option key={k} value={k}>{NOTIFICATION_KIND_LABEL[k]}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 py-1.5 text-ink">
          <input type="checkbox" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} className="accent-brass-dark" />
          Hanya yang belum dibaca
        </label>
        <Button size="sm" variant="ghost" className="ml-auto" disabled={unread === 0} onClick={() => setRead(new Set(MOCK_NOTIFICATIONS.map((n) => n.id)))}>Tandai semua dibaca</Button>
      </div>

      {list.length === 0
        ? <EmptyState icon="bell" title="Tidak ada notifikasi" message="Tidak ada notifikasi yang cocok dengan saringan ini." />
        : (
          <ul className="space-y-3">
            {list.map((n) => {
              const isNew = !read.has(n.id)
              const c = n.caseId ? findCase(n.caseId) : undefined
              return (
                <li key={n.id} className={`rounded border bg-paper p-4 text-sm ${isNew ? 'border-brass-dark border-l-4' : 'border-line'}`}>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
                    <Badge tone={n.kind === 'contradiction' ? 'warning' : 'neutral'}>{NOTIFICATION_KIND_LABEL[n.kind]}</Badge>
                    {isNew && <Badge tone="info">Baru</Badge>}
                    <span>{n.source} · {n.date}</span>
                  </div>
                  <h2 className="mt-2 font-serif text-base text-ink">{n.title}</h2>
                  <p className="mt-1 text-ink">{n.body}</p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    {c ? <Link to={`/case/${c.id}/investigasi`} className={LINK_CLASS}>{c.number} · {c.title}</Link> : <span />}
                    {isNew && <Button size="sm" variant="ghost" onClick={() => markRead(n.id)}>Tandai dibaca</Button>}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
    </>
  )
}
