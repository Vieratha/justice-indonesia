import type { Profession } from '../../state/character'
import type { CaseCategory, CaseOutcome, Rating } from '../../types/game'

// Batch 2 Phase 4 data: the lists come straight from GDD §9, §10, §11.3 and §3.5.
// No article numbers, legal deadlines or procedural claims beyond what the GDD states.

/** GDD §9: what the player evaluates before deciding. */
export const EVALUATION_ITEMS = [
  'Dasar tindak pidana',
  'Unsur tindak pidana',
  'Hubungan tersangka dengan perbuatan',
  'Kecukupan alat bukti',
  'Keabsahan perolehan bukti',
  'Bukti yang meringankan',
  'Kebutuhan pemeriksaan tambahan',
] as const

export type Assessment = 'memadai' | 'kaji' | 'masalah'
export const ASSESSMENT_LABEL: Record<Assessment, string> = { memadai: 'Memadai', kaji: 'Perlu dikaji', masalah: 'Bermasalah' }

/** GDD §9 decisions. Only 'lanjut' opens the indictment draft. */
export const DECISIONS = [
  { id: 'lanjut', label: 'Melanjutkan persiapan penuntutan' },
  { id: 'lengkapi', label: 'Meminta kelengkapan' },
  { id: 'kembalikan', label: 'Mengembalikan berkas sesuai mekanisme hukum' },
  { id: 'hentikan', label: 'Tidak melanjutkan penuntutan karena syarat hukum tidak terpenuhi' },
  { id: 'lain', label: 'Menggunakan mekanisme penyelesaian lain bila tersedia dan memenuhi syarat' },
] as const
export type DecisionId = (typeof DECISIONS)[number]['id']

/** GDD §10 courtroom stages. */
export const COURT_STAGES = [
  'Persiapan', 'Pembacaan dakwaan', 'Pemeriksaan saksi', 'Pemeriksaan ahli', 'Pemeriksaan terdakwa',
  'Pengajuan dan pemeriksaan bukti', 'Tanggapan terhadap pembelaan', 'Penyampaian tuntutan', 'Tahap pembelaan dan tanggapan', 'Putusan hakim',
] as const

/** GDD §10 assessment criteria. Shown one by one; never folded into a single score (GDD §18). */
export const COURT_CRITERIA = ['Kualitas argumentasi', 'Relevansi bukti', 'Kepatuhan prosedur', 'Objektivitas', 'Perilaku profesional'] as const

/**
 * Courtroom role per profession. The courtroom screen reads only this, so Advokat (Tahap 6) adds its own entry
 * instead of changing the screen. Advokat actions are left empty on purpose: they are designed in Tahap 6.
 */
export const COURT_ROLES: Record<Profession, { role: string; actions: string[]; ready: boolean }> = {
  jaksa: {
    role: 'Penuntut umum', ready: true,
    actions: ['Mengajukan pertanyaan', 'Meminta klarifikasi', 'Mengidentifikasi kontradiksi', 'Mengajukan bukti', 'Menanggapi keberatan', 'Memperkuat argumentasi'],
  },
  advokat: { role: 'Penasihat hukum', ready: false, actions: [] },
}

export const OUTCOME_LABEL: Record<CaseOutcome, string> = {
  terbukti: 'Dakwaan terbukti', terbukti_sebagian: 'Dakwaan terbukti sebagian', bebas: 'Putusan bebas', lepas: 'Putusan lepas',
  tidak_dilanjutkan: 'Perkara tidak dapat dilanjutkan', mekanisme_lain: 'Penyelesaian melalui mekanisme hukum lain',
}

/** GDD §3.5 consequence kinds. */
export const CONSEQUENCE_KINDS = ['Reputasi', 'Hubungan profesional', 'Akses informasi', 'Perkembangan cerita', 'Bonus tertentu'] as const

export type Evaluation = {
  outcome: CaseOutcome
  criteria: { name: (typeof COURT_CRITERIA)[number]; rating: Rating; note: string }[]
  decisionReview: string
  consequences: { kind: (typeof CONSEQUENCE_KINDS)[number]; text: string }[]
}

/** Illustration of the verdict screen layout. Not tied to any Chapter 1 case. */
export const SAMPLE_EVALUATION: Evaluation = {
  outcome: 'terbukti_sebagian',
  criteria: [
    { name: 'Kualitas argumentasi', rating: 'tinggi', note: 'Kronologi aliran dana disusun runtut dan mudah diikuti.' },
    { name: 'Relevansi bukti', rating: 'sedang', note: 'Satu dokumen yang diajukan tidak berkaitan dengan unsur yang dibuktikan.' },
    { name: 'Kepatuhan prosedur', rating: 'tinggi', note: 'Tidak ada keberatan prosedural yang dikabulkan.' },
    { name: 'Objektivitas', rating: 'sedang', note: 'Bukti yang meringankan tercatat, tetapi tidak ditanggapi dalam tuntutan.' },
    { name: 'Perilaku profesional', rating: 'tinggi', note: 'Pertanyaan kepada saksi korban disampaikan dengan hormat.' },
  ],
  decisionReview: 'Melanjutkan penuntutan dapat dipertanggungjawabkan. Sebagian dakwaan tidak terbukti karena satu unsur hanya didukung satu keterangan saksi.',
  consequences: [
    { kind: 'Reputasi', text: 'Jaksa senior menilai penanganan perkara cermat.' },
    { kind: 'Hubungan profesional', text: 'Penyidik bersedia berkoordinasi lebih awal pada perkara berikutnya.' },
  ],
}

export type ArchivedCase = {
  id: string
  number: string
  title: string
  category: CaseCategory
  outcome: CaseOutcome
  handledBy: string
  closedDate: string
  note: string
}

/** Office archive: earlier cases handled by other prosecutors. Fictional examples; the player's own history starts empty. */
export const OFFICE_ARCHIVE: ArchivedCase[] = [
  {
    id: 'ar-1', number: 'PRK-201/ADK/VIII/2026', title: 'Arisan Daring Perumahan Griya Melati', category: 'penipuan', outcome: 'terbukti', handledBy: 'Jaksa senior',
    closedDate: '19 Agt 2026', note: 'Aliran dana dari 64 peserta ditelusuri sampai rekening penampung.',
  },
  {
    id: 'ar-2', number: 'PRK-188/ADK/VII/2026', title: 'Gudang Beras Pasar Lama', category: 'penggelapan', outcome: 'tidak_dilanjutkan', handledBy: 'Jaksa senior',
    closedDate: '30 Jul 2026', note: 'Bukti tidak cukup menghubungkan tersangka dengan perbuatan. Penghentian dicatat sebagai penyelesaian yang sah.',
  },
  {
    id: 'ar-3', number: 'PRK-176/ADK/VI/2026', title: 'Ijazah Perangkat Desa Sukamaju Barat', category: 'pemalsuan', outcome: 'bebas', handledBy: 'Jaksa fungsional',
    closedDate: '11 Jun 2026', note: 'Pengadilan menilai keaslian dokumen tidak terbantahkan oleh hasil pemeriksaan ahli.',
  },
]
