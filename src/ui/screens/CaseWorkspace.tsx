import { findCase } from '../../data/mock/cases'
import { progressOf } from '../../state/casework'
import { useCasework } from '../caseworkContext'
import { CaseStatusBadge } from '../components/Badge'
import { EmptyState } from '../components/EmptyState'
import { Link } from '../components/Link'
import { LINK_CLASS } from '../components/linkStyle'
import { Tabs } from '../components/Tabs'
import { PageHeader } from '../layout/PageHeader'
import type { Profession } from '../../state/character'
import { CaseFileTab, EvidenceBoardTab, InterviewTab, InvestigationTab } from './CaseTabs'
import { CourtTab, IndictmentTab, VerdictTab } from './ProceedingsTabs'
import { CASE_TABS, navigate, type CaseTab } from '../router'

const PANELS = { berkas: CaseFileTab, bukti: EvidenceBoardTab, saksi: InterviewTab, investigasi: InvestigationTab, dakwaan: IndictmentTab, sidang: CourtTab, putusan: VerdictTab } as const

// Case-level frame: header + horizontal tabs; each tab is its own panel (Phases 3–4).
export function CaseWorkspace({ id, tab, profession }: { id: string; tab: CaseTab; profession: Profession }) {
  const { work } = useCasework()
  const found = findCase(id)
  const c = found && { ...found, status: progressOf(work, found.id).status }
  if (!c) {
    return <EmptyState icon="folder" title="Berkas perkara tidak ditemukan" message={`Tidak ada perkara dengan kode "${id}" di Kejaksaan Negeri Adikara.`} action={<Link to="/archive" className={LINK_CLASS}>Buka Arsip Perkara</Link>} />
  }
  const Panel = PANELS[tab]

  return (
    <>
      <PageHeader
        title={c.title}
        subtitle={<span className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="tabular-nums">{c.number}</span><span>{c.isMainCase ? 'Perkara utama' : 'Perkara sampingan'}</span><CaseStatusBadge status={c.status} /></span>}
        breadcrumb={[{ label: 'Ruang Kerja', to: '/office' }, { label: 'Perkara', to: '/archive' }, { label: c.number }]}
      />
      <Tabs tabs={CASE_TABS} active={tab} onChange={(t) => navigate(`/case/${encodeURIComponent(id)}/${t}`)} label="Bagian perkara" idPrefix="case-tab" />
      <div id="case-tab-panel" role="tabpanel" aria-labelledby={`case-tab-${tab}`} className="pt-6">
        <Panel key={c.id} c={c} profession={profession} />
      </div>
    </>
  )
}
