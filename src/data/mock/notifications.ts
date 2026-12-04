import type { GameNotification } from '../../types/game'

// Seed notifications for the top-bar badge. The Notification Center screen (Phase 5) expands on these.
export const MOCK_NOTIFICATIONS: GameNotification[] = [
  {
    id: 'n1', kind: 'office', title: 'Penugasan perkara baru', source: 'Kepala Kejaksaan Negeri',
    body: 'Berkas perkara investasi kebun kopi Lereng Sindara telah diterima dari Polres Adikara.', caseId: 'kebun-kopi', date: '2 Des 2026', read: false,
  },
  {
    id: 'n2', kind: 'forensic_report', title: 'Hasil uji tanda tangan tersedia', source: 'Laboratorium Forensik Adikara',
    body: 'Laporan pemeriksaan tanda tangan pada akta jual beli Kampung Cempaka telah dikirim.', caseId: 'akta-cempaka', date: '3 Des 2026', read: false,
  },
  {
    id: 'n3', kind: 'lead', title: 'Catatan dari jaksa senior', source: 'Jaksa Senior',
    body: 'Periksa kembali urutan setoran kas koperasi pada bulan Agustus.', caseId: 'koperasi-nelayan', date: '3 Des 2026', read: false,
  },
]
