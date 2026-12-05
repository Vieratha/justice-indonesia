// Self-check for state/character.ts and state/locations.ts (no test framework, no new dependency).
// Run: node src/state/character.selfcheck.ts

const fail = (msg: string) => { throw new Error(msg) }
const assert = {
  ok: (v: unknown, msg = 'expected truthy') => { if (!v) fail(msg) },
  equal: (a: unknown, b: unknown, msg = '') => { if (a !== b) fail(`${msg} expected ${String(b)}, got ${String(a)}`) },
  deepEqual: (a: unknown, b: unknown, msg = '') => { if (JSON.stringify(a) !== JSON.stringify(b)) fail(`${msg} expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`) },
}
const C = await import('./character.ts')
const Loc = await import('./locations.ts')

let n = 0
const check = (name: string, fn: () => void) => { fn(); n++; console.log(`ok  ${name}`) }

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

check('creator steps: no gender-expression or relationship questions', () => {
  assert.deepEqual(C.CREATOR_STEPS.map((s) => s.id), ['profesi', 'gender', 'identitas', 'penampilan', 'pakaian', 'kepribadian', 'daerah', 'pendidikan', 'tinjauan'])
  const c = C.defaultCharacter('Bima')
  assert.equal(c.genderExpression, null, 'neutral start')
  assert.equal(c.relationship.preference, null, 'narrative default')
  assert.equal(C.initialAttraction('laki-laki', c.relationship), 'perempuan')
  assert.equal(C.initialAttraction('perempuan', c.relationship), 'laki-laki')
  assert.equal(C.initialAttraction('perempuan', { preference: 'keduanya' }), 'keduanya', 'a developed value wins')
})

check('creator validation per step', () => {
  const c = C.defaultCharacter('Bima')
  assert.equal(C.stepErrors(c, 'profesi').length, 0)
  assert.equal(C.stepErrors(c, 'gender').length, 1)
  assert.equal(C.stepErrors(c, 'identitas').length, 1, 'birth date missing')
  assert.equal(C.stepErrors({ ...c, identity: { ...c.identity, birthDate: '1999-01-01', domicile: ' ' } }, 'identitas').length, 1, 'domicile required')
  assert.equal(C.stepErrors({ ...c, clothing: { ...c.clothing, formal: 'formal-setelan' } }, 'pakaian').length, 1, 'locked design')
  const man = { ...c, identity: { ...c.identity, gender: 'laki-laki' as const, birthDate: '1999-01-01' } }
  assert.equal(C.stepErrors({ ...man, clothing: { ...C.defaultClothing('laki-laki'), kantor: 'kantor-rok' } }, 'pakaian').length, 1, 'starting outfit from the other catalog')
  assert.equal(C.stepErrors({ ...c, personality: ['Analitis', 'Tenang'] }, 'kepribadian').length, 1, 'too few traits')
  assert.equal(C.stepErrors({ ...c, personality: ['Analitis', 'Tenang', 'Tegas', 'Sabar', 'Kritis', 'Humoris'] }, 'kepribadian').length, 1, 'too many traits')
  assert.equal(C.stepErrors({ ...c, region: { ...c.region, province: 'Atlantis' } }, 'daerah').length, 1)
  const full = { ...man, clothing: C.defaultClothing('laki-laki'), personality: ['Analitis' as const, 'Tenang' as const, 'Tegas' as const], region: { ...c.region, province: 'Bali' } }
  assert.deepEqual(C.allErrors(full), [])
})

check('outfit catalogs: one valid unlocked default per category for each gender', () => {
  for (const g of C.GENDERS) {
    const cl = C.defaultClothing(g.id)
    for (const cat of C.OUTFIT_CATEGORIES) {
      const o = C.OUTFITS.find((x) => x.id === cl[cat.id])!
      assert.ok(o && o.catalog === g.id && o.category === cat.id && !o.unlock, `${g.id}/${cat.id}`)
      assert.ok(C.outfitsFor(g.id, cat.id).every((x) => x.catalog === g.id))
    }
  }
  assert.equal(new Set(C.OUTFITS.map((o) => o.id)).size, C.OUTFITS.length, 'outfit ids unique')
})

check('hair catalog: unique ids, both catalogs, Tahap 2 ids still valid', () => {
  const ids = C.HAIR_STYLES.map((h) => h.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const g of C.GENDERS) assert.ok(C.HAIR_STYLES.filter((h) => h.catalog === g.id).length >= 8, g.id)
  for (const old of ['cepak', 'pendek-rapi', 'pendek-ikal', 'bob', 'sedang', 'panjang-lurus', 'panjang-ikat']) assert.ok(ids.includes(old as never), old)
  for (const t of ['lurus', 'bergelombang', 'keriting']) assert.ok(C.HAIR_STYLES.some((h) => h.texture === t), t)
  for (const l of ['pendek', 'sedang', 'panjang']) assert.ok(C.HAIR_STYLES.some((h) => h.length === l), l)
})

check('Tahap 2 profiles stay readable; stored data is cleaned, never trusted', () => {
  const n2 = C.normalizeCharacter({
    identity: { firstName: 'Raka', gender: 'laki-laki', hometown: 'Malang', domicile: 'Kota Adikara' },
    genderExpression: 'androgini', personality: ['Analitis', 'Asertif'], relationship: { preference: 'tidak-romansa' },
    region: { province: 'Jawa Timur' }, education: { university: 'Universitas Brawijaya', degree: 'S.H.' }, appearance: { hair: 'panjang-ikat' },
  }, '')
  assert.equal(n2.region.grewUpCity, 'Malang', 'old "Kota asal" moves to "Kota tempat tumbuh"')
  assert.ok(!('hometown' in n2.identity))
  assert.deepEqual(n2.personality, ['Analitis', 'Tegas'], 'renamed trait kept')
  assert.equal(n2.genderExpression, 'androgini', 'stored expression kept')
  assert.equal(n2.relationship.preference, 'tidak-romansa', 'stored preference kept')
  assert.equal(n2.education.university, 'Universitas Brawijaya', 'free text kept')
  assert.equal(n2.education.level, 'S1')
  assert.equal(n2.appearance.hair, 'panjang-ikat')
  assert.equal(n2.appearance.cheeks, 'normal', 'profiles from before the cheek option get Normal')
  const n3 = C.normalizeCharacter({ profession: 'hakim', appearance: { skin: 'ungu', glasses: 'ya' }, region: { province: 'Atlantis', grewUpCity: 'Batu' }, identity: { firstName: 'X', gender: 'robot', hometown: 'Malang' }, personality: ['Analitis', 'Jahat', 'Tenang', 'Sabar', 'Kritis', 'Tegas', 'Humoris'], clothing: { kantor: 'sidang-rok' } }, '')
  assert.equal(n3.region.province, '')
  assert.equal(n3.profession, 'jaksa')
  assert.equal(n3.identity.gender, null)
  assert.equal(n3.appearance.skin, C.DEFAULT_APPEARANCE.skin)
  assert.equal(n3.appearance.glasses, false)
  assert.equal(C.normalizeCharacter({ appearance: { cheeks: 'tembem' } }, '').appearance.cheeks, 'normal', 'unknown cheek value')
  assert.equal(C.normalizeCharacter({ appearance: { cheeks: 'tirus' } }, '').appearance.cheeks, 'tirus')
  assert.equal(n3.region.grewUpCity, 'Batu', 'an existing value wins')
  assert.equal(n3.personality.length, C.MAX_TRAITS)
  assert.equal(n3.clothing.kantor, C.DEFAULT_CLOTHING.kantor, 'outfit from another category rejected')
})

check('locations: 38 provinces, own cities first, no duplicates', () => {
  assert.equal(Loc.PROVINCES.length, 38)
  assert.ok(Loc.PROVINCES.every((p) => Loc.LOCATIONS[p].length > 0))
  assert.equal(Loc.citiesFor('Bali')[0], 'Denpasar')
  const all = Loc.citiesFor('')
  assert.equal(new Set(all).size, all.length)
  assert.ok(!all.includes(Loc.GAME_CITY), 'the fictional city is offered for domicile only')
})

console.log(`\n${n} checks passed`)
