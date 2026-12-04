// Self-check for state/casework.ts (no test framework, no new dependency).
// Run: node src/state/casework.selfcheck.ts

const fail = (msg: string) => { throw new Error(msg) }
const assert = {
  ok: (v: unknown, msg = 'expected truthy') => { if (!v) fail(msg) },
  equal: (a: unknown, b: unknown, msg = '') => { if (a !== b) fail(`${msg} expected ${String(b)}, got ${String(a)}`) },
  deepEqual: (a: unknown, b: unknown, msg = '') => { if (JSON.stringify(a) !== JSON.stringify(b)) fail(`${msg} expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`) },
}
const W = await import('./casework.ts')
const { EVALUATION_ITEMS } = await import('../data/mock/proceedings.ts')
const K = await import('../data/mock/cases.ts')
const H = await import('../data/mock/chapter.ts')
type S = ReturnType<typeof W.initialCasework>
type O = ReturnType<typeof W.endDay>

let n = 0
const check = (name: string, fn: () => void) => { fn(); n++; console.log(`ok  ${name}`) }
const okState = (o: O): S => { if (!o.ok) fail(`unexpected error: ${o.error}`); return (o as { state: S }).state }
const errOf = (o: O) => (o.ok ? fail('expected an error') : o.error) as string

check('new game: seeded resources, statuses and requests', () => {
  const s = W.initialCasework()
  assert.deepEqual([s.day, s.energy, s.budget], [3, 72, 12_500_000])
  assert.equal(W.progressOf(s, 'kebun-kopi').status, 'under_review')
  assert.equal(W.evidenceFor(s, 'kebun-kopi').length, 5, 'hidden evidence stays hidden')
  assert.ok(W.progressOf(s, 'koperasi-nelayan').requests['rq-kn-1'], 'seeded request in progress')
})

check('examining evidence costs energy, moves the status, and only once', () => {
  let s = W.initialCasework()
  s = okState(W.examine(s, 'akta-cempaka', 'ac-01'))
  assert.equal(s.energy, 72 - W.COSTS.examine)
  assert.equal(W.progressOf(s, 'akta-cempaka').status, 'under_review')
  assert.ok(/sudah/.test(errOf(W.examine(s, 'akta-cempaka', 'ac-01'))))
  assert.ok(/belum tersedia/.test(errOf(W.examine(s, 'akta-cempaka', 'ac-05'))), 'hidden evidence cannot be examined before it is found')
})

check('not enough energy blocks the action and changes nothing', () => {
  const s = { ...W.initialCasework(), energy: 1 }
  const o = W.examine(s, 'akta-cempaka', 'ac-01')
  assert.ok(/Energi tidak cukup/.test(errOf(o)))
  assert.equal(s.energy, 1)
})

check('questions: contradiction becomes a development with a source, never a conclusion', () => {
  let s = W.initialCasework()
  s = okState(W.ask(s, 'kebun-kopi', 'w-bayu', 1))
  assert.equal(s.energy, 72 - W.COSTS.question)
  assert.equal(s.log.length, 1)
  assert.equal(s.log[0].kind, 'contradiction')
  assert.ok(s.log[0].source.length > 0 && /belum menjadi kesimpulan/.test(s.log[0].body))
  assert.ok(/sudah diajukan/.test(errOf(W.ask(s, 'kebun-kopi', 'w-bayu', 1))))
  assert.ok(!W.ask(s, 'kebun-kopi', 'w-ratna', 0).ok, 'witness of another case')
})

check('requests: cost, duration, result arrives on its day with the hidden evidence', () => {
  let s = W.initialCasework()
  s = okState(W.submitRequest(s, 'akta-cempaka', 'rq-ac-2')) // 2 days, no budget
  assert.equal(s.energy, 72 - 5)
  assert.equal(W.progressOf(s, 'akta-cempaka').status, 'investigation')
  assert.ok(!W.submitRequest(s, 'akta-cempaka', 'rq-ac-2').ok, 'no double submission')
  s = okState(W.endDay(s))
  assert.equal(s.energy, s.energyMax, 'energy recovers')
  assert.ok(!W.evidenceFor(s, 'akta-cempaka').some((e) => e.id === 'ac-06'), 'not yet')
  s = okState(W.endDay(s)) // day 5: also rq-kn-1 (seeded) arrives
  assert.ok(W.evidenceFor(s, 'akta-cempaka').some((e) => e.id === 'ac-06'))
  assert.ok(W.evidenceFor(s, 'koperasi-nelayan').some((e) => e.id === 'kn-05'))
  assert.deepEqual(s.log.map((d) => d.kind).sort(), ['forensic_report', 'new_evidence'])
  assert.ok(s.log.every((d) => d.source && d.day === 5))
  const budgeted = okState(W.submitRequest(s, 'kebun-kopi', 'rq-kk-3'))
  assert.equal(budgeted.budget, s.budget - 2_000_000)
  assert.ok(/Anggaran/.test(errOf(W.submitRequest({ ...s, budget: 10 }, 'kebun-kopi', 'rq-kk-3'))))
})

check('the last day of the chapter is a hard stop (chapter flow: Tahap 5)', () => {
  const s = { ...W.initialCasework(), day: 30 }
  assert.ok(!W.endDay(s).ok)
  assert.ok(!W.submitRequest({ ...s, day: 28 }, 'kebun-kopi', 'rq-kk-3').ok, 'result would arrive after the chapter')
})

check('evidence links: only between examined evidence, one note per pair', () => {
  let s = W.initialCasework()
  assert.ok(!W.addLink(s, 'kebun-kopi', { from: 'kk-01', to: 'kk-02', type: 'supports' }).ok)
  s = okState(W.examine(s, 'kebun-kopi', 'kk-01'))
  s = okState(W.examine(s, 'kebun-kopi', 'kk-02'))
  s = okState(W.addLink(s, 'kebun-kopi', { from: 'kk-01', to: 'kk-02', type: 'supports' }))
  assert.ok(!W.addLink(s, 'kebun-kopi', { from: 'kk-02', to: 'kk-01', type: 'weakens' }).ok, 'reverse pair')
  assert.ok(!W.addLink(s, 'kebun-kopi', { from: 'kk-01', to: 'kk-01', type: 'supports' }).ok)
  s = okState(W.removeLink(s, 'kebun-kopi', { from: 'kk-01', to: 'kk-02', type: 'supports' }))
  assert.equal(W.progressOf(s, 'kebun-kopi').links.length, 0)
  assert.equal(W.progressOf(s, 'kebun-kopi').status, 'under_review', 'links never move the case or decide anything')
})

check('ready for evaluation after the whole file is examined and someone was questioned', () => {
  let s = W.initialCasework()
  for (const id of ['ac-01', 'ac-02', 'ac-03', 'ac-04']) s = okState(W.examine(s, 'akta-cempaka', id))
  assert.equal(W.progressOf(s, 'akta-cempaka').status, 'under_review')
  s = okState(W.ask(s, 'akta-cempaka', 'w-wulan', 0))
  assert.equal(W.progressOf(s, 'akta-cempaka').status, 'ready_for_evaluation')
})

const rateAll = (s: S, caseId: string) => EVALUATION_ITEMS.reduce((x, i) => okState(W.assess(x, caseId, i, 'kaji')), s)

check('decisions need a full evaluation and apply procedural effects only', () => {
  let s = W.initialCasework()
  assert.ok(/aspek/.test(errOf(W.decide(s, 'kebun-kopi', 'lanjut'))))
  s = rateAll(s, 'kebun-kopi')
  const go = okState(W.decide(s, 'kebun-kopi', 'lanjut'))
  assert.equal(W.progressOf(go, 'kebun-kopi').status, 'prosecution_preparation')
  assert.equal(W.progressOf(go, 'kebun-kopi').outcome, null, 'no verdict, no guilt')
  assert.ok(!W.assess(go, 'kebun-kopi', EVALUATION_ITEMS[0], 'memadai').ok, 'evaluation frozen while preparing')
  const chosen = okState(W.toggleChosen(go, 'kebun-kopi', 'kk-05'))
  assert.deepEqual(W.progressOf(chosen, 'kebun-kopi').chosen, ['kk-05'], 'exculpatory evidence can be chosen')
  assert.ok(!W.toggleChosen(s, 'kebun-kopi', 'kk-01').ok, 'no draft before the decision')
  const back = okState(W.decide(s, 'kebun-kopi', 'lengkapi'))
  assert.equal(W.progressOf(back, 'kebun-kopi').status, 'investigation')
  assert.equal(W.progressOf(back, 'kebun-kopi').decision, null)
  const stop = okState(W.decide(s, 'kebun-kopi', 'hentikan'))
  assert.deepEqual([W.progressOf(stop, 'kebun-kopi').status, W.progressOf(stop, 'kebun-kopi').outcome], ['resolved', 'tidak_dilanjutkan'])
  assert.ok(/sudah selesai/.test(errOf(W.examine(stop, 'kebun-kopi', 'kk-01'))), 'closed cases are locked')
  assert.equal(stop.log.at(-1)!.source, 'Keputusan Anda')
})

check('saved casework is cleaned, never trusted; old saves have none', () => {
  let s = W.initialCasework()
  s = okState(W.examine(s, 'kebun-kopi', 'kk-01'))
  assert.deepEqual(W.normalizeCasework(JSON.parse(JSON.stringify(s))), s, 'round trip')
  assert.equal(W.normalizeCasework(undefined), null)
  assert.equal(W.normalizeCasework({ version: 1, day: 40, dayMax: 30, energy: 1, energyMax: 100, budget: 0 }), null, 'day past the chapter')
  const dirty = W.normalizeCasework({ ...s, cases: { 'kebun-kopi': { status: 'menang', examined: ['kk-01', 'zz-99', 'kk-01'], asked: ['w-bayu#9', 'w-bayu#0'], links: [{ from: 'kk-01', to: 'kk-01', type: 'supports' }], assessment: { 'Dasar tindak pidana': 'hebat' }, decision: 'vonis', requests: { 'rq-kk-2': { readyDay: 'besok' } } } }, log: [{ id: 1 }] })!
  const p = W.progressOf(dirty, 'kebun-kopi')
  assert.deepEqual([p.status, p.examined, p.asked, p.links.length, Object.keys(p.assessment).length, p.decision, Object.keys(p.requests).length, dirty.log.length],
    ['under_review', ['kk-01'], ['w-bayu#0'], 0, 0, null, 0, 0])
  assert.equal(W.progressOf(dirty, 'akta-cempaka').status, 'assigned', 'missing case falls back to the new-game state')
})

// ── Final verification (Tahap 4) ──
const ALL_CASES = ['kebun-kopi', 'koperasi-nelayan', 'akta-cempaka']
const DECIDE = ['lanjut', 'lengkapi', 'kembalikan', 'hentikan', 'lain'] as const

check('1. no decision or action concludes guilt or sets a verdict', () => {
  for (const id of ALL_CASES) for (const d of DECIDE) {
    const s = okState(W.decide(rateAll(W.initialCasework(), id), id, d))
    const p = W.progressOf(s, id)
    assert.ok(p.outcome === null || p.outcome === 'tidak_dilanjutkan' || p.outcome === 'mekanisme_lain', `${id}/${d}`)
    assert.ok(!/bersalah|terbukti/i.test(JSON.stringify(s.log)), 'no guilt wording in developments')
  }
})

check('2. exculpatory evidence stays available through evaluation, decision and the draft', () => {
  let s = W.initialCasework()
  s = okState(W.endDay(s)); s = okState(W.submitRequest(s, 'kebun-kopi', 'rq-kk-2'))
  for (let i = 0; i < 3; i++) s = okState(W.endDay(s))
  const exc = W.evidenceFor(s, 'kebun-kopi').filter((e) => e.exculpatory).map((e) => e.id)
  assert.deepEqual(exc, ['kk-05', 'kk-06'], 'found exculpatory evidence joins the file')
  s = okState(W.decide(rateAll(s, 'kebun-kopi'), 'kebun-kopi', 'lanjut'))
  s = okState(W.toggleChosen(s, 'kebun-kopi', 'kk-01'))
  assert.deepEqual(W.evidenceFor(s, 'kebun-kopi').filter((e) => e.exculpatory).map((e) => e.id), exc, 'choosing other evidence never drops it')
  assert.ok(EVALUATION_ITEMS.includes('Bukti yang meringankan'), 'evaluation keeps its own point')
})

check('3. energy, budget and day never leave their bounds (random play)', () => {
  let seed = 7
  const rnd = (n: number) => { seed = (seed * 1103515245 + 12345) % 2 ** 31; return seed % n }
  const F = { ev: ['kk-01', 'kk-05', 'kn-01', 'ac-04', 'ac-06'], q: [['kebun-kopi', 'w-bayu', 1], ['akta-cempaka', 'w-wulan', 0], ['koperasi-nelayan', 'w-malik', 2]] as const, rq: [['kebun-kopi', 'rq-kk-3'], ['koperasi-nelayan', 'rq-kn-2'], ['akta-cempaka', 'rq-ac-1']] as const }
  for (let run = 0; run < 40; run++) {
    let s: S = { ...W.initialCasework(), energy: rnd(20), budget: rnd(3_000_000) }
    for (let step = 0; step < 60; step++) {
      const k = rnd(6)
      const caseOf = (e: string) => ({ kk: 'kebun-kopi', kn: 'koperasi-nelayan', ac: 'akta-cempaka' })[e.slice(0, 2) as 'kk']
      const e = F.ev[rnd(F.ev.length)]; const q = F.q[rnd(F.q.length)]; const r = F.rq[rnd(F.rq.length)]
      const o = k === 0 ? W.examine(s, caseOf(e), e) : k === 1 ? W.ask(s, q[0], q[1], q[2]) : k === 2 ? W.submitRequest(s, r[0], r[1]) : k === 3 ? W.endDay(s) : k === 4 && !W.isClosed(W.progressOf(s, 'akta-cempaka').status) ? W.decide(W.progressOf(s, 'akta-cempaka').status === 'prosecution_preparation' ? s : rateAll(s, 'akta-cempaka'), 'akta-cempaka', DECIDE[rnd(5)]) : W.examine(s, 'kebun-kopi', 'kk-02')
      if (o.ok) s = o.state
      assert.ok(s.energy >= 0 && s.energy <= s.energyMax && s.budget >= 0 && s.day >= 1 && s.day <= s.dayMax, `bounds broke at run ${run} step ${step}`)
    }
  }
  assert.equal(W.normalizeCasework({ ...W.initialCasework(), energy: -5 }), null, 'a negative stored value is rejected')
  assert.equal(W.normalizeCasework({ ...W.initialCasework(), budget: -1 }), null)
})

check('4. a pending result survives save/load and still arrives', () => {
  let s = okState(W.submitRequest(W.initialCasework(), 'akta-cempaka', 'rq-ac-2'))
  const loaded = W.normalizeCasework(JSON.parse(JSON.stringify(s)))!
  assert.equal(W.progressOf(loaded, 'akta-cempaka').requests['rq-ac-2'].readyDay, 5)
  s = okState(W.endDay(okState(W.endDay(loaded))))
  assert.ok(W.evidenceFor(s, 'akta-cempaka').some((e) => e.id === 'ac-06'))
})

check('5. a closed case refuses every action', () => {
  let s = okState(W.examine(W.initialCasework(), 'akta-cempaka', 'ac-01'))
  s = okState(W.examine(s, 'akta-cempaka', 'ac-02'))
  s = okState(W.addLink(s, 'akta-cempaka', { from: 'ac-01', to: 'ac-02', type: 'supports' }))
  s = okState(W.submitRequest(s, 'akta-cempaka', 'rq-ac-2'))
  s = okState(W.decide(rateAll(s, 'akta-cempaka'), 'akta-cempaka', 'hentikan'))
  const tries = [
    W.examine(s, 'akta-cempaka', 'ac-03'), W.ask(s, 'akta-cempaka', 'w-ratna', 0), W.submitRequest(s, 'akta-cempaka', 'rq-ac-1'),
    W.addLink(s, 'akta-cempaka', { from: 'ac-02', to: 'ac-01', type: 'weakens' }), W.removeLink(s, 'akta-cempaka', { from: 'ac-01', to: 'ac-02', type: 'supports' }),
    W.assess(s, 'akta-cempaka', EVALUATION_ITEMS[0], 'memadai'), W.toggleChosen(s, 'akta-cempaka', 'ac-01'), ...DECIDE.map((d) => W.decide(s, 'akta-cempaka', d)),
  ]
  assert.ok(tries.every((o) => !o.ok), 'all refused')
  const later = okState(W.endDay(okState(W.endDay(s))))
  assert.deepEqual([W.progressOf(later, 'akta-cempaka').status, W.progressOf(later, 'akta-cempaka').outcome], ['resolved', 'tidak_dilanjutkan'], 'a result arriving later does not reopen it')
})

check('7. the last day stops time but leaves the chapter rules (Tahap 3 Chapter End) working', () => {
  let s: S = { ...W.initialCasework(), day: 30 }
  assert.ok(!W.endDay(s).ok)
  s = okState(W.decide(rateAll(s, 'kebun-kopi'), 'kebun-kopi', 'hentikan'))
  const live = K.CASE_INDEX.map((c) => ({ ...c, status: W.progressOf(s, c.id).status }))
  const pr = H.chapterProgress(H.CHAPTER_1, live)
  assert.deepEqual([pr.mainDone, pr.open, pr.resolved, pr.needed], [true, true, 1, 3], 'condition A still opens the chapter on the last day')
  const none = H.chapterProgress(H.CHAPTER_1, K.CASE_INDEX.map((c) => ({ ...c, status: W.progressOf({ ...W.initialCasework(), day: 30 }, c.id).status })))
  assert.equal(none.open, false, 'reaching the last day alone does not open it')
})

console.log(`\n${n} checks passed`)
