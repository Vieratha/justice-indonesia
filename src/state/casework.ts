import { EVIDENCE, REQUESTS, WITNESSES } from '../data/mock/caseFiles.ts'
import { CASE_INDEX } from '../data/mock/cases.ts'
import { MOCK_PLAYER } from '../data/mock/player.ts'
import { DECISIONS, EVALUATION_ITEMS, type Assessment, type DecisionId } from '../data/mock/proceedings.ts'
import type { CaseOutcome, CaseStatus, Evidence, EvidenceLink, EvidenceLinkType, InvestigationRequest, NotificationKind } from '../types/game'

// Tahap 4 case engine for the Jaksa: what the player has done in each case and what it cost (GDD §4–§9).
// Pure functions over plain data: saves store it as-is, and the self-check runs it without a browser.
// Nothing here decides guilt. Links, assessments and decisions are the player's; the engine records them and
// applies only procedural effects (status, resources, time).
//
// Undecided in the GDD, so kept as plain placeholders (balancing is Batch 11, resources/economy Tahap 5):
// - the energy cost of examining evidence and questioning, and full energy recovery each day;
// - what happens when the chapter's last day is reached (Tahap 5 chapter flow);
// - the difference in effect between "meminta kelengkapan" and "mengembalikan berkas" (legal research pending);
// - eligibility for "mekanisme penyelesaian lain" (not modelled; the player's choice is recorded as is).

export const COSTS = { examine: 2, question: 4 } as const // shortcut: placeholder numbers, replace when balancing (Batch 11)

export type CaseProgress = {
  status: CaseStatus
  outcome: CaseOutcome | null
  /** Evidence the player has examined. Attributes and facts are shown only after examination. */
  examined: string[]
  /** Hidden evidence brought to light by the investigation. */
  found: string[]
  /** Questions asked, as `${witnessId}#${index}`. */
  asked: string[]
  /** Submitted requests and the day their result arrives. */
  requests: Record<string, { readyDay: number }>
  links: EvidenceLink[]
  assessment: Partial<Record<string, Assessment>>
  decision: DecisionId | null
  /** Evidence the player puts in the indictment draft. */
  chosen: string[]
}

/** A case development with its origin (GDD §7.3). */
export type Development = { id: string; day: number; caseId: string; kind: NotificationKind; title: string; body: string; source: string }

export type Casework = {
  version: 1
  day: number
  dayMax: number
  energy: number
  energyMax: number
  budget: number
  cases: Record<string, CaseProgress>
  log: Development[]
}

export type Outcome = { ok: true; state: Casework; message?: string } | { ok: false; error: string }

const ORDER: CaseStatus[] = ['assigned', 'under_review', 'investigation', 'ready_for_evaluation', 'prosecution_preparation', 'court', 'resolved', 'closed']
const LINK_TYPES: EvidenceLinkType[] = ['supports', 'contradicts', 'corroborates', 'weakens', 'irrelevant']
const ASSESSMENTS: Assessment[] = ['memadai', 'kaji', 'masalah']
export const isClosed = (s: CaseStatus) => s === 'resolved' || s === 'closed'

const blank = (status: CaseStatus): CaseProgress => ({ status, outcome: null, examined: [], found: [], asked: [], requests: {}, links: [], assessment: {}, decision: null, chosen: [] })

/** New game: the prototype's starting day, resources and case statuses, with its seeded requests. */
export function initialCasework(): Casework {
  const r = MOCK_PLAYER.resources
  const cases = Object.fromEntries(CASE_INDEX.map((c) => [c.id, blank(c.status)]))
  for (const q of REQUESTS) {
    if (q.status === 'tersedia') continue
    const p = cases[q.caseId]
    p.requests[q.id] = { readyDay: q.status === 'selesai' ? r.day : r.day + 2 }
    if (q.status === 'selesai' && q.reveals) p.found.push(q.reveals)
  }
  return { version: 1, day: r.day, dayMax: r.dayMax, energy: r.energy, energyMax: r.energyMax, budget: r.budget, cases, log: [] }
}

export const progressOf = (s: Casework, caseId: string): CaseProgress => s.cases[caseId] ?? blank(CASE_INDEX.find((c) => c.id === caseId)?.status ?? 'assigned')

/** Evidence the player can work with: the received file plus what the investigation found. */
export const evidenceFor = (s: Casework, caseId: string): Evidence[] => {
  const p = progressOf(s, caseId)
  return EVIDENCE.filter((e) => e.caseId === caseId && (!e.hidden || p.found.includes(e.id)))
}

export function requestState(s: Casework, r: InvestigationRequest): 'tersedia' | 'diproses' | 'selesai' {
  const q = progressOf(s, r.caseId).requests[r.id]
  return !q ? 'tersedia' : q.readyDay <= s.day ? 'selesai' : 'diproses'
}

/** Moves a case forward through the investigation statuses; never backwards, never past evaluation. */
function bump(p: CaseProgress, to: CaseStatus): CaseProgress {
  const at = ORDER.indexOf(p.status)
  return at < ORDER.indexOf(to) && at < ORDER.indexOf('ready_for_evaluation') ? { ...p, status: to } : p
}

/** Ready for evaluation once the received file is fully examined and at least one person was questioned. */
function checkReady(caseId: string, p: CaseProgress): CaseProgress {
  const file = EVIDENCE.filter((e) => e.caseId === caseId && !e.hidden)
  return file.every((e) => p.examined.includes(e.id)) && p.asked.length > 0 ? bump(p, 'ready_for_evaluation') : p
}

function edit(s: Casework, caseId: string, fn: (p: CaseProgress) => CaseProgress | string, cost: { energy?: number; budget?: number } = {}): Outcome {
  if (!CASE_INDEX.some((c) => c.id === caseId)) return { ok: false, error: 'Perkara tidak dikenal.' }
  const p = progressOf(s, caseId)
  if (isClosed(p.status)) return { ok: false, error: 'Perkara ini sudah selesai; catatannya tidak dapat diubah.' }
  const energy = cost.energy ?? 0
  const budget = cost.budget ?? 0
  if (energy > s.energy) return { ok: false, error: `Energi tidak cukup (perlu ${energy}, tersisa ${s.energy}). Akhiri hari untuk memulihkan energi.` }
  if (budget > s.budget) return { ok: false, error: 'Anggaran tidak cukup untuk permintaan ini.' }
  const next = fn(p)
  if (typeof next === 'string') return { ok: false, error: next }
  return { ok: true, state: { ...s, energy: s.energy - energy, budget: s.budget - budget, cases: { ...s.cases, [caseId]: next } } }
}

const addLog = (s: Casework, d: Omit<Development, 'id' | 'day'>): Casework => ({ ...s, log: [...s.log, { ...d, id: `d${s.log.length + 1}`, day: s.day }] })

export function examine(s: Casework, caseId: string, evidenceId: string): Outcome {
  if (!evidenceFor(s, caseId).some((e) => e.id === evidenceId)) return { ok: false, error: 'Bukti ini belum tersedia.' }
  if (progressOf(s, caseId).examined.includes(evidenceId)) return { ok: false, error: 'Bukti ini sudah diperiksa.' }
  return edit(s, caseId, (p) => checkReady(caseId, bump({ ...p, examined: [...p.examined, evidenceId] }, 'under_review')), { energy: COSTS.examine })
}

export function ask(s: Casework, caseId: string, witnessId: string, index: number): Outcome {
  const w = WITNESSES.find((x) => x.id === witnessId && x.caseId === caseId)
  const line = w?.interview[index]
  if (!w || !line) return { ok: false, error: 'Pertanyaan tidak dikenal.' }
  const key = `${witnessId}#${index}`
  if (progressOf(s, caseId).asked.includes(key)) return { ok: false, error: 'Pertanyaan ini sudah diajukan.' }
  const r = edit(s, caseId, (p) => checkReady(caseId, bump({ ...p, asked: [...p.asked, key] }, 'investigation')), { energy: COSTS.question })
  if (!r.ok || !line.contradicts) return r
  const ev = EVIDENCE.find((e) => e.id === line.contradicts)
  return { ok: true, state: addLog(r.state, { caseId, kind: 'contradiction', title: `Kemungkinan kontradiksi: ${w.name}`, body: `Keterangan tentang "${line.question}" tidak sejalan dengan ${ev?.title ?? 'bukti lain'}. Perlu diuji, belum menjadi kesimpulan.`, source: 'Catatan pemeriksaan Anda' }) }
}

export function submitRequest(s: Casework, caseId: string, requestId: string): Outcome {
  const r = REQUESTS.find((x) => x.id === requestId && x.caseId === caseId)
  if (!r) return { ok: false, error: 'Permintaan tidak dikenal.' }
  if (requestState(s, r) !== 'tersedia') return { ok: false, error: 'Permintaan ini sudah diajukan.' }
  if (s.day + r.days > s.dayMax) return { ok: false, error: 'Hasilnya tidak akan tiba sebelum akhir bab.' }
  const out = edit(s, caseId, (p) => bump({ ...p, requests: { ...p.requests, [r.id]: { readyDay: s.day + r.days } } }, 'investigation'), { energy: r.energy, budget: r.budget })
  return out.ok ? { ...out, message: `Hasil diperkirakan tiba pada hari ${s.day + r.days}.` } : out
}

/** Next day: energy recovers and requests that are due deliver their results as developments. */
export function endDay(s: Casework): Outcome {
  if (s.day >= s.dayMax) return { ok: false, error: 'Ini hari terakhir bab. Penutupan bab dibangun pada Tahap 5.' }
  let next: Casework = { ...s, day: s.day + 1, energy: s.energyMax, cases: { ...s.cases } }
  const arrived: string[] = []
  for (const r of REQUESTS) {
    const q = next.cases[r.caseId]?.requests[r.id]
    if (!q || q.readyDay !== next.day) continue
    const p = next.cases[r.caseId]
    if (r.reveals && !p.found.includes(r.reveals)) next.cases[r.caseId] = { ...p, found: [...p.found, r.reveals] }
    const kind: NotificationKind = r.kind === 'forensik' ? 'forensic_report' : r.reveals ? 'new_evidence' : 'lead'
    next = addLog(next, { caseId: r.caseId, kind, title: `Hasil: ${r.title}`, body: r.result ?? 'Hasil diterima.', source: r.via })
    arrived.push(r.title)
  }
  return { ok: true, state: next, message: arrived.length ? `Hasil tiba: ${arrived.join('; ')}.` : 'Tidak ada hasil baru hari ini.' }
}

export function addLink(s: Casework, caseId: string, link: EvidenceLink): Outcome {
  const p = progressOf(s, caseId)
  if (link.from === link.to) return { ok: false, error: 'Pilih dua bukti yang berbeda.' }
  if (!LINK_TYPES.includes(link.type)) return { ok: false, error: 'Jenis hubungan tidak dikenal.' }
  if (![link.from, link.to].every((id) => p.examined.includes(id))) return { ok: false, error: 'Kedua bukti harus sudah diperiksa.' }
  if (p.links.some((l) => (l.from === link.from && l.to === link.to) || (l.from === link.to && l.to === link.from))) return { ok: false, error: 'Kedua bukti ini sudah punya catatan hubungan.' }
  return edit(s, caseId, (x) => ({ ...x, links: [...x.links, link] }))
}

export const removeLink = (s: Casework, caseId: string, link: EvidenceLink): Outcome =>
  edit(s, caseId, (x) => ({ ...x, links: x.links.filter((l) => !(l.from === link.from && l.to === link.to)) }))

export function assess(s: Casework, caseId: string, item: string, a: Assessment): Outcome {
  if (!(EVALUATION_ITEMS as readonly string[]).includes(item) || !ASSESSMENTS.includes(a)) return { ok: false, error: 'Penilaian tidak dikenal.' }
  return edit(s, caseId, (p) => (p.status === 'prosecution_preparation' ? 'Keputusan sudah diambil; ubah keputusan untuk menilai ulang.' : { ...p, assessment: { ...p.assessment, [item]: a } }))
}

/** What the decision does to the case. Procedural only: no decision states or implies guilt. */
const EFFECT: Record<DecisionId, { status: CaseStatus; outcome?: CaseOutcome; title: string; body: string }> = {
  lanjut: { status: 'prosecution_preparation', title: 'Persiapan penuntutan dimulai', body: 'Anda memutuskan melanjutkan. Susun draf dakwaan dari bukti yang Anda pilih, termasuk tanggapan atas bukti yang meringankan.' },
  lengkapi: { status: 'investigation', title: 'Permintaan kelengkapan dicatat', body: 'Perkara kembali ke pengembangan investigasi sampai kelengkapan yang Anda minta tersedia.' },
  kembalikan: { status: 'investigation', title: 'Pengembalian berkas dicatat', body: 'Berkas kembali ke penyidik melalui mekanisme yang berlaku. Perkara kembali ke pengembangan investigasi.' },
  hentikan: { status: 'resolved', outcome: 'tidak_dilanjutkan', title: 'Penuntutan tidak dilanjutkan', body: 'Anda menilai syarat hukum tidak terpenuhi. Perkara dicatat selesai; keputusan ini sah dan dihitung sebagai penyelesaian.' },
  lain: { status: 'resolved', outcome: 'mekanisme_lain', title: 'Mekanisme penyelesaian lain dipilih', body: 'Perkara dicatat selesai melalui mekanisme lain. Syarat kelayakannya belum dimodelkan dalam prototipe.' },
}

export function decide(s: Casework, caseId: string, decision: DecisionId): Outcome {
  if (!DECISIONS.some((d) => d.id === decision)) return { ok: false, error: 'Keputusan tidak dikenal.' }
  const e = EFFECT[decision]
  const out = edit(s, caseId, (p) => {
    const missing = EVALUATION_ITEMS.filter((i) => !p.assessment[i]).length
    if (missing) return `Nilai dulu ${missing} aspek evaluasi yang tersisa.`
    // Going back to the investigation clears the earlier decision so the evaluation can be redone.
    return { ...p, status: e.status, outcome: e.outcome ?? null, decision: e.status === 'investigation' ? null : decision, chosen: decision === 'lanjut' ? p.chosen : [] }
  })
  return out.ok ? { ok: true, state: addLog(out.state, { caseId, kind: 'office', title: e.title, body: e.body, source: 'Keputusan Anda' }), message: e.title } : out
}

/** Toggles a piece of evidence in the indictment draft (only after deciding to continue). */
export function toggleChosen(s: Casework, caseId: string, evidenceId: string): Outcome {
  if (!evidenceFor(s, caseId).some((e) => e.id === evidenceId)) return { ok: false, error: 'Bukti ini belum tersedia.' }
  return edit(s, caseId, (p) => (p.status !== 'prosecution_preparation' ? 'Pilih bukti setelah memutuskan melanjutkan penuntutan.' : { ...p, chosen: p.chosen.includes(evidenceId) ? p.chosen.filter((x) => x !== evidenceId) : [...p.chosen, evidenceId] }))
}

// ── Reading saved data: every field is checked, unknown ids are dropped, nothing is trusted. ──

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const int = (v: unknown, min: number, max: number) => (Number.isInteger(v) && (v as number) >= min && (v as number) <= max ? (v as number) : null)
const ids = (v: unknown, allowed: (id: string) => boolean) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && allowed(x)))] : [])

function readProgress(caseId: string, v: unknown, fallback: CaseProgress): CaseProgress {
  if (!isObj(v)) return fallback
  const evidence = new Set(EVIDENCE.filter((e) => e.caseId === caseId).map((e) => e.id))
  const witnesses = WITNESSES.filter((w) => w.caseId === caseId)
  const requests = isObj(v.requests) ? v.requests : {}
  const assessment = isObj(v.assessment) ? v.assessment : {}
  return {
    status: ORDER.includes(v.status as CaseStatus) ? (v.status as CaseStatus) : fallback.status,
    outcome: typeof v.outcome === 'string' && Object.values(EFFECT).some((e) => e.outcome === v.outcome) ? (v.outcome as CaseOutcome) : null,
    examined: ids(v.examined, (x) => evidence.has(x)),
    found: ids(v.found, (x) => evidence.has(x)),
    asked: ids(v.asked, (x) => { const [w, i] = x.split('#'); return witnesses.some((y) => y.id === w && y.interview[Number(i)] !== undefined) }),
    requests: Object.fromEntries(REQUESTS.filter((r) => r.caseId === caseId && isObj(requests[r.id]) && int((requests[r.id] as Record<string, unknown>).readyDay, 1, 999) !== null)
      .map((r) => [r.id, { readyDay: (requests[r.id] as { readyDay: number }).readyDay }])),
    links: Array.isArray(v.links) ? v.links.filter((l): l is EvidenceLink => isObj(l) && evidence.has(l.from as string) && evidence.has(l.to as string) && l.from !== l.to && LINK_TYPES.includes(l.type as EvidenceLinkType)) : [],
    assessment: Object.fromEntries(EVALUATION_ITEMS.filter((i) => ASSESSMENTS.includes(assessment[i] as Assessment)).map((i) => [i, assessment[i] as Assessment])),
    decision: DECISIONS.some((d) => d.id === v.decision) ? (v.decision as DecisionId) : null,
    chosen: ids(v.chosen, (x) => evidence.has(x)),
  }
}

/** Saved casework, cleaned. Null when it is not casework at all (the caller then starts fresh). */
export function normalizeCasework(v: unknown): Casework | null {
  if (!isObj(v) || v.version !== 1) return null
  const dayMax = int(v.dayMax, 1, 999)
  const energyMax = int(v.energyMax, 1, 999)
  if (dayMax === null || energyMax === null) return null
  const day = int(v.day, 1, dayMax)
  const energy = int(v.energy, 0, energyMax)
  const budget = int(v.budget, 0, Number.MAX_SAFE_INTEGER)
  if (day === null || energy === null || budget === null) return null
  const start = initialCasework()
  const cases = isObj(v.cases) ? v.cases : {}
  const log = Array.isArray(v.log) ? v.log.filter((d): d is Development => isObj(d) && typeof d.id === 'string' && Number.isInteger(d.day) && typeof d.caseId === 'string' && typeof d.kind === 'string' && typeof d.title === 'string' && typeof d.body === 'string' && typeof d.source === 'string') : []
  return { version: 1, day, dayMax, energy, energyMax, budget, cases: Object.fromEntries(CASE_INDEX.map((c) => [c.id, readProgress(c.id, cases[c.id], start.cases[c.id])])), log }
}
