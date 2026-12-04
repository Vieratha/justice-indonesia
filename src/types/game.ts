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
  /** Not in the received file: it appears only through the investigation (GDD §7.3). */
  hidden?: boolean
}

// GDD §6.3 — a link is a player's note, never proof of guilt.
export type EvidenceLinkType = 'supports' | 'contradicts' | 'corroborates' | 'weakens' | 'irrelevant'
export type EvidenceLink = { from: string; to: string; type: EvidenceLinkType }

// GDD §7.1 question bases.
export type InterviewTopic = 'kronologi' | 'identitas' | 'hubungan' | 'pengetahuan' | 'konsistensi' | 'sumber' | 'konflik'
/** One prepared question. `contradicts` names an evidence id the answer conflicts with (a lead, not a conclusion). */
export type InterviewLine = { topic: InterviewTopic; question: string; answer: string; contradicts?: string }

export type Witness = Person & {
  caseId: string
  role: 'saksi' | 'ahli' | 'korban' | 'tersangka'
  relationToSuspect?: string
  interview: InterviewLine[]
}

// GDD §7.2: each request has a cost, a duration and its own possible results.
export type InvestigationKind = 'dokumen' | 'transaksi' | 'forensik' | 'ahli' | 'cctv' | 'elektronik'
export type InvestigationRequest = {
  id: string
  caseId: string
  kind: InvestigationKind
  title: string
  detail: string
  via: string
  energy: number
  budget: number
  days: number
  /** Starting state for the prototype seed; the case engine tracks it afterwards. */
  status: 'tersedia' | 'diproses' | 'selesai'
  result?: string
  /** Hidden evidence this request brings to light when it finishes. */
  reveals?: string
}

export type Chapter = {
  number: number
  title: string
  synopsis: string
  caseIds: string[]
  mainCaseId: string
}

export type AgendaItem = { id: string; time: string; title: string; detail: string; caseId?: string }

// GDD §12: resources are energy, budget and time only.
export type Resources = {
  energy: number
  energyMax: number
  budget: number
  day: number
  dayMax: number
}

/** GDD §21, first four (MVP 1). Scale 0–100. Never decides evidence validity or case outcomes. */
export type SocialStats = {
  reputasiProfesional: number
  kepercayaanPublik: number
  pengaruhSosial: number
  integritas: number
}

/** GDD §12 legal competencies. Separate from social stats. */
export type Competencies = {
  legalKnowledge: number
  investigation: number
  analytical: number
  advocacy: number
  caseManagement: number
}

export type PlayerProfile = {
  name: string
  rank: string
  office: string
  resources: Resources
  social: SocialStats
  competencies: Competencies
  xp: number
  xpNext: number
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
