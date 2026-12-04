import type { ReactNode } from 'react'
import type { CaseStatus } from '../../types/game'
import { CASE_STATUS } from './caseStatus'

export type Tone = 'neutral' | 'brass' | 'success' | 'warning' | 'danger' | 'info'

// Tinted pill for light surfaces: 12% tint of the tone behind tone-coloured text (≥4.5:1 on paper).
const TONES: Record<Tone, string> = {
  neutral: 'border-ink-soft/30 bg-ink-soft/10 text-ink-soft',
  brass: 'border-brass-dark/30 bg-brass-dark/10 text-brass-dark',
  success: 'border-success/30 bg-success/10 text-success',
  warning: 'border-warning/30 bg-warning/10 text-warning',
  danger: 'border-burgundy/30 bg-burgundy/10 text-burgundy',
  info: 'border-info/30 bg-info/10 text-info',
}

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONES[tone]}`}>{children}</span>
}

export function CaseStatusBadge({ status }: { status: CaseStatus }) {
  const s = CASE_STATUS[status]
  return <Badge tone={s.tone}>{s.label}</Badge>
}
