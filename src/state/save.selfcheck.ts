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
  assert.equal(e.profile?.name, 'Raka Pradipta')
  assert.equal(e.profile?.profession, 'jaksa')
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
  assert.equal(p.name, 'Sekar')
  S.writeSave(p.id, 'auto', { chapter: 1 })
  for (const s of S.MANUAL_SLOTS) S.writeSave(p.id, s, { chapter: 1 })
  const [e] = S.listProfiles()
  assert.equal(e.slots.length, 6)
  assert.equal(S.validSaves(e).length, 6)
  const q = S.updateProfile(p, { preferences: { theme: 'mawar-arsip' } })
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
  assert.deepEqual(S.listProfiles().map((e) => e.profile?.name), ['A', 'B'])
})

console.log(`\n${n} checks passed`)
