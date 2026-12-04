import type { CaseFile } from '../../types/game'

// Case index for navigation and dashboards. Full case files (evidence, witnesses, requests) live in caseFiles.ts.
// All content is original and fictional (Kota Adikara). No article numbers: legal references need verification first.
export type CaseIndexEntry = Pick<CaseFile, 'id' | 'number' | 'title' | 'category' | 'status' | 'isMainCase' | 'summary' | 'difficulty' | 'deadline'>

export const CASE_INDEX: CaseIndexEntry[] = [
  {
    id: 'kebun-kopi', number: 'PRK-014/ADK/XII/2026', title: 'Investasi Kebun Kopi Lereng Sindara', category: 'penipuan', status: 'under_review', isMainCase: true, difficulty: 'beginner', deadline: '12 Des 2026',
    summary: 'Puluhan warga Lereng Sindara menyetor dana untuk program bagi hasil kebun kopi yang dijanjikan seorang pengusaha setempat. Hasil panen tidak pernah dibagikan. Berkas dari Polres Adikara masuk untuk diteliti.',
  },
  {
    id: 'koperasi-nelayan', number: 'PRK-015/ADK/XII/2026', title: 'Kas Koperasi Nelayan Tanjung Wening', category: 'penggelapan', status: 'assigned', isMainCase: false, difficulty: 'beginner', deadline: '18 Des 2026',
    summary: 'Saldo kas simpanan anggota koperasi nelayan menyusut tanpa catatan pengeluaran. Bendahara koperasi diduga memindahkan dana ke rekening pribadi.',
  },
  {
    id: 'akta-cempaka', number: 'PRK-016/ADK/XII/2026', title: 'Akta Jual Beli Kampung Cempaka', category: 'pemalsuan', status: 'assigned', isMainCase: false, difficulty: 'intermediate', deadline: '20 Des 2026',
    summary: 'Ahli waris sebidang tanah di Kampung Cempaka menyatakan tidak pernah menandatangani akta jual beli yang kini dipakai untuk mengalihkan tanah tersebut.',
  },
]

export const findCase = (id: string) => CASE_INDEX.find((c) => c.id === id)

export const CATEGORY_LABEL: Record<CaseIndexEntry['category'], string> = {
  penipuan: 'Penipuan', penggelapan: 'Penggelapan', pencurian: 'Pencurian', pembunuhan: 'Pembunuhan', penganiayaan: 'Penganiayaan', pemalsuan: 'Pemalsuan',
  korupsi: 'Korupsi', narkotika: 'Narkotika', siber: 'Siber', pencucian_uang: 'Pencucian uang', kekerasan_seksual: 'Kekerasan seksual', terorganisasi: 'Kejahatan terorganisasi',
}
export const DIFFICULTY_LABEL: Record<CaseIndexEntry['difficulty'], string> = {
  beginner: 'Pemula', intermediate: 'Menengah', advanced: 'Lanjutan', expert: 'Ahli', master: 'Master',
}
