import type { CaseFile } from '../../types/game'

// Case index for navigation only. Full case files (evidence, witnesses, timeline) arrive in Phase 3.
export type CaseIndexEntry = Pick<CaseFile, 'id' | 'number' | 'title' | 'category' | 'status' | 'isMainCase'>

export const CASE_INDEX: CaseIndexEntry[] = [
  { id: 'kebun-kopi', number: 'PRK-014/ADK/XII/2026', title: 'Investasi Kebun Kopi Lereng Sindara', category: 'penipuan', status: 'under_review', isMainCase: true },
  { id: 'koperasi-nelayan', number: 'PRK-015/ADK/XII/2026', title: 'Kas Koperasi Nelayan Tanjung Wening', category: 'penggelapan', status: 'assigned', isMainCase: false },
  { id: 'akta-cempaka', number: 'PRK-016/ADK/XII/2026', title: 'Akta Jual Beli Kampung Cempaka', category: 'pemalsuan', status: 'assigned', isMainCase: false },
]

export const findCase = (id: string) => CASE_INDEX.find((c) => c.id === id)
