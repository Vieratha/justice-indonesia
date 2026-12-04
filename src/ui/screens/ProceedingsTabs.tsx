import { useState } from 'react'
import { CASE_DETAILS } from '../../data/mock/caseFiles'
import { assess as assessItem, decide, evidenceFor, isClosed, progressOf, toggleChosen } from '../../state/casework'
import { useCasework } from '../caseworkContext'
import type { CaseIndexEntry } from '../../data/mock/cases'
import {
  ASSESSMENT_LABEL, COURT_CRITERIA, COURT_ROLES, COURT_STAGES, DECISIONS, EVALUATION_ITEMS, OUTCOME_LABEL, SAMPLE_EVALUATION,
  type Assessment, type DecisionId,
} from '../../data/mock/proceedings'
import type { Profession } from '../../state/character'
import type { Rating } from '../../types/game'
import { Badge, type Tone } from '../components/Badge'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { DocumentSheet } from '../components/DocumentSheet'
import { EmptyState } from '../components/EmptyState'
import { CHOICE_CLASS as pick } from '../components/linkStyle'
import { PrototypeTag } from '../components/PrototypeTag'
import { Stamp } from '../components/Stamp'
import { Note } from './CaseTabs'

// Case tabs for Batch 2 Phase 4: indictment, courtroom, verdict.
// Tahap 4: evaluation, decision and the indictment draft run on the case engine (state/casework.ts) and are saved.
// Courtroom and verdict are still layout prototypes.

type Props = { c: CaseIndexEntry; profession: Profession }

const ASSESS_TONE: Record<Assessment, string> = { memadai: 'border-success bg-success/10', kaji: 'border-warning bg-warning/10', masalah: 'border-burgundy bg-burgundy/10' }

/** Penyusunan Dakwaan (GDD §9): the player's own evaluation, then a decision. Nothing is concluded for them. */
export function IndictmentTab({ c, profession }: Props) {
  const { work, act } = useCasework()
  const [pending, setPending] = useState<DecisionId | null>(null)
  if (profession !== 'jaksa') {
    return <EmptyState icon="document" title="Bagian ini milik penuntut umum" message="Penyusunan dakwaan adalah tugas penuntut umum. Tampilan bagian ini untuk Advokat dirancang pada Tahap 6." />
  }
  const p = progressOf(work, c.id)
  const assess = p.assessment
  const decision = p.decision
  const evidence = evidenceFor(work, c.id)
  const d = CASE_DETAILS[c.id]
  const rated = EVALUATION_ITEMS.filter((i) => assess[i]).length
  const notMet = EVALUATION_ITEMS.filter((i) => assess[i] === 'masalah')
  const selected = evidence.filter((e) => p.chosen.includes(e.id))
  const exculpatory = evidence.filter((e) => e.exculpatory)
  const unexamined = evidence.filter((e) => !p.examined.includes(e.id))
  const choice = pending ?? decision
  const frozen = p.status === 'prosecution_preparation' || isClosed(p.status)
  const apply = () => { if (pending && act((st) => decide(st, c.id, pending))) setPending(null) }

  return (
    <>
      <Note>Penilaian dan keputusan sepenuhnya milik Anda. Sistem tidak menyimpulkan tersangka bersalah dan tidak menyarankan keputusan tertentu.</Note>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Evaluasi berkas" actions={<span className="text-xs text-ink-soft tabular-nums">{rated} dari {EVALUATION_ITEMS.length} dinilai</span>}>
          <ul className="space-y-3">
            {EVALUATION_ITEMS.map((item) => (
              <li key={item}>
                <fieldset>
                  <legend className="mb-1 text-sm font-medium text-ink">{item}</legend>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(ASSESSMENT_LABEL) as Assessment[]).map((a) => (
                      <label key={a} className={`cursor-pointer rounded border px-2.5 py-1 text-xs text-ink has-focus-visible:outline-2 has-focus-visible:outline-brass-dark ${assess[item] === a ? ASSESS_TONE[a] : 'border-line bg-paper hover:bg-beige/60'}`}>
                        <input type="radio" name={`assess-${item}`} className="sr-only" disabled={frozen} checked={assess[item] === a} onChange={() => act((st) => assessItem(st, c.id, item, a))} />
                        {ASSESSMENT_LABEL[a]}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Keputusan" actions={decision ? <Badge tone="brass">Ditetapkan</Badge> : undefined}>
          <fieldset className="space-y-2">
            <legend className="sr-only">Pilih keputusan</legend>
            {DECISIONS.map((o) => (
              <label key={o.id} className={`${pick(choice === o.id)} flex cursor-pointer items-start gap-2 has-focus-visible:outline-2 has-focus-visible:outline-brass-dark`}>
                <input type="radio" name="decision" className="mt-1 accent-brass-dark" disabled={isClosed(p.status)} checked={choice === o.id} onChange={() => setPending(o.id)} />
                <span>{o.label}</span>
              </label>
            ))}
          </fieldset>
          {choice && rated < EVALUATION_ITEMS.length && <p className="mt-3 text-sm text-warning">Masih ada {EVALUATION_ITEMS.length - rated} aspek yang belum Anda nilai.</p>}
          {choice === 'lanjut' && notMet.length > 0 && <p className="mt-3 text-sm text-burgundy">Anda menilai aspek berikut bermasalah: {notMet.join(', ')}.</p>}
          {pending && unexamined.length > 0 && <p className="mt-3 text-sm text-warning">{unexamined.length} bukti belum Anda periksa{unexamined.some((e) => e.exculpatory) ? ', termasuk bukti yang meringankan' : ''}.</p>}
          {pending && pending !== decision && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
              <span className="text-sm text-ink-soft">{pending === 'hentikan' || pending === 'lain' ? 'Keputusan ini menutup perkara dan tidak dapat diubah.' : 'Keputusan dapat ditinjau ulang kemudian.'}</span>
              <Button size="sm" variant="primary" onClick={apply}>Tetapkan keputusan</Button>
            </div>
          )}
          {isClosed(p.status) && <p className="mt-3 text-sm text-ink-soft">Perkara selesai melalui keputusan ini dan tercatat di Arsip Perkara.</p>}
        </Card>
      </div>

      {decision === 'lanjut' && p.status === 'prosecution_preparation' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
          <Card title="Bukti yang diajukan">
            <ul className="space-y-2 text-sm">
              {evidence.map((e) => (
                <li key={e.id}>
                  <label className="flex cursor-pointer items-start gap-2 text-ink">
                    <input type="checkbox" className="mt-1 accent-brass-dark" checked={p.chosen.includes(e.id)} onChange={() => act((st) => toggleChosen(st, c.id, e.id))} />
                    <span>{e.title}{e.exculpatory && <> <Badge tone="info">Meringankan</Badge></>}</span>
                  </label>
                </li>
              ))}
            </ul>
          </Card>
          <DocumentSheet docType="DRAF DAKWAAN" number={`${c.number}/DRAF`} date="—" caseRef={c.title} stamp={<Stamp tone="brass">Draf</Stamp>}
            fields={[{ label: 'Tersangka', value: d ? `${d.suspect.name}${d.suspect.occupation ? `, ${d.suspect.occupation}` : ''}` : '—' }]}>
            <h2 className="font-bold">I. Uraian perbuatan</h2>
            {selected.length === 0
              ? <p className="text-ink-soft">Pilih bukti untuk menyusun uraian.</p>
              : <ul className="list-disc pl-5">{selected.flatMap((e) => e.supportingFacts.map((f) => <li key={e.id + f}>{f}</li>))}</ul>}
            <h2 className="pt-2 font-bold">II. Bukti yang diajukan</h2>
            {selected.length === 0 ? <p className="text-ink-soft">—</p> : <ol className="list-decimal pl-5">{selected.map((e) => <li key={e.id}>{e.title}</li>)}</ol>}
            <h2 className="pt-2 font-bold">III. Bukti meringankan yang perlu ditanggapi</h2>
            {exculpatory.length === 0 ? <p>Tidak ada.</p> : <ul className="list-disc pl-5">{exculpatory.map((e) => <li key={e.id}>{e.title}: {e.contradictingFacts.join(' ')}</li>)}</ul>}
            <h2 className="pt-2 font-bold">IV. Rujukan hukum</h2>
            <ul className="list-disc pl-5">{(d?.legalReferences ?? ['Menunggu verifikasi.']).map((r) => <li key={r}>{r}</li>)}</ul>
          </DocumentSheet>
        </div>
      )}
    </>
  )
}

/** Persidangan (GDD §10). Role-driven: the screen reads COURT_ROLES[profession], so Advokat plugs in at Tahap 6. */
export function CourtTab({ c, profession }: Props) {
  const [stage, setStage] = useState(0)
  const role = COURT_ROLES[profession]

  return (
    <>
      {c.status !== 'court' && <Note>Perkara ini belum masuk tahap persidangan. Tampilan berikut adalah pratinjau alur sidang.</Note>}
      <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <Card title="Tahapan sidang">
          <ol className="space-y-2">
            {COURT_STAGES.map((s, i) => (
              <li key={s}>
                <button type="button" aria-current={i === stage ? 'step' : undefined} onClick={() => setStage(i)} className={pick(i === stage)}>
                  <span className="mr-2 tabular-nums text-ink-soft">{i + 1}.</span>{s}
                </button>
              </li>
            ))}
          </ol>
        </Card>

        <div className="space-y-6">
          <Card title={COURT_STAGES[stage]} actions={<Badge tone="brass">{role.role}</Badge>}>
            <p className="text-sm text-ink-soft">Tahap {stage + 1} dari {COURT_STAGES.length}.</p>
            {role.ready
              ? (
                <>
                  <p className="mt-4 text-sm font-medium text-ink">Tindakan Anda</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {role.actions.map((a) => <Button key={a} size="sm" disabled>{a}</Button>)}
                  </div>
                  <p className="mt-3 flex items-center gap-2 text-xs text-ink-soft"><PrototypeTag /> Mekanisme persidangan dibangun pada Tahap 4.</p>
                </>
              )
              : <p className="mt-4 text-sm text-ink">Peran {role.role.toLowerCase()} dalam persidangan dirancang pada Tahap 6.</p>}
            <div className="mt-6 flex justify-between gap-2">
              <Button size="sm" variant="ghost" disabled={stage === 0} onClick={() => setStage(stage - 1)}>← Sebelumnya</Button>
              <Button size="sm" variant="ghost" disabled={stage === COURT_STAGES.length - 1} onClick={() => setStage(stage + 1)}>Berikutnya →</Button>
            </div>
          </Card>

          <Card title="Aspek penilaian">
            <ul className="flex flex-wrap gap-2">{COURT_CRITERIA.map((k) => <li key={k}><Badge>{k}</Badge></li>)}</ul>
            <p className="mt-3 text-xs text-ink-soft">Setiap aspek dinilai terpisah dan tidak digabung menjadi satu skor. Statistik Integritas tidak memengaruhi penilaian ini.</p>
          </Card>
        </div>
      </div>
    </>
  )
}

const RATING_TONE: Record<Rating, Tone> = { tinggi: 'success', sedang: 'warning', rendah: 'danger' }
const RATING_TEXT: Record<Rating, string> = { tinggi: 'Baik', sedang: 'Cukup', rendah: 'Kurang' }

/** Putusan & Evaluasi (GDD §11.3, §3.5). No case is decided yet; a labelled sample shows the layout. */
export function VerdictTab() {
  const s = SAMPLE_EVALUATION
  return (
    <>
      <EmptyState icon="scale" title="Perkara belum diputus" message="Hasil perkara ditentukan oleh fakta, hukum, prosedur, dan penilaian pengadilan, bukan oleh satu angka. Evaluasi muncul di sini setelah perkara selesai." />
      <Card className="mt-6" title="Contoh lembar evaluasi" actions={<PrototypeTag note="Contoh tampilan, bukan hasil perkara ini" />}>
        <p className="text-sm font-medium text-ink">Kemungkinan hasil</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {Object.entries(OUTCOME_LABEL).map(([k, v]) => <li key={k}><Badge tone={k === s.outcome ? 'brass' : 'neutral'}>{v}</Badge></li>)}
        </ul>

        <p className="mt-6 text-sm font-medium text-ink">Penilaian tindakan Anda</p>
        <ul className="mt-2 divide-y divide-line text-sm">
          {s.criteria.map((k) => (
            <li key={k.name} className="flex flex-wrap items-start justify-between gap-2 py-2">
              <span className="min-w-0 flex-1">
                <span className="block text-ink">{k.name}</span>
                <span className="block text-ink-soft">{k.note}</span>
              </span>
              <Badge tone={RATING_TONE[k.rating]}>{RATING_TEXT[k.rating]}</Badge>
            </li>
          ))}
        </ul>

        <p className="mt-6 text-sm font-medium text-ink">Tinjauan keputusan</p>
        <p className="mt-1 font-serif text-ink">{s.decisionReview}</p>

        <p className="mt-6 text-sm font-medium text-ink">Konsekuensi</p>
        <ul className="mt-1 list-disc pl-5 text-sm text-ink">{s.consequences.map((k) => <li key={k.kind}><span className="font-medium">{k.kind}:</span> {k.text}</li>)}</ul>
      </Card>
    </>
  )
}
