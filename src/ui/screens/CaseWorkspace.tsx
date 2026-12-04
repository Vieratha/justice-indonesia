import { findCase } from '../../data/mock/cases'
import { CaseStatusBadge } from '../components/Badge'
import { EmptyState } from '../components/EmptyState'
import { Link } from '../components/Link'
import { PrototypeTag } from '../components/PrototypeTag'
import { Tabs } from '../components/Tabs'
import { PageHeader } from '../layout/PageHeader'
import { CASE_TABS, navigate, type CaseTab } from '../router'

const TAB_PHASE: Record<CaseTab, number> = { berkas: 3, bukti: 3, saksi: 3, investigasi: 3, dakwaan: 4, sidang: 4, putusan: 4 }

// Case-level frame: header + horizontal tabs. Each tab panel becomes a real screen in Phases 3–4.
export function CaseWorkspace({ id, tab }: { id: string; tab: CaseTab }) {
  const c = findCase(id)
  if (!c) {
    return <EmptyState icon="folder" title="Berkas perkara tidak ditemukan" message={`Tidak ada perkara dengan kode "${id}" di Kejaksaan Negeri Adikara.`} action={<Link to="/archive" className="font-medium text-brass-dark underline decoration-brass/50 underline-offset-2 hover:decoration-brass-dark">Buka Arsip Perkara</Link>} />
  }
  const label = CASE_TABS.find((t) => t.id === tab)!.label

  return (
    <>
      <PageHeader
        title={c.title}
        subtitle={<span className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="tabular-nums">{c.number}</span><span>{c.isMainCase ? 'Perkara utama' : 'Perkara sampingan'}</span><CaseStatusBadge status={c.status} /></span>}
        breadcrumb={[{ label: 'Ruang Kerja', to: '/office' }, { label: 'Perkara', to: '/archive' }, { label: c.number }]}
      />
      <Tabs tabs={CASE_TABS} active={tab} onChange={(t) => navigate(`/case/${encodeURIComponent(id)}/${t}`)} label="Bagian perkara" idPrefix="case-tab" />
      <div id="case-tab-panel" role="tabpanel" aria-labelledby={`case-tab-${tab}`} className="pt-6">
        <EmptyState
          icon="document"
          title={label}
          message={`Tampilan ${label} untuk perkara ini dibangun pada Fase ${TAB_PHASE[tab]} Batch 2.`}
          action={<PrototypeTag />}
        />
      </div>
    </>
  )
}
