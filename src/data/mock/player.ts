import type { PlayerProfile } from '../../types/game'

// Mock profile for the UI prototype. Name comes from the character profile; the numbers are placeholders until
// the systems exist (resources and social stats: Tahap 5; competencies: Tahap 8).
export const MOCK_PLAYER: Omit<PlayerProfile, 'name'> = {
  rank: 'Jaksa Ajun',
  office: 'Kejaksaan Negeri Adikara',
  resources: { energy: 72, energyMax: 100, budget: 12_500_000, day: 3, dayMax: 30 },
  social: { reputasiProfesional: 41, kepercayaanPublik: 35, pengaruhSosial: 22, integritas: 78 },
  competencies: { legalKnowledge: 3, investigation: 2, analytical: 3, advocacy: 1, caseManagement: 2 },
  xp: 340,
  xpNext: 1000,
}

export const formatRupiah = (n: number) => 'Rp ' + n.toLocaleString('id-ID')
