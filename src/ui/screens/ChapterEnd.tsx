import { chapterProgress, CHAPTER_1, COMPLETION_THRESHOLD } from '../../data/mock/chapter'
import { CONSEQUENCE_KINDS, OUTCOME_LABEL } from '../../data/mock/proceedings'
import { progressOf } from '../../state/casework'
import { Badge, CaseStatusBadge } from '../components/Badge'
import { Card } from '../components/Card'
import { EmptyState } from '../components/EmptyState'
import { Link } from '../components/Link'
import { LINK_CLASS } from '../components/linkStyle'
import { ProgressBar } from '../components/ProgressBar'
import { PrototypeTag } from '../components/PrototypeTag'
import { PageHeader } from '../layout/PageHeader'
import { useCasework, useLiveCases } from '../caseworkContext'

// Penutup Bab (Batch 2 Phase 5). Locked until GDD §3.4 is met; the story ending and the move to Bab 2 are Tahap 5.
export function ChapterEnd() {
  const { work } = useCasework()
  const outcome = (id: string) => progressOf(work, id).outcome
  const { cases, resolved, needed, mainDone, open } = chapterProgress(CHAPTER_1, useLiveCases())

  return (
    <>
      <PageHeader title={`Penutup Bab ${CHAPTER_1.number} — ${CHAPTER_1.title}`} breadcrumb={[{ label: 'Ruang Kerja', to: '/office' }, { label: 'Bab & Perkara', to: '/chapter' }, { label: 'Penutup bab' }]} />
      {!open && (
        <EmptyState icon="chapter" title="Penutup bab belum terbuka"
          message={`Selesaikan perkara utama, atau selesaikan ${needed} dari ${cases.length} perkara (aturan ${COMPLETION_THRESHOLD}%). Penyelesaian tidak harus berarti menang; keputusan sah untuk tidak melanjutkan perkara juga dihitung.`}
          action={<Link to="/chapter" className={LINK_CLASS}>Kembali ke ringkasan bab</Link>} />
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card title="Rekap perkara bab" actions={<PrototypeTag note="Pratinjau tata letak" />}>
          <ul className="divide-y divide-line text-sm">
            {cases.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="min-w-0">
                  <span className="block text-ink">{c.title}</span>
                  <span className="block text-xs text-ink-soft">{c.isMainCase ? 'Perkara utama' : 'Perkara sampingan'} · hasil: {outcome(c.id) ? OUTCOME_LABEL[outcome(c.id)!] : 'belum ada'}</span>
                </span>
                <CaseStatusBadge status={c.status} />
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-ink-soft">Perkara sampingan yang ditinggalkan tetap tercatat di arsip dan dapat membawa konsekuensi.</p>
        </Card>

        <div className="space-y-6">
          <Card title="Syarat bab">
            <p className="text-sm text-ink">A. Perkara utama: {mainDone ? 'selesai' : 'belum selesai'}</p>
            <div className="mt-3"><ProgressBar value={resolved} max={cases.length} label={`B. ${resolved} dari ${cases.length} perkara`} threshold={COMPLETION_THRESHOLD} /></div>
          </Card>
          <Card title="Konsekuensi yang dirangkum">
            <ul className="flex flex-wrap gap-2">{CONSEQUENCE_KINDS.map((k) => <li key={k}><Badge>{k}</Badge></li>)}</ul>
            <p className="mt-3 text-xs text-ink-soft">Rangkuman perubahan dan lanjutan ke Bab 2 dibangun bersama cerita Bab 1 pada Tahap 5.</p>
          </Card>
        </div>
      </div>
    </>
  )
}
