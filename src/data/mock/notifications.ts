import type { GameNotification, NotificationKind } from '../../types/game'

// Seed notifications (GDD §7.3 development kinds plus office news). Read state is mock until the engine lands.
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
  {
    id: 'n4', kind: 'contradiction', title: 'Keterangan yang perlu diuji', source: 'Staf analis',
    body: 'Keterangan mantan staf keuangan CV Sindara Makmur tidak sejalan dengan faktur pembelian bibit. Keduanya perlu diuji sebelum dipakai.', caseId: 'kebun-kopi', date: '2 Des 2026', read: true,
  },
  {
    id: 'n5', kind: 'witness_update', title: 'Saksi bersedia diperiksa ulang', source: 'Penyidik Polres Adikara',
    body: 'Staf kantor notaris bersedia memberikan keterangan tambahan tentang penyerahan berkas akta.', caseId: 'akta-cempaka', date: '1 Des 2026', read: true,
  },
  {
    id: 'n6', kind: 'legal_reference', title: 'Catatan rujukan hukum', source: 'Perpustakaan kantor',
    body: 'Rujukan ketentuan untuk perkara penggelapan sedang diverifikasi. Nomor pasal belum dicantumkan sampai verifikasi selesai.', caseId: 'koperasi-nelayan', date: '1 Des 2026', read: true,
  },
]

export const NOTIFICATION_KIND_LABEL: Record<NotificationKind, string> = {
  new_evidence: 'Bukti baru', lead: 'Petunjuk investigasi', witness_update: 'Kabar saksi', forensic_report: 'Laporan forensik',
  contradiction: 'Peringatan kontradiksi', legal_reference: 'Rujukan hukum', office: 'Kantor',
}
