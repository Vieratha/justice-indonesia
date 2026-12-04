import { chapterProgress, CHAPTER_1, COMPLETION_THRESHOLD } from '../../data/mock/chapter'
import { CATEGORY_LABEL, DIFFICULTY_LABEL, type CaseIndexEntry } from '../../data/mock/cases'
import { useLiveCases } from '../caseworkContext'
import { Badge, CaseStatusBadge } from '../components/Badge'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { Link } from '../components/Link'
import { ProgressBar } from '../components/ProgressBar'
import { Table, type Column } from '../components/Table'
import { PageHeader } from '../layout/PageHeader'
import { LINK_CLASS as linkCls } from '../components/linkStyle'

// Chapter Overview (Batch 2 Phase 2): story, cases and the two completion conditions (GDD §3.4). Mock data.
const COLUMNS: Column<CaseIndexEntry>[] = [
  { key: 'no', header: 'Nomor', render: (c) => <span className="tabular-nums">{c.number}</span>, className: 'whitespace-nowrap' },
  { key: 'title', header: 'Perkara', render: (c) => <Link to={`/case/${c.id}/berkas`} className={linkCls}>{c.title}</Link> },
  { key: 'type', header: 'Jenis', render: (c) => <Badge tone={c.isMainCase ? 'brass' : 'neutral'}>{c.isMainCase ? 'Utama' : 'Sampingan'}</Badge> },
  { key: 'cat', header: 'Kategori', render: (c) => CATEGORY_LABEL[c.category] },
  { key: 'diff', header: 'Kesulitan', render: (c) => DIFFICULTY_LABEL[c.difficulty] },
  { key: 'due', header: 'Tenggat', render: (c) => c.deadline ?? '—', className: 'whitespace-nowrap' },
  { key: 'status', header: 'Status', render: (c) => <CaseStatusBadge status={c.status} /> },
]

export function ChapterOverview() {
  const { cases, resolved, needed, mainDone, open } = chapterProgress(CHAPTER_1, useLiveCases())
  const main = cases.find((c) => c.id === CHAPTER_1.mainCaseId)!

  return (
    <>
      <PageHeader title={`Bab ${CHAPTER_1.number} — ${CHAPTER_1.title}`} breadcrumb={[{ label: 'Ruang Kerja', to: '/office' }, { label: 'Bab & Perkara' }]} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card title="Ringkasan cerita">
          <p className="font-serif leading-relaxed text-ink">{CHAPTER_1.synopsis}</p>
        </Card>
        <Card title="Syarat melanjutkan bab">
          <ol className="space-y-4 text-sm">
            <li>
              <p className="font-medium text-ink">A. Perkara utama selesai</p>
              <p className="text-ink-soft">{main.title}: {mainDone ? 'selesai' : 'belum selesai'}.</p>
            </li>
            <li>
              <p className="mb-2 font-medium text-ink">B. {COMPLETION_THRESHOLD}% perkara bab selesai</p>
              <ProgressBar value={resolved} max={cases.length} label={`${resolved} dari ${cases.length} perkara`} threshold={COMPLETION_THRESHOLD} />
              <p className="mt-2 text-ink-soft">Dibutuhkan {needed} perkara selesai. Keputusan sah untuk tidak melanjutkan perkara juga dihitung sebagai penyelesaian.</p>
            </li>
          </ol>
          <div className="mt-4 border-t border-line pt-4">
            {open
              ? <Link to="/chapter-end" className={linkCls}>Buka penutup bab</Link>
              : <Button disabled className="w-full">Penutup bab belum terbuka</Button>}
          </div>
        </Card>
      </div>
      <div className="mt-6">
        <Table caption={`Perkara Bab ${CHAPTER_1.number}`} columns={COLUMNS} rows={cases} rowKey={(c) => c.id} />
      </div>
    </>
  )
}
