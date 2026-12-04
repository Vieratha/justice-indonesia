import { useState } from 'react'
import { Badge, CaseStatusBadge } from '../components/Badge'
import { CASE_STATUS } from '../components/caseStatus'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { DocumentSheet } from '../components/DocumentSheet'
import { EmptyState } from '../components/EmptyState'
import { Modal } from '../components/Modal'
import { ProgressBar } from '../components/ProgressBar'
import { PrototypeTag } from '../components/PrototypeTag'
import { Skeleton } from '../components/Skeleton'
import { Stamp } from '../components/Stamp'
import { StatTile } from '../components/StatTile'
import { Table } from '../components/Table'
import { Tabs } from '../components/Tabs'
import { useToast } from '../components/toastContext'
import { PageHeader } from '../layout/PageHeader'
import type { CaseStatus } from '../../types/game'

// Dev-only reference of every shared component (route #/dev/components, not in production builds).
const ROWS = [
  { id: 'a', doc: 'Surat Penunjukan Jaksa', date: '1 Des 2026', status: 'assigned' as CaseStatus },
  { id: 'b', doc: 'Nota Pendapat Penelitian Berkas', date: '3 Des 2026', status: 'under_review' as CaseStatus },
]

export function ComponentCatalog() {
  const toast = useToast()
  const [modal, setModal] = useState(false)
  const [tab, setTab] = useState('satu')
  const [empty, setEmpty] = useState(false)

  return (
    <>
      <PageHeader title="Katalog Komponen" subtitle="Referensi visual untuk pengembangan. Hanya tersedia di mode dev." breadcrumb={[{ label: 'Dev' }, { label: 'Komponen' }]} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Tombol">
          <div className="flex flex-wrap gap-2">
            <Button variant="primary">Utama</Button>
            <Button>Sekunder</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Bahaya</Button>
            <Button disabled>Nonaktif</Button>
            <Button icon="document" prototype onClick={() => toast({ title: 'Fitur prototipe', message: 'Tindakan ini belum terhubung ke sistem permainan.', tone: 'warning' })}>Ajukan Permintaan</Button>
          </div>
        </Card>

        <Card title="Lencana & status">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(CASE_STATUS) as CaseStatus[]).map((s) => <CaseStatusBadge key={s} status={s} />)}
            <Badge tone="danger">Bertentangan</Badge>
            <PrototypeTag />
          </div>
        </Card>

        <Card title="Notifikasi & modal">
          <div className="flex flex-wrap gap-2">
            {(['info', 'success', 'warning', 'danger'] as const).map((tone) => (
              <Button key={tone} size="sm" onClick={() => toast({ title: `Contoh notifikasi (${tone})`, message: 'Laporan forensik telah diterima.', tone })}>Toast {tone}</Button>
            ))}
            <Button size="sm" variant="primary" onClick={() => setModal(true)}>Buka modal</Button>
          </div>
          <Modal open={modal} onClose={() => setModal(false)} title="Konfirmasi permintaan" footer={<><Button onClick={() => setModal(false)}>Batal</Button><Button variant="primary" onClick={() => setModal(false)}>Kirim</Button></>}>
            <p className="text-sm text-ink">Permintaan pemeriksaan laboratorium membutuhkan 2 hari dan anggaran Rp 1.500.000.</p>
          </Modal>
        </Card>

        <Card title="Tab">
          <Tabs tabs={[{ id: 'satu', label: 'Ringkasan' }, { id: 'dua', label: 'Kronologi' }, { id: 'tiga', label: 'Pihak' }]} active={tab} onChange={setTab} label="Contoh tab" idPrefix="demo-tab" />
          <div id="demo-tab-panel" role="tabpanel" aria-labelledby={`demo-tab-${tab}`} className="pt-4 text-sm text-ink">Panel aktif: {tab}</div>
        </Card>

        <Card title="Sumber daya & progres">
          {/* StatTile belongs to the dark top bar, so it is previewed on chrome. */}
          <div className="chrome flex flex-wrap gap-5 rounded bg-charcoal p-3">
            <StatTile icon="energy" label="Energi" value="72/100" />
            <StatTile icon="time" label="Waktu" value="Hari 3/30" compact />
          </div>
          <div className="mt-4"><ProgressBar label="Penyelesaian bab" value={2} max={3} threshold={2.4} /></div>
        </Card>

        <Card title="Memuat">
          <Skeleton lines={4} />
        </Card>

        <Card title="Tabel" className="lg:col-span-2" actions={<Button size="sm" onClick={() => setEmpty((e) => !e)}>{empty ? 'Tampilkan data' : 'Kosongkan'}</Button>}>
          <Table
            caption="Contoh dokumen"
            rows={empty ? [] : ROWS}
            rowKey={(r) => r.id}
            columns={[
              { key: 'doc', header: 'Dokumen', render: (r) => r.doc },
              { key: 'date', header: 'Tanggal', render: (r) => r.date },
              { key: 'status', header: 'Status', render: (r) => <CaseStatusBadge status={r.status} /> },
            ]}
            empty={{ title: 'Belum ada dokumen', message: 'Dokumen perkara akan tercatat di sini.' }}
          />
        </Card>

        <div className="lg:col-span-2">
          <EmptyState icon="folder" title="Belum ada perkara" message="Perkara baru akan muncul setelah penugasan dari Kepala Kejaksaan Negeri." />
        </div>
      </div>

      <div className="mt-10">
        <DocumentSheet
          docType="NOTA DINAS"
          number="ND-112/ADK/XII/2026"
          date="2 Desember 2026"
          fields={[{ label: 'Kepada', value: 'Jaksa Penuntut Umum yang ditunjuk' }, { label: 'Dari', value: 'Kepala Kejaksaan Negeri Adikara' }]}
          subject="Penelitian berkas perkara investasi kebun kopi"
          caseRef="PRK-014/ADK/XII/2026"
          signer={{ name: 'Dr. Hasna Widyaningrum', title: 'Kepala Kejaksaan Negeri Adikara' }}
          stamp={<Stamp tone="danger">Segera</Stamp>}
        >
          <p>Bersama ini diteruskan berkas perkara dari Kepolisian Resor Adikara atas laporan sejumlah warga Kecamatan Sindara mengenai penawaran investasi kebun kopi yang diduga tidak pernah ada.</p>
          <p>Saudara diminta meneliti kelengkapan formil dan materiil berkas dalam waktu tujuh hari dan menyampaikan pendapat tertulis mengenai kelayakan perkara untuk dilimpahkan.</p>
        </DocumentSheet>
      </div>
    </>
  )
}
