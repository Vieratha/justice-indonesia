import { useState } from 'react'
import { isResolved } from '../../data/mock/chapter'
import { CATEGORY_LABEL, type CaseIndexEntry } from '../../data/mock/cases'
import { useLiveCases } from '../caseworkContext'
import { OFFICE_ARCHIVE, OUTCOME_LABEL, type ArchivedCase } from '../../data/mock/proceedings'
import { Badge, CaseStatusBadge } from '../components/Badge'
import { Card } from '../components/Card'
import { EmptyState } from '../components/EmptyState'
import { Link } from '../components/Link'
import { LINK_CLASS } from '../components/linkStyle'
import { Table, type Column } from '../components/Table'
import { PageHeader } from '../layout/PageHeader'

// Arsip Perkara (Batch 2 Phase 4): the player's cases, their finished history, and the office's earlier cases.
type Filter = 'semua' | 'aktif' | 'selesai'
const FILTERS: { id: Filter; label: string }[] = [{ id: 'semua', label: 'Semua' }, { id: 'aktif', label: 'Aktif' }, { id: 'selesai', label: 'Selesai' }]

const MINE: Column<CaseIndexEntry>[] = [
  { key: 'no', header: 'Nomor', render: (c) => <span className="tabular-nums">{c.number}</span>, className: 'whitespace-nowrap' },
  { key: 'title', header: 'Perkara', render: (c) => <Link to={`/case/${c.id}/berkas`} className={LINK_CLASS}>{c.title}</Link> },
  { key: 'cat', header: 'Kategori', render: (c) => CATEGORY_LABEL[c.category] },
  { key: 'type', header: 'Jenis', render: (c) => (c.isMainCase ? 'Utama' : 'Sampingan') },
  { key: 'status', header: 'Status', render: (c) => <CaseStatusBadge status={c.status} /> },
]

const OFFICE: Column<ArchivedCase>[] = [
  { key: 'no', header: 'Nomor', render: (a) => <span className="tabular-nums">{a.number}</span>, className: 'whitespace-nowrap' },
  { key: 'title', header: 'Perkara', render: (a) => <><span className="block text-ink">{a.title}</span><span className="block text-xs text-ink-soft">{a.note}</span></> },
  { key: 'cat', header: 'Kategori', render: (a) => CATEGORY_LABEL[a.category] },
  { key: 'out', header: 'Hasil', render: (a) => <Badge tone={a.outcome === 'terbukti' ? 'success' : 'neutral'}>{OUTCOME_LABEL[a.outcome]}</Badge> },
  { key: 'by', header: 'Ditangani', render: (a) => a.handledBy },
  { key: 'date', header: 'Selesai', render: (a) => a.closedDate, className: 'whitespace-nowrap' },
]

export function Archive() {
  const CASE_INDEX = useLiveCases()
  const [filter, setFilter] = useState<Filter>('semua')
  const rows = CASE_INDEX.filter((c) => filter === 'semua' || (filter === 'selesai') === isResolved(c.status))
  const finished = CASE_INDEX.filter((c) => isResolved(c.status))

  return (
    <>
      <PageHeader title="Arsip Perkara" breadcrumb={[{ label: 'Ruang Kerja', to: '/office' }, { label: 'Arsip Perkara' }]} />
      <div className="space-y-6">
        <section aria-labelledby="mine">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 id="mine" className="font-serif text-lg text-ink">Perkara Anda</h2>
            <div role="group" aria-label="Saring perkara" className="flex gap-1">
              {FILTERS.map((f) => (
                <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}
                  className={`rounded border px-3 py-1 text-sm ${filter === f.id ? 'border-brass-dark bg-beige-dark text-ink' : 'border-line bg-paper text-ink-soft hover:bg-beige/60'}`}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <Table caption="Perkara Anda" columns={MINE} rows={rows} rowKey={(c) => c.id} empty={{ title: 'Tidak ada perkara', message: 'Tidak ada perkara yang cocok dengan saringan ini.' }} />
        </section>

        <Card title="Riwayat perkara selesai">
          {finished.length === 0
            ? <EmptyState icon="archive" title="Belum ada perkara selesai" message="Perkara yang selesai, termasuk yang sah dihentikan, tercatat di sini bersama hasil dan evaluasinya. Perkara sampingan yang ditinggalkan juga tetap tercatat." />
            : <ul className="divide-y divide-line text-sm">{finished.map((c) => <li key={c.id} className="py-2"><Link to={`/case/${c.id}/putusan`} className={LINK_CLASS}>{c.title}</Link></li>)}</ul>}
        </Card>

        <section aria-labelledby="office">
          <h2 id="office" className="mb-1 font-serif text-lg text-ink">Arsip kantor</h2>
          <p className="mb-3 text-sm text-ink-soft">Perkara terdahulu Kejaksaan Negeri Adikara yang ditangani jaksa lain. Seluruhnya fiktif. Tidak semua perkara berakhir dengan dakwaan terbukti.</p>
          <Table caption="Arsip kantor" columns={OFFICE} rows={OFFICE_ARCHIVE} rowKey={(a) => a.id} />
        </section>
      </div>
    </>
  )
}
