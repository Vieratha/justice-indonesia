import type { PlayerProfile } from '../../types/game'

// Mock profile for the UI prototype. Name comes from the real save; the rest is placeholder until Batch 9.
export const MOCK_PLAYER: Omit<PlayerProfile, 'name'> = {
  rank: 'Jaksa Ajun',
  office: 'Kejaksaan Negeri Adikara',
  resources: { energy: 72, energyMax: 100, budget: 12_500_000, day: 3, dayMax: 30, reputation: 41, integrity: 78 },
}

export const formatRupiah = (n: number) => 'Rp ' + n.toLocaleString('id-ID')
