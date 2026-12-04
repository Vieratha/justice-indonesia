import type { Evidence, EvidenceCategory, EvidenceLinkType, InterviewTopic, InvestigationKind, InvestigationRequest, Person, Rating, TimelineEntry, Witness } from '../../types/game'

// Full case files for the Chapter 1 cases (Batch 2 Phase 3; investigation results added in Tahap 4). Original, fictional content (Kota Adikara).
// No article numbers: legal references stay descriptive until each one is verified.
// Admissibility stays 'belum_dinilai' everywhere: judging it is the player's work, not the mock data's.

export type CaseDetail = {
  receivedFrom: string
  receivedDate: string
  suspect: Person
  victim: Person
  timeline: TimelineEntry[]
  legalReferences: string[]
}

export const CASE_DETAILS: Record<string, CaseDetail> = {
  'kebun-kopi': {
    receivedFrom: 'Penyidik Polres Adikara', receivedDate: '28 Nov 2026',
    suspect: { id: 'p-hendra', name: 'Hendra Wirasena', age: 46, occupation: 'Direktur CV Sindara Makmur', address: 'Jl. Teratai No. 8, Kota Adikara' },
    victim: { id: 'p-warga', name: 'Warga Lereng Sindara (37 penyetor)', occupation: 'Petani dan pedagang kecil', note: 'Diwakili Sumarni sebagai pelapor.' },
    timeline: [
      { date: 'Mar 2026', event: 'CV Sindara Makmur mengadakan sosialisasi program bagi hasil "Janji Panen" di balai desa.', source: 'Keterangan pelapor' },
      { date: 'Apr–Jun 2026', event: 'Sebanyak 37 warga menyetor dana dengan total Rp 1,48 miliar.', source: 'Perjanjian bagi hasil' },
      { date: 'Sep 2026', event: 'Jadwal panen pertama lewat tanpa pembagian hasil.', source: 'Keterangan pelapor' },
      { date: '9 Okt 2026', event: 'Laporan polisi dibuat oleh perwakilan warga.', source: 'Berkas penyidik' },
      { date: '28 Nov 2026', event: 'Berkas perkara diterima Kejaksaan Negeri Adikara untuk diteliti.', source: 'Tanda terima berkas' },
    ],
    legalReferences: ['Ketentuan pidana tentang penipuan (rujukan pasal menunggu verifikasi).'],
  },
  'koperasi-nelayan': {
    receivedFrom: 'Penyidik Polres Adikara', receivedDate: '1 Des 2026',
    suspect: { id: 'p-rusdi', name: 'Rusdi Halim', age: 39, occupation: 'Bendahara Koperasi Nelayan Tanjung Wening', address: 'Kampung Wening, Kota Adikara' },
    victim: { id: 'p-koperasi', name: 'Koperasi Nelayan Tanjung Wening', note: 'Diwakili ketua koperasi, Malik Daeng Pasau.' },
    timeline: [
      { date: 'Jan 2026', event: 'Rusdi Halim menjabat bendahara koperasi untuk periode kedua.', source: 'Notulen rapat anggota' },
      { date: 'Agt 2026', event: 'Tiga penarikan tunai dari rekening koperasi tanpa bukti pengeluaran.', source: 'Rekening koran koperasi' },
      { date: 'Okt 2026', event: 'Pemeriksa internal menemukan selisih kas Rp 286 juta.', source: 'Laporan pemeriksa internal' },
      { date: '1 Des 2026', event: 'Berkas perkara diterima untuk diteliti.', source: 'Tanda terima berkas' },
    ],
    legalReferences: ['Ketentuan pidana tentang penggelapan (rujukan pasal menunggu verifikasi).'],
  },
  'akta-cempaka': {
    receivedFrom: 'Penyidik Polres Adikara', receivedDate: '2 Des 2026',
    suspect: { id: 'p-teguh', name: 'Teguh Santoso', age: 51, occupation: 'Pengusaha properti', address: 'Perumahan Bukit Asri, Kota Adikara' },
    victim: { id: 'p-ratna', name: 'Ratna Kemuning', age: 34, occupation: 'Guru', note: 'Ahli waris tanah di Kampung Cempaka.' },
    timeline: [
      { date: 'Mei 2023', event: 'Pemilik tanah, Sastro Kemuning, meninggal dunia.', source: 'Surat keterangan kematian' },
      { date: 'Feb 2024', event: 'Akta jual beli tanah Kampung Cempaka dibuat atas nama pembeli Teguh Santoso.', source: 'Salinan akta' },
      { date: 'Jul 2026', event: 'Ratna Kemuning mengetahui tanah telah dialihkan saat hendak mengurus warisan.', source: 'Keterangan pelapor' },
      { date: 'Nov 2026', event: 'Laboratorium forensik memeriksa tanda tangan pada akta.', source: 'Laporan forensik' },
      { date: '2 Des 2026', event: 'Berkas perkara diterima untuk diteliti.', source: 'Tanda terima berkas' },
    ],
    legalReferences: ['Ketentuan pidana tentang pemalsuan surat (rujukan pasal menunggu verifikasi).'],
  },
}

const ev = (e: Omit<Evidence, 'admissibility'>): Evidence => ({ ...e, admissibility: 'belum_dinilai' })

export const EVIDENCE: Evidence[] = [
  ev({
    id: 'kk-01', caseId: 'kebun-kopi', type: 'dokumen', title: 'Perjanjian bagi hasil "Janji Panen"',
    description: '37 lembar perjanjian antara CV Sindara Makmur dan warga. Menjanjikan bagi hasil 30% dari setiap panen kopi.',
    source: 'Disita penyidik dari para penyetor', reliability: 'tinggi', relevance: 'tinggi', authenticity: 'terverifikasi',
    supportingFacts: ['Janji bagi hasil tertulis dan ditandatangani Hendra atas nama CV.'], contradictingFacts: [], exculpatory: false,
    chainOfCustody: ['Disita dari warga, 14 Okt 2026', 'Diserahkan bersama berkas, 28 Nov 2026'],
  }),
  ev({
    id: 'kk-02', caseId: 'kebun-kopi', type: 'elektronik', title: 'Mutasi rekening CV Sindara Makmur',
    description: 'Cetakan mutasi rekening April–Oktober 2026. Sebagian besar dana keluar ke rekening pribadi direktur dan sebuah dealer mobil.',
    source: 'Bank, melalui permintaan penyidik', reliability: 'tinggi', relevance: 'tinggi', authenticity: 'belum_diverifikasi',
    supportingFacts: ['Rp 640 juta dipindahkan ke rekening pribadi Hendra.'], contradictingFacts: ['Rp 210 juta dibayarkan ke pemasok bibit dan pupuk.'], exculpatory: false,
    chainOfCustody: ['Diterima penyidik dari bank, 20 Okt 2026', 'Dilampirkan dalam berkas'],
  }),
  ev({
    id: 'kk-03', caseId: 'kebun-kopi', type: 'fisik', title: 'Foto dan hasil ukur lahan kebun',
    description: 'Dokumentasi penyidik atas lahan yang disebut dalam brosur. Luas terukur sekitar 2 hektare, bukan 20 hektare.',
    source: 'Pemeriksaan lapangan penyidik', reliability: 'sedang', relevance: 'tinggi', authenticity: 'terverifikasi',
    supportingFacts: ['Luas lahan jauh di bawah yang dijanjikan.'], contradictingFacts: ['Terdapat tanaman kopi muda di lahan tersebut.'], exculpatory: false,
    chainOfCustody: ['Diambil penyidik, 22 Okt 2026'],
  }),
  ev({
    id: 'kk-04', caseId: 'kebun-kopi', type: 'surat', title: 'Brosur program "Janji Panen"',
    description: 'Brosur yang dibagikan saat sosialisasi. Menyebut lahan 20 hektare dan "panen terjamin".',
    source: 'Diserahkan pelapor', reliability: 'sedang', relevance: 'sedang', authenticity: 'belum_diverifikasi',
    supportingFacts: ['Memuat klaim luas lahan dan jaminan hasil.'], contradictingFacts: [], exculpatory: false,
    chainOfCustody: ['Diserahkan Sumarni kepada penyidik, 9 Okt 2026'],
  }),
  ev({
    id: 'kk-05', caseId: 'kebun-kopi', type: 'dokumen', title: 'Faktur pembelian bibit dan pupuk',
    description: 'Faktur dari UD Tani Subur senilai Rp 210 juta. Diserahkan oleh penasihat hukum tersangka.',
    source: 'Penasihat hukum tersangka', reliability: 'rendah', relevance: 'tinggi', authenticity: 'diragukan',
    supportingFacts: [], contradictingFacts: ['Menunjukkan sebagian dana dipakai untuk kebun.'], exculpatory: true,
    chainOfCustody: ['Diserahkan kepada penyidik, 3 Nov 2026'],
  }),

  ev({
    id: 'kn-01', caseId: 'koperasi-nelayan', type: 'dokumen', title: 'Buku kas koperasi 2026',
    description: 'Buku kas tulisan tangan. Halaman Agustus memuat tiga penarikan tanpa keterangan penggunaan.',
    source: 'Kantor koperasi', reliability: 'sedang', relevance: 'tinggi', authenticity: 'terverifikasi',
    supportingFacts: ['Penarikan tercatat tanpa bukti pengeluaran.'], contradictingFacts: [], exculpatory: false,
    chainOfCustody: ['Disita dari kantor koperasi, 15 Nov 2026'],
  }),
  ev({
    id: 'kn-02', caseId: 'koperasi-nelayan', type: 'elektronik', title: 'Rekening koran koperasi',
    description: 'Tiga penarikan tunai pada Agustus 2026 dengan total Rp 286 juta.',
    source: 'Bank, melalui permintaan penyidik', reliability: 'tinggi', relevance: 'tinggi', authenticity: 'terverifikasi',
    supportingFacts: ['Jumlah penarikan sama dengan selisih kas.'], contradictingFacts: [], exculpatory: false,
    chainOfCustody: ['Diterima penyidik dari bank, 18 Nov 2026'],
  }),
  ev({
    id: 'kn-03', caseId: 'koperasi-nelayan', type: 'surat', title: 'Notulen rapat pengurus Juli 2026',
    description: 'Notulen menyebut rencana pembelian mesin perahu bersama, tanpa angka dan tanpa tanda tangan ketua.',
    source: 'Diserahkan tersangka', reliability: 'rendah', relevance: 'sedang', authenticity: 'belum_diverifikasi',
    supportingFacts: [], contradictingFacts: ['Bila asli, penarikan mungkin untuk keperluan koperasi.'], exculpatory: true,
    chainOfCustody: ['Diserahkan kepada penyidik, 20 Nov 2026'],
  }),

  ev({
    id: 'ac-01', caseId: 'akta-cempaka', type: 'dokumen', title: 'Salinan akta jual beli',
    description: 'Akta bertanggal Februari 2024 dengan tanda tangan penjual atas nama Sastro Kemuning.',
    source: 'Kantor notaris, melalui penyidik', reliability: 'tinggi', relevance: 'tinggi', authenticity: 'diragukan',
    supportingFacts: ['Tanggal akta setelah tanggal kematian penjual.'], contradictingFacts: [], exculpatory: false,
    chainOfCustody: ['Diserahkan kantor notaris kepada penyidik, 2 Okt 2026'],
  }),
  ev({
    id: 'ac-02', caseId: 'akta-cempaka', type: 'forensik', title: 'Laporan pemeriksaan tanda tangan',
    description: 'Laboratorium Forensik Adikara membandingkan tanda tangan pada akta dengan contoh tanda tangan almarhum.',
    source: 'Laboratorium Forensik Adikara', reliability: 'tinggi', relevance: 'tinggi', authenticity: 'terverifikasi',
    supportingFacts: ['Tanda tangan pada akta dinyatakan tidak identik dengan pembanding.'], contradictingFacts: [], exculpatory: false,
    chainOfCustody: ['Akta dikirim ke laboratorium, 4 Nov 2026', 'Laporan diterima, 28 Nov 2026'],
  }),
  ev({
    id: 'ac-03', caseId: 'akta-cempaka', type: 'surat', title: 'Surat keterangan kematian Sastro Kemuning',
    description: 'Menyatakan Sastro Kemuning meninggal dunia pada Mei 2023.',
    source: 'Diserahkan pelapor', reliability: 'tinggi', relevance: 'tinggi', authenticity: 'terverifikasi',
    supportingFacts: ['Penjual telah meninggal sebelum tanggal akta.'], contradictingFacts: [], exculpatory: false,
    chainOfCustody: ['Diserahkan Ratna kepada penyidik, 18 Jul 2026'],
  }),
  ev({
    id: 'ac-04', caseId: 'akta-cempaka', type: 'dokumen', title: 'Kuitansi pembayaran tanah',
    description: 'Kuitansi Rp 450 juta bertanggal Januari 2023 dengan tanda tangan atas nama Sastro Kemuning.',
    source: 'Diserahkan tersangka', reliability: 'rendah', relevance: 'tinggi', authenticity: 'belum_diverifikasi',
    supportingFacts: [], contradictingFacts: ['Bila asli, pembayaran terjadi saat penjual masih hidup.'], exculpatory: true,
    chainOfCustody: ['Diserahkan kepada penyidik, 10 Nov 2026'],
  }),
  // Found through investigation requests only (hidden until the request finishes).
  ev({
    id: 'kk-06', caseId: 'kebun-kopi', type: 'dokumen', title: 'Catatan penjualan UD Tani Subur', hidden: true,
    description: 'Buku penjualan pemasok mencatat satu pembelian oleh CV Sindara Makmur pada Agustus 2026 senilai Rp 85 juta.',
    source: 'Pemasok, melalui penyidik', reliability: 'tinggi', relevance: 'tinggi', authenticity: 'terverifikasi',
    supportingFacts: ['Nilai pembelian tercatat jauh di bawah faktur Rp 210 juta yang diserahkan.'], contradictingFacts: ['CV memang membeli bibit dan pupuk pada Agustus 2026.'], exculpatory: true,
    chainOfCustody: ['Salinan buku penjualan diserahkan pemasok kepada penyidik'],
  }),
  ev({
    id: 'kk-07', caseId: 'kebun-kopi', type: 'ahli', title: 'Keterangan ahli perkebunan', hidden: true,
    description: 'Ahli menilai tanaman kopi muda di lahan itu belum dapat menghasilkan panen pada jadwal yang dijanjikan, dengan atau tanpa serangan hama.',
    source: 'Ahli perkebunan dari perguruan tinggi', reliability: 'tinggi', relevance: 'tinggi', authenticity: 'terverifikasi',
    supportingFacts: ['Jadwal panen dalam perjanjian tidak sesuai umur tanaman.'], contradictingFacts: ['Serangan hama yang disebut tersangka memang terlihat pada sebagian tanaman.'], exculpatory: false,
    chainOfCustody: ['Keterangan tertulis diterima dari ahli'],
  }),
  ev({
    id: 'kn-04', caseId: 'koperasi-nelayan', type: 'saksi', title: 'Keterangan penjual mesin perahu', hidden: true,
    description: 'Penjual mesin di Pelabuhan Wening membenarkan Rusdi menanyakan harga pada Juli 2026, tetapi menyatakan tidak pernah menerima uang muka.',
    source: 'Penelusuran penyidik', reliability: 'sedang', relevance: 'tinggi', authenticity: 'belum_diverifikasi',
    supportingFacts: ['Tidak ada uang muka yang diterima penjual.'], contradictingFacts: ['Rencana pembelian mesin memang pernah dibicarakan.'], exculpatory: false,
    chainOfCustody: ['Keterangan diambil penyidik'],
  }),
  ev({
    id: 'kn-05', caseId: 'koperasi-nelayan', type: 'forensik', title: 'Laporan pemeriksaan notulen rapat', hidden: true,
    description: 'Tinta dan kertas notulen Juli berbeda dari notulen bulan lain. Laboratorium mencatat perbedaan itu saja belum menunjukkan kapan notulen dibuat.',
    source: 'Laboratorium Forensik Adikara', reliability: 'tinggi', relevance: 'sedang', authenticity: 'terverifikasi',
    supportingFacts: ['Notulen Juli dibuat dengan bahan yang berbeda.'], contradictingFacts: ['Waktu pembuatan notulen tidak dapat dipastikan.'], exculpatory: false,
    chainOfCustody: ['Notulen dikirim ke laboratorium', 'Laporan diterima kembali'],
  }),
  ev({
    id: 'ac-05', caseId: 'akta-cempaka', type: 'forensik', title: 'Laporan pemeriksaan tanda tangan kuitansi', hidden: true,
    description: 'Contoh tanda tangan pembanding dari tahun 2022–2023 terlalu sedikit. Laboratorium tidak dapat menyimpulkan identik atau tidak.',
    source: 'Laboratorium Forensik Adikara', reliability: 'tinggi', relevance: 'tinggi', authenticity: 'terverifikasi',
    supportingFacts: [], contradictingFacts: ['Keaslian kuitansi tetap belum terbantah.'], exculpatory: true,
    chainOfCustody: ['Kuitansi dikirim ke laboratorium', 'Laporan diterima kembali'],
  }),
  ev({
    id: 'ac-06', caseId: 'akta-cempaka', type: 'dokumen', title: 'Daftar hadir penandatanganan akta', hidden: true,
    description: 'Mencatat Teguh Santoso dan seorang laki-laki bernama "Joko", tertulis sebagai kerabat penjual. Keluarga Kemuning belum pernah dimintai konfirmasi tentang orang ini.',
    source: 'Kantor notaris, melalui penyidik', reliability: 'sedang', relevance: 'tinggi', authenticity: 'terverifikasi',
    supportingFacts: ['Penjual tidak hadir sendiri; yang hadir disebut kerabat.'], contradictingFacts: [], exculpatory: false,
    chainOfCustody: ['Salinan daftar hadir diserahkan kantor notaris kepada penyidik'],
  }),
]

export const WITNESSES: Witness[] = [
  {
    id: 'w-sumarni', caseId: 'kebun-kopi', role: 'korban', name: 'Sumarni', age: 52, occupation: 'Petani', note: 'Pelapor dan perwakilan penyetor.',
    interview: [
      { topic: 'kronologi', question: 'Bagaimana Ibu pertama kali mengetahui program ini?', answer: 'Ada pertemuan di balai desa bulan Maret. Pak Hendra datang membawa brosur dan bilang lahannya dua puluh hektare.' },
      { topic: 'pengetahuan', question: 'Apakah Ibu pernah melihat sendiri lahan kebunnya?', answer: 'Sekali, dari jalan. Kami tidak diajak masuk. Katanya masih penanaman.' },
      { topic: 'sumber', question: 'Dari mana Ibu tahu dana tidak dipakai untuk kebun?', answer: 'Saya tidak tahu pasti. Itu cerita yang beredar di kampung setelah panen tidak ada.' },
      { topic: 'hubungan', question: 'Apa hubungan Ibu dengan tersangka?', answer: 'Tidak ada. Saya hanya kenal dari pertemuan itu.' },
    ],
  },
  {
    id: 'w-bayu', caseId: 'kebun-kopi', role: 'saksi', name: 'Bayu Prakoso', age: 29, occupation: 'Mantan staf keuangan CV Sindara Makmur', relationToSuspect: 'Bekas karyawan',
    interview: [
      { topic: 'pengetahuan', question: 'Apa tugas Saudara di CV Sindara Makmur?', answer: 'Saya mencatat uang masuk dari warga dan membuat laporan bulanan untuk Pak Hendra.' },
      { topic: 'kronologi', question: 'Apakah CV pernah membeli bibit atau pupuk?', answer: 'Setahu saya tidak pernah. Selama saya bekerja, tidak ada pembayaran ke pemasok pertanian.', contradicts: 'kk-05' },
      { topic: 'konflik', question: 'Mengapa Saudara berhenti bekerja?', answer: 'Gaji saya tiga bulan tidak dibayar. Saya keluar bulan Juli.' },
      { topic: 'konsistensi', question: 'Sampai kapan Saudara memegang catatan keuangan?', answer: 'Sampai akhir Juni. Setelah itu pembukuan dipegang Pak Hendra sendiri.' },
    ],
  },
  {
    id: 'w-hendra', caseId: 'kebun-kopi', role: 'tersangka', name: 'Hendra Wirasena', age: 46, occupation: 'Direktur CV Sindara Makmur',
    interview: [
      { topic: 'kronologi', question: 'Mengapa hasil panen tidak dibagikan?', answer: 'Tanaman terserang hama pada bulan Agustus. Saya sudah membeli bibit pengganti dan pupuk.' },
      { topic: 'konsistensi', question: 'Brosur menyebut 20 hektare. Mengapa lahan terukur hanya 2 hektare?', answer: 'Sisanya lahan sewaan yang perjanjiannya belum selesai.', contradicts: 'kk-03' },
      { topic: 'pengetahuan', question: 'Untuk apa dana yang masuk ke rekening pribadi Saudara?', answer: 'Itu pengembalian modal pribadi yang saya talangi di awal.' },
    ],
  },

  {
    id: 'w-malik', caseId: 'koperasi-nelayan', role: 'korban', name: 'Malik Daeng Pasau', age: 58, occupation: 'Ketua koperasi', note: 'Mewakili koperasi.',
    interview: [
      { topic: 'kronologi', question: 'Kapan selisih kas pertama diketahui?', answer: 'Oktober, waktu pemeriksa internal mencocokkan buku kas dengan rekening bank.' },
      { topic: 'pengetahuan', question: 'Apakah pengurus pernah menyetujui pembelian mesin perahu?', answer: 'Pernah dibicarakan bulan Juli, tapi belum diputuskan. Saya tidak menandatangani apa pun.', contradicts: 'kn-03' },
      { topic: 'konflik', question: 'Apakah ada perselisihan antara Bapak dan bendahara?', answer: 'Ada beda pendapat soal pinjaman anggota, tapi tidak sampai bertengkar.' },
    ],
  },
  {
    id: 'w-rusdi', caseId: 'koperasi-nelayan', role: 'tersangka', name: 'Rusdi Halim', age: 39, occupation: 'Bendahara koperasi',
    interview: [
      { topic: 'kronologi', question: 'Untuk apa tiga penarikan tunai bulan Agustus?', answer: 'Uang muka mesin perahu. Rapat pengurus Juli sudah setuju.' },
      { topic: 'sumber', question: 'Di mana bukti pembayaran uang muka itu?', answer: 'Kuitansinya dibawa penjual mesin. Saya belum sempat memintanya kembali.' },
    ],
  },

  {
    id: 'w-ratna', caseId: 'akta-cempaka', role: 'korban', name: 'Ratna Kemuning', age: 34, occupation: 'Guru', note: 'Pelapor, anak almarhum Sastro Kemuning.',
    interview: [
      { topic: 'kronologi', question: 'Kapan Ibu mengetahui tanah sudah dialihkan?', answer: 'Juli tahun ini, saat mengurus surat waris. Petugas bilang tanah sudah atas nama orang lain.' },
      { topic: 'pengetahuan', question: 'Apakah ayah Ibu pernah menyebut rencana menjual tanah?', answer: 'Tidak pernah. Tanah itu mau dibagi untuk kami bertiga.' },
      { topic: 'hubungan', question: 'Apakah keluarga mengenal Teguh Santoso?', answer: 'Ayah pernah meminjam uang darinya sekitar tahun 2022. Saya tidak tahu jumlahnya.' },
    ],
  },
  {
    id: 'w-wulan', caseId: 'akta-cempaka', role: 'saksi', name: 'Wulan Sasmita', age: 31, occupation: 'Staf kantor notaris', relationToSuspect: 'Tidak ada',
    interview: [
      { topic: 'pengetahuan', question: 'Apakah Saudari hadir saat akta ditandatangani?', answer: 'Tidak. Berkas sudah ditandatangani ketika saya terima untuk didaftarkan.' },
      { topic: 'identitas', question: 'Siapa yang membawa berkas penjual ke kantor?', answer: 'Pak Teguh sendiri, bersama seorang laki-laki yang dikenalkan sebagai kerabat penjual.' },
    ],
  },
]

export const REQUESTS: InvestigationRequest[] = [
  {
    id: 'rq-kk-1', caseId: 'kebun-kopi', kind: 'transaksi', title: 'Analisis aliran dana rekening pribadi', via: 'Analis keuangan kantor',
    detail: 'Menelusuri ke mana dana dari rekening CV dipindahkan setelah masuk ke rekening pribadi direktur.', energy: 15, budget: 1_500_000, days: 4, status: 'selesai',
    result: 'Rp 410 juta dari rekening pribadi dipakai untuk pembelian kendaraan dan pelunasan utang pribadi. Perlu dikonfirmasi dengan dokumen bank asli.',
  },
  {
    id: 'rq-kk-2', caseId: 'kebun-kopi', kind: 'dokumen', title: 'Pemeriksaan keaslian faktur pemasok', via: 'Permintaan kepada penyidik',
    detail: 'Mencocokkan faktur UD Tani Subur dengan pembukuan pemasok dan bukti transfer.', energy: 10, budget: 750_000, days: 3, status: 'tersedia', reveals: 'kk-06',
    result: 'Pembukuan pemasok hanya mencatat satu penjualan kepada CV, dengan nilai yang berbeda dari faktur.',
  },
  {
    id: 'rq-kk-3', caseId: 'kebun-kopi', kind: 'ahli', title: 'Keterangan ahli perkebunan', via: 'Ahli dari perguruan tinggi',
    detail: 'Menilai apakah serangan hama dapat menggagalkan panen pertama pada lahan seluas itu.', energy: 10, budget: 2_000_000, days: 5, status: 'tersedia', reveals: 'kk-07',
    result: 'Ahli memberikan keterangan tertulis tentang umur tanaman dan jadwal panen.',
  },
  {
    id: 'rq-kn-1', caseId: 'koperasi-nelayan', kind: 'forensik', title: 'Pemeriksaan tulisan tangan notulen', via: 'Laboratorium Forensik Adikara',
    detail: 'Memeriksa apakah notulen rapat Juli ditulis pada waktu yang sama dengan notulen lain.', energy: 10, budget: 1_200_000, days: 6, status: 'diproses', reveals: 'kn-05',
    result: 'Laboratorium menemukan perbedaan bahan, tetapi tidak dapat memastikan waktu pembuatan notulen.',
  },
  {
    id: 'rq-kn-2', caseId: 'koperasi-nelayan', kind: 'transaksi', title: 'Penelusuran penjual mesin perahu', via: 'Permintaan kepada penyidik',
    detail: 'Mencari penjual mesin yang disebut tersangka dan memeriksa ada tidaknya transaksi uang muka.', energy: 15, budget: 500_000, days: 3, status: 'tersedia', reveals: 'kn-04',
    result: 'Penjual mesin ditemukan dan memberikan keterangan kepada penyidik.',
  },
  {
    id: 'rq-ac-1', caseId: 'akta-cempaka', kind: 'forensik', title: 'Pemeriksaan tanda tangan pada kuitansi', via: 'Laboratorium Forensik Adikara',
    detail: 'Membandingkan tanda tangan pada kuitansi 2023 dengan contoh tanda tangan almarhum.', energy: 10, budget: 1_200_000, days: 6, status: 'tersedia', reveals: 'ac-05',
    result: 'Pembanding tidak cukup untuk kesimpulan.',
  },
  {
    id: 'rq-ac-2', caseId: 'akta-cempaka', kind: 'dokumen', title: 'Permintaan daftar hadir penandatanganan akta', via: 'Permintaan kepada penyidik',
    detail: 'Meminta catatan kantor notaris tentang siapa saja yang hadir saat akta ditandatangani.', energy: 5, budget: 0, days: 2, status: 'tersedia', reveals: 'ac-06',
    result: 'Kantor notaris menyerahkan salinan daftar hadir.',
  },
]

/** The received file only; evidence found later comes from the case engine (state/casework.ts). */
export const caseEvidence = (caseId: string) => EVIDENCE.filter((e) => e.caseId === caseId && !e.hidden)
export const caseWitnesses = (caseId: string) => WITNESSES.filter((w) => w.caseId === caseId)
export const caseRequests = (caseId: string) => REQUESTS.filter((r) => r.caseId === caseId)

export const EVIDENCE_TYPE_LABEL: Record<EvidenceCategory, string> = {
  dokumen: 'Dokumen', saksi: 'Keterangan saksi', ahli: 'Keterangan ahli', surat: 'Surat', fisik: 'Barang bukti fisik', elektronik: 'Bukti elektronik', forensik: 'Hasil forensik',
}
export const RATING_LABEL: Record<Rating, string> = { rendah: 'Rendah', sedang: 'Sedang', tinggi: 'Tinggi' }
export const AUTHENTICITY_LABEL: Record<Evidence['authenticity'], string> = { terverifikasi: 'Terverifikasi', belum_diverifikasi: 'Belum diverifikasi', diragukan: 'Diragukan' }
export const ADMISSIBILITY_LABEL: Record<Evidence['admissibility'], string> = { sah: 'Sah', dipersoalkan: 'Dipersoalkan', tidak_sah: 'Tidak sah', belum_dinilai: 'Belum dinilai' }
export const LINK_LABEL: Record<EvidenceLinkType, string> = { supports: 'Mendukung', contradicts: 'Bertentangan', corroborates: 'Menguatkan', weakens: 'Melemahkan', irrelevant: 'Tidak relevan' }
export const TOPIC_LABEL: Record<InterviewTopic, string> = {
  kronologi: 'Kronologi', identitas: 'Identitas', hubungan: 'Hubungan dengan tersangka', pengetahuan: 'Pengetahuan langsung', konsistensi: 'Konsistensi keterangan', sumber: 'Sumber informasi', konflik: 'Konflik kepentingan',
}
export const REQUEST_KIND_LABEL: Record<InvestigationKind, string> = {
  dokumen: 'Pemeriksaan dokumen', transaksi: 'Analisis transaksi', forensik: 'Pemeriksaan forensik', ahli: 'Keterangan ahli', cctv: 'Rekaman CCTV', elektronik: 'Keaslian bukti elektronik',
}
export const ROLE_LABEL: Record<Witness['role'], string> = { saksi: 'Saksi', ahli: 'Ahli', korban: 'Korban', tersangka: 'Tersangka' }
