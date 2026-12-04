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
const C = await import('./character.ts')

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

// ── Tahap 2: profile v2, drafts, creator rules ──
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

check('theme rule, names and age', () => {
  assert.equal(C.themeForGender('laki-laki'), 'biru-arsip')
  assert.equal(C.themeForGender('perempuan'), 'mawar-arsip')
  assert.deepEqual(C.splitName('  Wayan  '), { firstName: 'Wayan', middleName: '', lastName: '' })
  assert.equal(C.displayName(C.splitName('A B C D')), 'A B C D')
  assert.equal(C.ageOn('2000-12-05', new Date(2026, 11, 4)), 25)
  assert.equal(C.ageOn('2000-12-04', new Date(2026, 11, 4)), 26)
  assert.equal(C.ageOn('2001-02-30'), null)
  assert.equal(C.ageOn(''), null)
})

check('creator validation per step', () => {
  const c = C.defaultCharacter('Bima')
  assert.equal(C.stepErrors(c, 'profesi').length, 0)
  assert.equal(C.stepErrors(c, 'gender').length, 2)
  assert.equal(C.stepErrors(c, 'identitas').length, 1, 'birth date missing')
  assert.equal(C.stepErrors({ ...c, clothing: { ...c.clothing, formal: 'formal-setelan' } }, 'pakaian').length, 1, 'locked design')
  assert.equal(C.stepErrors({ ...c, personality: ['Analitis', 'Tenang', 'Asertif'] }, 'kepribadian').length, 1)
  const full = { ...c, identity: { ...c.identity, gender: 'laki-laki' as const, birthDate: '1999-01-01' }, genderExpression: 'androgini' as const, personality: ['Analitis' as const], region: { ...c.region, province: 'Bali' }, relationship: { preference: 'tidak-romansa' as const } }
  assert.deepEqual(C.allErrors(full), [])
})

check('stored character data is cleaned, never trusted', () => {
  const n = C.normalizeCharacter({ profession: 'hakim', identity: { firstName: 'X', gender: 'robot' }, appearance: { skin: 'ungu', glasses: 'ya' }, personality: ['Analitis', 'Jahat', 'Tenang', 'Asertif'], region: { province: 'Atlantis' }, clothing: { kantor: 'sidang-rok' } }, '')
  assert.equal(n.profession, 'jaksa')
  assert.equal(n.identity.gender, null)
  assert.equal(n.appearance.skin, C.DEFAULT_APPEARANCE.skin)
  assert.equal(n.appearance.glasses, false)
  assert.deepEqual(n.personality, ['Analitis', 'Tenang'])
  assert.equal(n.region.province, '')
  assert.equal(n.clothing.kantor, C.DEFAULT_CLOTHING.kantor, 'outfit from another category rejected')
})

console.log(`\n${n} checks passed`)
