import type { AgendaItem, CaseStatus, Chapter } from '../../types/game'
import { CASE_INDEX, findCase, type CaseIndexEntry } from './cases.ts' // .ts: also loaded by the Node self-check

// Bab 1 for the UI prototype (original content). Story and chapter engine: Tahap 5.
export const CHAPTER_1: Chapter = {
  number: 1,
  title: 'Janji Panen',
  synopsis: 'Hari-hari pertama di Kejaksaan Negeri Adikara. Berkas penipuan investasi kebun kopi yang merugikan warga Lereng Sindara menjadi perkara utama pertama, sementara dua perkara yang lebih kecil menguji ketelitian: kas koperasi nelayan yang menyusut dan akta tanah yang dipersoalkan ahli warisnya.',
  caseIds: CASE_INDEX.map((c) => c.id),
  mainCaseId: 'kebun-kopi',
}

/** GDD §3.4 Condition B. */
export const COMPLETION_THRESHOLD = 80
const RESOLVED: CaseStatus[] = ['resolved', 'closed']
export const isResolved = (s: CaseStatus) => RESOLVED.includes(s)
/** Resolved cases needed to reach the threshold, e.g. 3 of 3 when a chapter has three cases. */
export const casesNeeded = (total: number) => Math.ceil((total * COMPLETION_THRESHOLD) / 100)

/** GDD §3.4: the chapter ends when the main case is done (A) or enough cases are done (B). */
export function chapterProgress(chapter: Chapter, cases: CaseIndexEntry[] = chapter.caseIds.map((id) => findCase(id)).filter((c) => c !== undefined)) {
  const resolved = cases.filter((c) => isResolved(c.status)).length
  const needed = casesNeeded(cases.length)
  const mainDone = cases.some((c) => c.id === chapter.mainCaseId && isResolved(c.status))
  return { cases, resolved, needed, mainDone, open: mainDone || resolved >= needed }
}

export const OFFICE_AGENDA: AgendaItem[] = [
  { id: 'a1', time: '08.00', title: 'Briefing pagi', detail: 'Pembagian perkara minggu ini bersama jaksa senior.' },
  { id: 'a2', time: '10.00', title: 'Penelitian berkas', detail: 'Membaca berkas investasi kebun kopi dari Polres Adikara.', caseId: 'kebun-kopi' },
  { id: 'a3', time: '13.30', title: 'Telaah laporan forensik', detail: 'Hasil uji tanda tangan pada akta Kampung Cempaka.', caseId: 'akta-cempaka' },
  { id: 'a4', time: '15.00', title: 'Catatan setoran kas', detail: 'Mencocokkan buku kas koperasi bulan Agustus.', caseId: 'koperasi-nelayan' },
]
