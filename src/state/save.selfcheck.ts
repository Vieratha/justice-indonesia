// Self-check for state/save.ts (no test framework, no new dependency).
// Run: node src/state/save.selfcheck.ts   (Node ≥ 23.6 strips the types; console noise from the
// injected failures is expected)

// Minimal local assert: node:assert would need @types/node, a new dependency.
const fail = (msg: string) => { throw new Error(msg) }
const assert = {
  ok: (v: unknown, msg = 'expected truthy') => { if (!v) fail(msg) },
  equal: (a: unknown, b: unknown, msg = '') => { if (a !== b) fail(`${msg} expected ${String(b)}, got ${String(a)}`) },
  deepEqual: (a: unknown, b: unknown) => { if (JSON.stringify(a) !== JSON.stringify(b)) fail(`expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`) },
  throws: (fn: () => unknown, type: new (...a: never[]) => Error = Error) => {
    try { fn() } catch (e) { if (e instanceof type) return; fail(`wrong error ${String(e)}`) }
    fail('expected an error')
  },
}

class FakeStorage {
  map = new Map<string, string>()
  /** When set, setItem throws for keys matching this test (simulates quota or a crash mid-write). */
  failOn: ((key: string) => boolean) | null = null
  get length() { return this.map.size }
  key(i: number) { return [...this.map.keys()][i] ?? null }
  getItem(k: string) { return this.map.get(k) ?? null }
  setItem(k: string, v: string) {
    if (this.failOn?.(k)) throw new Error('QuotaExceededError')
    this.map.set(k, String(v))
  }
  removeItem(k: string) { this.map.delete(k) }
  clear() { this.map.clear() }
}

const store = new FakeStorage()
Object.defineProperty(globalThis, 'localStorage', { value: store, configurable: true })
const S = await import('./save.ts')
const F = await import('../data/mock/caseFiles.ts')
const K = await import('../data/mock/cases.ts')
const H = await import('../data/mock/chapter.ts')
const W = await import('./casework.ts')

const NS = 'justice-indonesia:'
const legacy = (o: object) => JSON.stringify({ version: 1, playerName: 'Raka Pradipta', chapter: 1, savedAt: '2026-12-04T01:00:00.000Z', ...o })
const reset = (entries: Record<string, string> = {}) => { store.clear(); store.failOn = null; for (const [k, v] of Object.entries(entries)) store.setItem(k, v) }
const marker = () => JSON.parse(store.getItem(`${NS}migration`) ?? 'null')
let n = 0
const check = (name: string, fn: () => void) => { fn(); n++; console.log(`ok  ${name}`) }

check('fresh install: nothing to migrate', () => {
  reset()
  assert.equal(S.migrateLegacyData(), 'done')
  assert.deepEqual(marker(), { version: 1, legacySave: 'absent', theme: 'absent' })
  assert.equal(S.listProfiles().length, 0)
})

check('legacy save + global theme: profile, slot 1, theme moved, backup kept', () => {
  reset({ [S.LEGACY_SAVE_KEY]: legacy({}), [S.LEGACY_THEME_KEY]: 'mawar-arsip' })
  assert.equal(S.migrateLegacyData(), 'done')
  const [e] = S.listProfiles()
  assert.equal(e.id, S.LEGACY_PROFILE_ID)
  assert.equal(e.profile && S.profileName(e.profile), 'Raka Pradipta')
  assert.equal(e.profile?.character.profession, 'jaksa')
  assert.equal(e.profile?.status, 'confirmed')
  assert.equal(e.profile?.preferences.theme, 'mawar-arsip')
  assert.equal(S.validSaves(e).length, 1)
  assert.equal(S.validSaves(e)[0].slot, 1)
  assert.equal(store.getItem(S.LEGACY_SAVE_KEY), legacy({}), 'legacy save kept as backup')
  assert.equal(store.getItem(S.LEGACY_THEME_KEY), null, 'theme key removed after verification')
})

check('legacy save without theme: default Biru Arsip', () => {
  reset({ [S.LEGACY_SAVE_KEY]: legacy({ chapter: 2 }) })
  S.migrateLegacyData()
  const [e] = S.listProfiles()
  assert.equal(e.profile?.preferences.theme, 'biru-arsip')
  assert.equal(S.validSaves(e)[0].chapter, 2)
})

check('runs once: a deleted migrated profile does not come back', () => {
  reset({ [S.LEGACY_SAVE_KEY]: legacy({}) })
  S.migrateLegacyData()
  S.deleteProfile(S.LEGACY_PROFILE_ID)
  assert.equal(S.migrateLegacyData(), 'skipped')
  assert.equal(S.listProfiles().length, 0)
})

check('interrupted before the marker: old data intact, rerun completes identically', () => {
  reset({ [S.LEGACY_SAVE_KEY]: legacy({}), [S.LEGACY_THEME_KEY]: 'mawar-arsip' })
  store.failOn = (k) => k === `${NS}migration`
  assert.equal(S.migrateLegacyData(), 'failed')
  assert.equal(marker(), null)
  assert.equal(store.getItem(S.LEGACY_THEME_KEY), 'mawar-arsip', 'theme key untouched on failure')
  assert.equal(store.getItem(S.LEGACY_SAVE_KEY), legacy({}))
  const first = store.getItem(`${NS}profile:${S.LEGACY_PROFILE_ID}`)
  store.failOn = null
  assert.equal(S.migrateLegacyData(), 'done')
  assert.equal(store.getItem(`${NS}profile:${S.LEGACY_PROFILE_ID}`), first, 'deterministic rewrite')
  assert.equal(S.listProfiles().length, 1)
  assert.equal(store.getItem(S.LEGACY_THEME_KEY), null)
})

check('interrupted before any record: nothing written, nothing removed', () => {
  reset({ [S.LEGACY_SAVE_KEY]: legacy({}), [S.LEGACY_THEME_KEY]: 'mawar-arsip' })
  store.failOn = () => true
  assert.equal(S.migrateLegacyData(), 'failed')
  assert.equal(store.getItem(S.LEGACY_THEME_KEY), 'mawar-arsip')
  assert.equal(store.getItem(S.LEGACY_SAVE_KEY), legacy({}))
})

check('stopped after the marker but before theme cleanup: next run removes the old key', () => {
  reset({ [S.LEGACY_THEME_KEY]: 'mawar-arsip', [`${NS}migration`]: JSON.stringify({ version: 1, legacySave: 'migrated', theme: 'migrated' }) })
  assert.equal(S.migrateLegacyData(), 'skipped')
  assert.equal(store.getItem(S.LEGACY_THEME_KEY), null)
})

check('unreadable legacy save is left untouched', () => {
  reset({ [S.LEGACY_SAVE_KEY]: '{oops' })
  assert.equal(S.migrateLegacyData(), 'done')
  assert.equal(marker().legacySave, 'unreadable')
  assert.equal(store.getItem(S.LEGACY_SAVE_KEY), '{oops')
  assert.equal(S.listProfiles().length, 0)
})

check('global theme without legacy save goes to the first new profile only', () => {
  reset({ [S.LEGACY_THEME_KEY]: 'mawar-arsip' })
  S.migrateLegacyData()
  assert.equal(marker().theme, 'pending')
  const a = S.createProfile('Sekar')
  assert.equal(a.preferences.theme, 'mawar-arsip')
  assert.equal(marker().theme, 'migrated')
  assert.equal(store.getItem(S.LEGACY_THEME_KEY), null)
  assert.equal(S.createProfile('Bima').preferences.theme, 'biru-arsip')
})

check('slots: five manual + autosave, update and theme per profile', () => {
  reset(); S.migrateLegacyData()
  const p = S.createProfile('  Sekar  ')
  assert.equal(S.profileName(p), 'Sekar')
  assert.equal(p.status, 'draft')
  S.writeSave(p.id, 'auto', { chapter: 1 })
  for (const s of S.MANUAL_SLOTS) S.writeSave(p.id, s, { chapter: 1 })
  const [e] = S.listProfiles()
  assert.equal(e.slots.length, 6)
  assert.equal(S.validSaves(e).length, 6)
  const q = S.updateProfile(p, { preferences: { theme: 'mawar-arsip', themeChosen: true } })
  assert.equal(S.listProfiles()[0].profile?.preferences.theme, 'mawar-arsip')
  assert.equal(q.id, p.id)
  assert.throws(() => S.createProfile('   '))
})

check('Tahap 4: casework is saved and read back; unreadable casework never blocks loading', () => {
  reset(); S.migrateLegacyData()
  const p = S.createProfile('Bima')
  const work = W.initialCasework()
  S.writeSave(p.id, 1, { chapter: 1, casework: work })
  const ok = S.readSlot(p.id, 1)
  assert.ok(ok.status === 'ok' && JSON.stringify(ok.save.casework) === JSON.stringify(work))
  S.writeSave(p.id, 2, { chapter: 1 })
  const old = S.readSlot(p.id, 2)
  assert.ok(old.status === 'ok' && old.save.casework === undefined, 'saves without casework stay valid')
  store.setItem(`justice-indonesia:save:${p.id}:3`, JSON.stringify({ version: 2, profileId: p.id, slot: 3, chapter: 1, casework: { version: 9 }, savedAt: new Date().toISOString() }))
  const bad = S.readSlot(p.id, 3)
  assert.ok(bad.status === 'ok' && bad.save.casework === undefined)
})

check('failed autosave keeps the previous autosave', () => {
  reset(); S.migrateLegacyData()
  const p = S.createProfile('Sekar')
  const before = S.writeSave(p.id, 'auto', { chapter: 1 })
  store.failOn = (k) => k.endsWith(':auto')
  assert.throws(() => S.writeSave(p.id, 'auto', { chapter: 2 }), S.SaveError)
  store.failOn = null
  assert.deepEqual(S.readSlot(p.id, 'auto'), { slot: 'auto', status: 'ok', save: before })
})

check('broken records are reported, never overwritten automatically', () => {
  reset(); S.migrateLegacyData()
  const p = S.createProfile('Sekar')
  store.setItem(`${NS}save:${p.id}:auto`, '{broken')
  store.setItem(`${NS}save:${p.id}:2`, JSON.stringify({ version: 99, profileId: p.id, slot: 2, chapter: 1, savedAt: '2026-12-04T00:00:00Z' }))
  assert.equal(S.readSlot(p.id, 'auto').status, 'broken')
  assert.equal(S.readSlot(p.id, 2).status, 'broken', 'newer version is treated as unreadable')
  assert.throws(() => S.writeSave(p.id, 'auto', { chapter: 1 }), S.SaveError)
  assert.equal(store.getItem(`${NS}save:${p.id}:auto`), '{broken')
  S.writeSave(p.id, 2, { chapter: 1 }) // explicit manual overwrite (UI confirms first)
  assert.equal(S.readSlot(p.id, 2).status, 'ok')
})

check('unreadable profile and orphaned saves are listed; delete removes everything', () => {
  reset(); S.migrateLegacyData()
  store.setItem(`${NS}profile:bad`, 'nope')
  store.setItem(`${NS}save:orphan:3`, JSON.stringify({ version: 2, profileId: 'orphan', slot: 3, chapter: 1, savedAt: '2026-12-04T00:00:00Z' }))
  const ids = S.listProfiles().map((e) => [e.id, e.profile])
  assert.deepEqual(ids.sort(), [['bad', null], ['orphan', null]])
  S.deleteProfile('bad'); S.deleteProfile('orphan')
  assert.equal(S.listProfiles().length, 0)
  assert.ok([...store.map.keys()].every((k) => !k.includes('orphan') && !k.includes(':bad')))
})

check('profiles are sorted by last played', () => {
  reset(); S.migrateLegacyData()
  const a = S.createProfile('A'); const b = S.createProfile('B')
  store.setItem(`${NS}save:${a.id}:1`, JSON.stringify({ version: 2, profileId: a.id, slot: 1, chapter: 1, savedAt: '2030-01-01T00:00:00Z' }))
  store.setItem(`${NS}save:${b.id}:1`, JSON.stringify({ version: 2, profileId: b.id, slot: 1, chapter: 1, savedAt: '2029-01-01T00:00:00Z' }))
  assert.deepEqual(S.listProfiles().map((e) => e.profile && S.profileName(e.profile)), ['A', 'B'])
})

// ── Tahap 2: profile v2 and drafts (creator rules: character.selfcheck.ts) ──
check('Tahap 1 (v1) profile is read as a confirmed character and left untouched on disk', () => {
  reset(); S.migrateLegacyData()
  const v1 = JSON.stringify({ version: 1, id: 'old', name: 'Raka Adi Pradipta', profession: 'jaksa', preferences: { theme: 'mawar-arsip' }, createdAt: '2026-12-04T00:00:00Z', updatedAt: '2026-12-04T00:00:00Z' })
  store.setItem(`${NS}profile:old`, v1)
  const p = S.listProfiles()[0].profile!
  assert.equal(p.version, 2)
  assert.equal(p.status, 'confirmed')
  assert.deepEqual([p.character.identity.firstName, p.character.identity.middleName, p.character.identity.lastName], ['Raka', 'Adi', 'Pradipta'])
  assert.equal(p.character.identity.gender, null)
  assert.deepEqual(p.preferences, { theme: 'mawar-arsip', themeChosen: true })
  assert.equal(store.getItem(`${NS}profile:old`), v1, 'reading never rewrites')
  S.updateProfile(p, { preferences: { theme: 'biru-arsip', themeChosen: true } })
  assert.equal(JSON.parse(store.getItem(`${NS}profile:old`)!).version, 2, 'written as v2 only on an explicit change')
})

check('Tahap 1 profile without gender: playable as is, gender only filled in by the player, nothing else changes', () => {
  reset(); S.migrateLegacyData()
  const v1 = JSON.stringify({ version: 1, id: 'old', name: 'Raka Adi Pradipta', profession: 'advokat', preferences: { theme: 'mawar-arsip' }, createdAt: '2026-12-04T00:00:00Z', updatedAt: '2026-12-04T00:00:00Z' })
  const slot = JSON.stringify({ version: 2, profileId: 'old', slot: 2, chapter: 1, savedAt: '2026-12-04T01:00:00Z' })
  store.setItem(`${NS}profile:old`, v1); store.setItem(`${NS}save:old:2`, slot)
  const before = S.listProfiles()[0]
  const p = before.profile!
  assert.equal(p.character.identity.gender, null, 'never guessed')
  assert.equal(S.validSaves(before).length, 1, 'still loadable')
  assert.equal(S.listProfiles()[0].profile?.character.identity.gender, null, 'loading twice asks and writes nothing')
  assert.equal(store.getItem(`${NS}profile:old`), v1)

  const done = S.completeGender(p, 'perempuan')
  const after = S.listProfiles()[0]
  assert.equal(after.profile!.character.identity.gender, 'perempuan')
  assert.deepEqual({ ...after.profile!.character, identity: { ...after.profile!.character.identity, gender: null } }, p.character) // only gender changed
  assert.deepEqual([after.profile!.status, after.profile!.preferences, after.profile!.createdAt], [p.status, p.preferences, p.createdAt]) // status, theme, creation date kept
  assert.equal(store.getItem(`${NS}save:old:2`), slot, 'save slot untouched')
  assert.deepEqual(after.slots, before.slots)
  assert.equal(S.validSaves(after).length, 1)

  const raw = store.getItem(`${NS}profile:old`)
  assert.throws(() => S.completeGender(done, 'laki-laki'), S.SaveError) // an existing gender is not overwritten here
  assert.equal(store.getItem(`${NS}profile:old`), raw)
})

check('v2 profile with an unknown gender reads as no gender, without rewriting it', () => {
  reset(); S.migrateLegacyData()
  const d = S.createProfile('Sekar')
  const bad = JSON.stringify({ ...d, status: 'confirmed', character: { ...d.character, identity: { ...d.character.identity, gender: 'robot' } } })
  store.setItem(`${NS}profile:${d.id}`, bad)
  assert.equal(S.listProfiles()[0].profile?.character.identity.gender, null)
  assert.equal(store.getItem(`${NS}profile:${d.id}`), bad)
})

check('draft: created from the Main Menu name, saved per step, confirmed explicitly', () => {
  reset(); S.migrateLegacyData()
  const d = S.createProfile('Sekar Ayu Lestari')
  assert.equal(d.status, 'draft')
  assert.deepEqual(d.preferences, { theme: 'biru-arsip', themeChosen: false })
  assert.equal(S.listProfiles()[0].profile?.status, 'draft')
  assert.equal(S.validSaves(S.listProfiles()[0]).length, 0, 'a draft has no save')
  const character = { ...d.character, identity: { ...d.character.identity, gender: 'perempuan' as const } }
  const d2 = S.updateProfile(d, { character })
  assert.equal(S.listProfiles()[0].profile?.character.identity.gender, 'perempuan')
  const done = S.updateProfile(d2, { status: 'confirmed' })
  assert.equal(S.listProfiles()[0].profile?.status, 'confirmed')
  assert.equal(S.profileName(done), 'Sekar Ayu Lestari')
  assert.throws(() => S.updateProfile(done, { character: { ...character, identity: { ...character.identity, firstName: ' ' } } }), S.SaveError)
})

check('mock case files are consistent', () => {
  for (const c of K.CASE_INDEX) assert.ok(F.CASE_DETAILS[c.id], `detail for ${c.id}`)
  const ids = new Set(F.EVIDENCE.map((e) => e.id))
  assert.equal(ids.size, F.EVIDENCE.length, 'evidence ids unique')
  for (const w of F.WITNESSES) for (const q of w.interview) {
    if (q.contradicts) assert.equal(F.EVIDENCE.find((e) => e.id === q.contradicts)?.caseId, w.caseId, `${w.id} contradicts evidence of its own case`)
  }
  for (const r of F.REQUESTS) assert.ok(r.status !== 'selesai' || r.result, `${r.id} finished request has a result`)
})

check('chapter opens on the main case or on the 80% rule (GDD 3.4)', () => {
  const ch = { number: 9, title: 't', synopsis: '', caseIds: [], mainCaseId: 'm' }
  const mk = (id: string, status: 'resolved' | 'closed' | 'court') => ({ ...K.CASE_INDEX[0], id, status })
  const five = (done: number, mainStatus: 'resolved' | 'court') => [mk('m', mainStatus), ...[1, 2, 3, 4].map((i) => mk(`s${i}`, i <= done ? 'closed' : 'court'))]
  assert.equal(H.chapterProgress(ch, five(0, 'resolved')).open, true, 'A: main case alone')
  assert.equal(H.chapterProgress(ch, five(3, 'court')).open, false, '3 of 5 is 60%')
  assert.equal(H.chapterProgress(ch, five(4, 'court')).open, true, 'B: 4 of 5 is 80%')
  assert.equal(H.casesNeeded(3), 3)
})

console.log(`\n${n} checks passed`)
