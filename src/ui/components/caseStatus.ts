import type { CaseStatus } from '../../types/game'
import type { Tone } from './Badge'

// GDD §5 case statuses with Indonesian labels.
export const CASE_STATUS: Record<CaseStatus, { label: string; tone: Tone }> = {
  assigned: { label: 'Ditugaskan', tone: 'info' },
  under_review: { label: 'Dalam Penelitian', tone: 'info' },
  investigation: { label: 'Pengembangan Penyidikan', tone: 'warning' },
  ready_for_evaluation: { label: 'Siap Dievaluasi', tone: 'brass' },
  prosecution_preparation: { label: 'Persiapan Penuntutan', tone: 'brass' },
  court: { label: 'Persidangan', tone: 'warning' },
  resolved: { label: 'Selesai', tone: 'success' },
  closed: { label: 'Ditutup', tone: 'neutral' },
}
