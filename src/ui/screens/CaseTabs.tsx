import { useState, type ReactNode } from 'react'
import {
  ADMISSIBILITY_LABEL, AUTHENTICITY_LABEL, CASE_DETAILS, caseEvidence, caseRequests, caseWitnesses, EVIDENCE_TYPE_LABEL, LINK_LABEL, RATING_LABEL,
  REQUEST_KIND_LABEL, ROLE_LABEL, TOPIC_LABEL,
} from '../../data/mock/caseFiles'
import { CATEGORY_LABEL, type CaseIndexEntry } from '../../data/mock/cases'
import { MOCK_NOTIFICATIONS } from '../../data/mock/notifications'
import { formatRupiah } from '../../data/mock/player'
import type { EvidenceLink, EvidenceLinkType, InvestigationRequest, Person } from '../../types/game'
import { Badge, type Tone } from '../components/Badge'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { DocumentSheet } from '../components/DocumentSheet'
import { EmptyState } from '../components/EmptyState'
import { Icon } from '../components/Icon'
import { PrototypeTag } from '../components/PrototypeTag'
import { Stamp } from '../components/Stamp'
import { useToast } from '../components/toastContext'
import { CHOICE_CLASS as pick } from '../components/linkStyle'

// Case tabs for Batch 2 Phase 3. Mock data only.
// shortcut: board links, asked questions and submitted requests live in component state and reset on tab change; persist them when the case engine lands (Tahap 4–5).

export const Note = ({ children }: { children: ReactNode }) => (
  <div role="note" className="mb-6 flex gap-3 rounded border border-line bg-paper px-4 py-3 text-sm text-ink">
    <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-brass-dark" />
    <p>{children}</p>
  </div>
)


function PersonRows({ p }: { p: Person }) {
  return <>{[p.name, p.age ? `${p.age} tahun` : '', p.occupation, p.address, p.note].filter(Boolean).join(' · ')}</>
}

/** Berkas Perkara: the received file as an in-world document. */
export function CaseFileTab({ c }: { c: CaseIndexEntry }) {
  const d = CASE_DETAILS[c.id]
  if (!d) return <EmptyState icon="document" title="Berkas belum tersedia" message="Isi berkas perkara ini belum dimuat." />
  return (
    <DocumentSheet
      docType="RINGKASAN BERKAS PERKARA" number={c.number} date={d.receivedDate} caseRef={c.title}
      fields={[{ label: 'Asal berkas', value: d.receivedFrom }, { label: 'Diterima', value: d.receivedDate }, { label: 'Kategori', value: CATEGORY_LABEL[c.category] }]}
      stamp={<Stamp>Rahasia</Stamp>}
    >
      <h2 className="font-bold">I. Para pihak</h2>
      <p><span className="font-semibold">Tersangka:</span> <PersonRows p={d.suspect} /></p>
      <p><span className="font-semibold">Korban:</span> <PersonRows p={d.victim} /></p>
      <h2 className="pt-2 font-bold">II. Uraian singkat</h2>
      <p>{c.summary}</p>
      <h2 className="pt-2 font-bold">III. Kronologi</h2>
      <ol className="space-y-1.5 font-sans text-sm">
        {d.timeline.map((t) => (
          <li key={t.date + t.event} className="grid grid-cols-[6.5rem_1fr] gap-2">
            <span className="font-semibold tabular-nums">{t.date}</span>
            <span>{t.event}{t.source && <span className="text-ink-soft"> ({t.source})</span>}</span>
          </li>
        ))}
      </ol>
      <h2 className="pt-2 font-bold">IV. Kelengkapan</h2>
      <p>{caseEvidence(c.id).length} barang bukti dan dokumen; {caseWitnesses(c.id).length} orang yang dapat dimintai keterangan.</p>
      <h2 className="pt-2 font-bold">V. Rujukan hukum</h2>
      <ul className="list-disc pl-5">{d.legalReferences.map((r) => <li key={r}>{r}</li>)}</ul>
    </DocumentSheet>
  )
}

const AUTH_TONE: Record<string, Tone> = { terverifikasi: 'success', belum_diverifikasi: 'neutral', diragukan: 'warning' }

/** Papan Bukti (GDD §6): evidence attributes plus player link notes. */
export function EvidenceBoardTab({ c }: { c: CaseIndexEntry }) {
  const evidence = caseEvidence(c.id)
  const [selected, setSelected] = useState(evidence[0]?.id)
  const [links, setLinks] = useState<EvidenceLink[]>([])
  const [to, setTo] = useState('')
  const [type, setType] = useState<EvidenceLinkType>('supports')
  const e = evidence.find((x) => x.id === selected)
  const title = (id: string) => evidence.find((x) => x.id === id)?.title ?? id
  if (!e) return <EmptyState icon="folder" title="Belum ada bukti" message="Bukti untuk perkara ini belum dimuat." />
  const others = evidence.filter((x) => x.id !== e.id)
  const target = others.some((x) => x.id === to) ? to : others[0]?.id ?? ''

  const add = () => {
    if (!target || links.some((l) => l.from === e.id && l.to === target)) return
    setLinks([...links, { from: e.id, to: target, type }])
  }
  const attrs: [string, ReactNode][] = [
    ['Jenis', EVIDENCE_TYPE_LABEL[e.type]],
    ['Sumber', e.source],
    ['Keandalan', RATING_LABEL[e.reliability]],
    ['Relevansi', RATING_LABEL[e.relevance]],
    ['Keaslian', <Badge key="auth" tone={AUTH_TONE[e.authenticity]}>{AUTHENTICITY_LABEL[e.authenticity]}</Badge>],
    ['Nilai meringankan', e.exculpatory ? <Badge key="exc" tone="info">Ya</Badge> : 'Tidak'],
    ['Status keabsahan', ADMISSIBILITY_LABEL[e.admissibility]],
  ]

  return (
    <>
      <Note>Hubungan antarbukti adalah catatan kerja Anda, bukan pembuktian otomatis atas kesalahan tersangka. Bukti yang meringankan tetap harus dinilai.</Note>
      <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <Card title={`Bukti (${evidence.length})`}>
          <ul className="space-y-2">
            {evidence.map((x) => (
              <li key={x.id}>
                <button type="button" aria-pressed={x.id === e.id} onClick={() => setSelected(x.id)} className={pick(x.id === e.id)}>
                  <span className="block text-xs text-ink-soft">{x.id.toUpperCase()} · {EVIDENCE_TYPE_LABEL[x.type]}</span>
                  <span className="block font-medium">{x.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-6">
          <Card title={e.title} actions={e.exculpatory ? <Badge tone="info">Meringankan</Badge> : undefined}>
            <p className="text-sm text-ink">{e.description}</p>
            <dl className="mt-4 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
              {attrs.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 border-b border-line py-1">
                  <dt className="text-ink-soft">{k}</dt>
                  <dd className="text-right text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="font-medium text-ink">Fakta pendukung</p>
                {e.supportingFacts.length ? <ul className="mt-1 list-disc pl-5 text-ink-soft">{e.supportingFacts.map((f) => <li key={f}>{f}</li>)}</ul> : <p className="mt-1 text-ink-soft">—</p>}
              </div>
              <div>
                <p className="font-medium text-ink">Fakta yang bertentangan</p>
                {e.contradictingFacts.length ? <ul className="mt-1 list-disc pl-5 text-ink-soft">{e.contradictingFacts.map((f) => <li key={f}>{f}</li>)}</ul> : <p className="mt-1 text-ink-soft">—</p>}
              </div>
            </div>
            <p className="mt-4 text-sm font-medium text-ink">Rantai penguasaan</p>
            <ol className="mt-1 list-decimal pl-5 text-sm text-ink-soft">{e.chainOfCustody.map((s) => <li key={s}>{s}</li>)}</ol>
          </Card>

          <Card title="Catatan hubungan" actions={<PrototypeTag note="Catatan belum tersimpan" />}>
            {others.length > 0 && (
              <div className="flex flex-wrap items-end gap-3 text-sm">
                <label className="flex flex-col gap-1">
                  <span className="text-ink-soft">Hubungan</span>
                  <select value={type} onChange={(ev) => setType(ev.target.value as EvidenceLinkType)} className="rounded border border-line bg-paper px-2 py-1.5 text-ink">
                    {Object.entries(LINK_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </label>
                <label className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="text-ink-soft">Terhadap bukti</span>
                  <select value={target} onChange={(ev) => setTo(ev.target.value)} className="w-full rounded border border-line bg-paper px-2 py-1.5 text-ink">
                    {others.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
                  </select>
                </label>
                <Button size="sm" variant="primary" onClick={add}>Tambah catatan</Button>
              </div>
            )}
            {links.length === 0
              ? <p className="mt-4 text-sm text-ink-soft">Belum ada catatan hubungan.</p>
              : (
                <ul className="mt-4 divide-y divide-line text-sm">
                  {links.map((l) => (
                    <li key={l.from + l.to} className="flex flex-wrap items-center justify-between gap-2 py-2">
                      <span className="min-w-0 text-ink">{title(l.from)} <Badge tone="brass">{LINK_LABEL[l.type]}</Badge> {title(l.to)}</span>
                      <Button size="sm" variant="ghost" onClick={() => setLinks(links.filter((x) => x !== l))}>Hapus</Button>
                    </li>
                  ))}
                </ul>
              )}
          </Card>
        </div>
      </div>
    </>
  )
}

/** Pemeriksaan Saksi (GDD §7.1): prepared questions by topic; answers may open contradictions. */
export function InterviewTab({ c }: { c: CaseIndexEntry }) {
  const witnesses = caseWitnesses(c.id)
  const [selected, setSelected] = useState(witnesses[0]?.id)
  const [asked, setAsked] = useState<Record<string, number[]>>({})
  const w = witnesses.find((x) => x.id === selected)
  if (!w) return <EmptyState icon="career" title="Belum ada saksi" message="Daftar orang yang dapat diperiksa belum dimuat." />
  const done = asked[w.id] ?? []
  const evidenceTitle = (id: string) => caseEvidence(c.id).find((e) => e.id === id)?.title ?? id

  return (
    <>
      <Note>Pilih pertanyaan berdasarkan dasar pemeriksaan. Jawaban dapat membuka informasi baru atau kontradiksi yang masih perlu Anda uji.</Note>
      <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <Card title={`Daftar pemeriksaan (${witnesses.length})`}>
          <ul className="space-y-2">
            {witnesses.map((x) => (
              <li key={x.id}>
                <button type="button" aria-pressed={x.id === w.id} onClick={() => setSelected(x.id)} className={pick(x.id === w.id)}>
                  <span className="block text-xs text-ink-soft">{ROLE_LABEL[x.role]}</span>
                  <span className="block font-medium">{x.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-6">
          <Card title={w.name} actions={<Badge tone={w.role === 'tersangka' ? 'warning' : 'neutral'}>{ROLE_LABEL[w.role]}</Badge>}>
            <p className="text-sm text-ink-soft">{[w.age ? `${w.age} tahun` : '', w.occupation, w.relationToSuspect && `Hubungan dengan tersangka: ${w.relationToSuspect}`, w.note].filter(Boolean).join(' · ')}</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {w.interview.map((q, i) => (
                <li key={i}>
                  <button type="button" disabled={done.includes(i)} onClick={() => setAsked({ ...asked, [w.id]: [...done, i] })} className={`${pick(false)} disabled:cursor-default disabled:opacity-60`}>
                    <span className="block text-xs text-ink-soft">{TOPIC_LABEL[q.topic]}</span>
                    <span className="block">{q.question}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Catatan pemeriksaan" actions={<PrototypeTag note="Catatan belum tersimpan" />}>
            {done.length === 0
              ? <p className="text-sm text-ink-soft">Belum ada pertanyaan yang diajukan.</p>
              : (
                <ol className="space-y-4 text-sm">
                  {done.map((i) => {
                    const q = w.interview[i]
                    return (
                      <li key={i}>
                        <p className="font-medium text-ink">T: {q.question}</p>
                        <p className="mt-1 font-serif text-ink">J: {q.answer}</p>
                        {q.contradicts && (
                          <p className="mt-2 flex gap-2 rounded border border-warning/40 bg-warning/10 px-3 py-2 text-ink">
                            <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                            <span>Kemungkinan kontradiksi dengan bukti <strong>{evidenceTitle(q.contradicts)}</strong>. Perlu diuji, belum menjadi kesimpulan.</span>
                          </p>
                        )}
                      </li>
                    )
                  })}
                </ol>
              )}
          </Card>
        </div>
      </div>
    </>
  )
}

const REQUEST_STATUS: Record<InvestigationRequest['status'], { label: string; tone: Tone }> = {
  tersedia: { label: 'Dapat diajukan', tone: 'neutral' }, diproses: { label: 'Diproses', tone: 'info' }, selesai: { label: 'Selesai', tone: 'success' },
}

/** Pusat Investigasi (GDD §7.2–7.3): requests with cost and duration, plus case developments. */
export function InvestigationTab({ c }: { c: CaseIndexEntry }) {
  const toast = useToast()
  const [submitted, setSubmitted] = useState<string[]>([])
  const requests = caseRequests(c.id).map((r) => (submitted.includes(r.id) ? { ...r, status: 'diproses' as const } : r))
  const developments = MOCK_NOTIFICATIONS.filter((n) => n.caseId === c.id)

  const submit = (r: InvestigationRequest) => {
    setSubmitted([...submitted, r.id])
    toast({ title: 'Permintaan diajukan', message: `${r.title}. Hasil diperkirakan dalam ${r.days} hari. Prototipe: sumber daya belum dikurangi.`, tone: 'info' })
  }

  return (
    <>
      <Note>Setiap permintaan memakai energi, anggaran, dan waktu, serta harus diajukan melalui jalur yang sesuai kewenangan. Hasilnya tetap harus Anda nilai sebelum dipakai.</Note>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card title="Permintaan pemeriksaan">
          <ul className="space-y-3">
            {requests.map((r) => {
              const s = REQUEST_STATUS[r.status]
              return (
                <li key={r.id} className="rounded border border-line bg-beige/40 p-4 text-sm">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
                    <span>{REQUEST_KIND_LABEL[r.kind]}</span>
                    <Badge tone={s.tone}>{s.label}</Badge>
                  </div>
                  <h3 className="mt-2 font-serif text-base text-ink">{r.title}</h3>
                  <p className="mt-1 text-ink-soft">{r.detail}</p>
                  <p className="mt-1 text-ink-soft">Melalui: {r.via}</p>
                  {r.result && <p className="mt-3 rounded border border-line bg-paper px-3 py-2 font-serif text-ink"><span className="font-sans font-medium">Hasil:</span> {r.result}</p>}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="tabular-nums text-ink-soft">Energi {r.energy} · {r.budget ? formatRupiah(r.budget) : 'Tanpa biaya'} · {r.days} hari</span>
                    {r.status === 'tersedia' && <Button size="sm" variant="primary" onClick={() => submit(r)}>Ajukan</Button>}
                  </div>
                </li>
              )
            })}
          </ul>
        </Card>

        <Card title="Perkembangan perkara">
          {developments.length === 0
            ? <p className="text-sm text-ink-soft">Belum ada perkembangan baru.</p>
            : (
              <ul className="space-y-3 text-sm">
                {developments.map((n) => (
                  <li key={n.id}>
                    <p className="font-medium text-ink">{n.title}</p>
                    <p className="text-ink">{n.body}</p>
                    <p className="text-xs text-ink-soft">{n.source} · {n.date}</p>
                  </li>
                ))}
              </ul>
            )}
        </Card>
      </div>
    </>
  )
}
