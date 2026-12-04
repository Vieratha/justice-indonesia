// Shared game types. Used by mock data now and by the gameplay engines in later batches.
// Types only: no logic belongs here.

export type CaseStatus =
  | 'assigned'
  | 'under_review'
  | 'investigation'
  | 'ready_for_evaluation'
  | 'prosecution_preparation'
  | 'court'
  | 'resolved'
  | 'closed'

export type CaseCategory =
  | 'penipuan' | 'penggelapan' | 'pencurian' | 'pembunuhan' | 'penganiayaan' | 'pemalsuan'
  | 'korupsi' | 'narkotika' | 'siber' | 'pencucian_uang' | 'kekerasan_seksual' | 'terorganisasi'

export type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert' | 'master'

export type CaseOutcome =
  | 'terbukti' | 'terbukti_sebagian' | 'bebas' | 'lepas' | 'tidak_dilanjutkan' | 'mekanisme_lain'

export type Person = {
  id: string
  name: string
  age?: number
  occupation?: string
  address?: string
  note?: string
}

export type TimelineEntry = { date: string; event: string; source?: string }

export type CaseFile = {
  id: string
  number: string
  title: string
  category: CaseCategory
  difficulty: Difficulty
  status: CaseStatus
  isMainCase: boolean
  summary: string
  suspect?: Person
  victim?: Person
  witnessIds: string[]
  evidenceIds: string[]
  timeline: TimelineEntry[]
  legalReferences: string[]
  deadline?: string
  outcome?: CaseOutcome
}

export type EvidenceCategory =
  | 'dokumen' | 'saksi' | 'ahli' | 'surat' | 'fisik' | 'elektronik' | 'forensik'

export type Rating = 'rendah' | 'sedang' | 'tinggi'

// GDD §6.1
export type Evidence = {
  id: string
  caseId: string
  type: EvidenceCategory
  title: string
  description: string
  source: string
  reliability: Rating
  relevance: Rating
  authenticity: 'terverifikasi' | 'belum_diverifikasi' | 'diragukan'
  supportingFacts: string[]
  contradictingFacts: string[]
  exculpatory: boolean
  chainOfCustody: string[]
  admissibility: 'sah' | 'dipersoalkan' | 'tidak_sah' | 'belum_dinilai'
}

// GDD §6.3 — a link is a player's note, never proof of guilt.
export type EvidenceLinkType = 'supports' | 'contradicts' | 'corroborates' | 'weakens' | 'irrelevant'
export type EvidenceLink = { from: string; to: string; type: EvidenceLinkType }

export type Witness = Person & {
  caseId: string
  role: 'saksi' | 'ahli' | 'korban' | 'tersangka'
  relationToSuspect?: string
}

export type Chapter = {
  number: number
  title: string
  synopsis: string
  caseIds: string[]
  mainCaseId: string
}

export type Resources = {
  energy: number
  energyMax: number
  budget: number
  day: number
  dayMax: number
  reputation: number
  integrity: number
}

export type PlayerProfile = {
  name: string
  rank: string
  office: string
  resources: Resources
}

export type NotificationKind =
  | 'new_evidence' | 'lead' | 'witness_update' | 'forensic_report' | 'contradiction' | 'legal_reference' | 'office'

export type GameNotification = {
  id: string
  kind: NotificationKind
  title: string
  body: string
  source: string
  caseId?: string
  date: string
  read: boolean
}
