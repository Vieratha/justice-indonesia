// Self-check for ui/avatar/layers.ts (no test framework). Run: node src/ui/avatar/layers.selfcheck.ts
import { DEFAULT_APPEARANCE, OUTFITS, type Appearance } from '../../state/character.ts'
import { assetTable, coverage, FRAME, FULL_VIEWBOX, HEIGHT_SCALE, missingLayers, resolveAvatar, standIns } from './layers.ts'

const ok = (v: unknown, msg: string) => { if (!v) throw new Error(msg) }
const files = [
  'perempuan/hair-front/cepol.tint.png', 'perempuan/hair-front/cepol.png', 'perempuan/hair-back/cepol.tint.png', 'perempuan/body/seimbang/ramping.tint.png',
  'perempuan/clothing/kantor-blazer-celana/seimbang/ramping.png', 'perempuan/head/oval/normal.tint.png', 'perempuan/eyes/bulat/netral.tint.png',
  'perempuan/eyes/bulat/netral.png', 'perempuan/eyes/bulat/netral.iris.png', 'perempuan/brows/tipis/netral.tint.png', 'perempuan/nose/kecil.tint.png',
  'perempuan/mouth/sedang/netral.tint.png', 'perempuan/accessories/anting.png', '_debug-mask.png', 'perempuan/_debug.png',
]
const assets = assetTable(Object.fromEntries(files.map((f) => [`./art/${f}`, f])))

ok(assets['perempuan/eyes/bulat/netral']?.iris && assets['perempuan/eyes/bulat/netral']?.tint && assets['perempuan/eyes/bulat/netral']?.href, 'three files per eye key')
ok(!Object.keys(assets).some((k) => k.includes('_debug')), 'debug files skipped')

const outfit = OUTFITS.find((o) => o.id === 'kantor-blazer-celana')!
const a: Appearance = { ...DEFAULT_APPEARANCE, hair: 'cepol', proportion: 'seimbang', bodyType: 'ramping', face: 'oval', cheeks: 'normal', eyes: 'bulat', brows: 'tipis', nose: 'kecil', lips: 'sedang', earrings: true }

const exact = resolveAvatar(assets, 'perempuan', a, outfit, 'netral')
ok(exact.length > 0 && exact.every((p) => p.used === p.wanted), 'pilot configuration is fully exact')
ok(missingLayers(exact).length === 0, 'no missing layers for the pilot configuration')

// A male character never borrows the female base's art, and no gender yet means no art.
ok(resolveAvatar(assets, 'laki-laki', a, outfit, 'netral').length === 0, 'male base without art resolves to nothing')
ok(resolveAvatar(assets, null, a, outfit, 'netral').length === 0, 'no base resolves to nothing')

// Missing expression: nearest art of the same base (same eye shape), reported as missing.
const senang = resolveAvatar(assets, 'perempuan', a, outfit, 'senang')
ok(senang.find((p) => p.layer === 'eyes')?.used === 'eyes/bulat/netral', 'missing expression uses the neutral eyes of the same shape')
ok(JSON.stringify(missingLayers(senang)) === '["ekspresi"]', 'a missing expression is reported as such')
ok(missingLayers(resolveAvatar(assets, 'perempuan', { ...a, eyes: 'sipit' }, outfit, 'netral')).includes('mata'), 'a missing eye shape is reported as mata')

// Extras are never replaced by another extra.
const glasses = resolveAvatar(assets, 'perempuan', { ...a, earrings: false, glasses: true }, outfit, 'netral')
ok(glasses.find((p) => p.layer === 'accessories')?.used === null, 'missing glasses are left out, not drawn as earrings')
ok(missingLayers(glasses).includes('aksesori'), 'missing glasses are reported')

const cov = coverage(assets, 'perempuan'), val = (dim: string, id: string) => cov.find((d) => d.id === dim)!.values.find((v) => v.id === id)!.covered
ok(val('hair', 'cepol') && !val('hair', 'bob'), 'hair coverage per style')
ok(val('expression', 'netral') && !val('expression', 'senang'), 'expression needs eyes, brows and mouth art')
ok(val('eyeColor', 'hazel') && val('accessories', 'anting') && !val('accessories', 'kacamata'), 'tinted colours and extras')
ok(coverage(assets, 'laki-laki').every((d) => d.values.every((v) => !v.covered)), 'male coverage is empty')
// Every height keeps the whole frame (feet anchor at y 352) inside the full-body view, so nothing is cut off.
const [, vy, , vh] = FULL_VIEWBOX.split(' ').map(Number)
for (const [h, k] of Object.entries(HEIGHT_SCALE)) ok(352 - 352 * k >= vy && 352 + (FRAME.height - 352) * k <= vy + vh, `height ${h} fits the full view`)

// Stand-ins look like the choice: tied-up hair for a braid, long loose hair for long loose styles, a skirt for a dress.
const more = assetTable(Object.fromEntries([...files, ...['bob', 'sedang', 'panjang-gelombang'].flatMap((h) => [`perempuan/hair-front/${h}.png`, `perempuan/hair-back/${h}.png`]),
  'perempuan/clothing/kantor-rok/seimbang/ramping.png', 'perempuan/eyes/bulat/senang.png', 'perempuan/mouth/sedang/senang.png', 'perempuan/brows/tipis/senang.png',
  'perempuan/eyes/sipit/netral.png'].map((f) => [`./art/${f}`, f])))
const hairShown = (hair: string) => resolveAvatar(more, 'perempuan', { ...a, hair: hair as Appearance['hair'] }, outfit, 'netral').find((p) => p.layer === 'hair-front')!.used?.split('/')[1]
for (const [want, shown] of [['kepang', 'cepol'], ['panjang-ikat', 'cepol'], ['gondrong-cepol', 'cepol'], ['panjang-lurus', 'panjang-gelombang'], ['panjang-poni', 'panjang-gelombang'],
  ['panjang-keriting', 'panjang-gelombang'], ['sebahu-gelombang', 'sedang'], ['pixie', 'sedang'], ['cepak', 'sedang']]) ok(hairShown(want) === shown, `hair ${want} shows ${shown}, not ${hairShown(want)}`)
const outfitShown = (id: string) => resolveAvatar(more, 'perempuan', a, OUTFITS.find((o) => o.id === id)!, 'netral').find((p) => p.layer === 'clothing')!.used!.split('/')[1]
for (const [want, shown] of [['formal-gaun', 'kantor-rok'], ['sidang-rok', 'kantor-rok'], ['kasual-rok', 'kantor-rok'], ['sidang-celana-p', 'kantor-blazer-celana'], ['akhir-pekan-hoodie-p', 'kantor-blazer-celana']])
  ok(outfitShown(want) === shown, `outfit ${want} shows ${shown}`)
// One expression for the whole face: Sipit has no smile, so the face stays neutral instead of a smile under neutral eyes.
const sipitSenang = resolveAvatar(more, 'perempuan', { ...a, eyes: 'sipit' }, outfit, 'senang').filter((p) => ['eyes', 'brows', 'mouth'].includes(p.layer))
ok(sipitSenang.every((p) => p.used?.endsWith('/netral')) && sipitSenang[0].used === 'eyes/sipit/netral', 'mixed expression falls back to a neutral face')
ok(resolveAvatar(more, 'perempuan', a, outfit, 'senang').filter((p) => ['eyes', 'brows', 'mouth'].includes(p.layer)).every((p) => p.used === p.wanted), 'full smile set is used as is')
const notes = standIns(resolveAvatar(more, 'perempuan', { ...a, hair: 'kepang', eyes: 'tajam', glasses: true }, OUTFITS.find((o) => o.id === 'formal-gaun')!, 'netral'))
for (const n of ['Rambut: Kepang → ditampilkan Cepol', 'Pakaian: Gaun formal → ditampilkan Blazer dan rok', 'Kacamata: belum digambar']) ok(notes.includes(n), `stand-in note "${n}" in ${JSON.stringify(notes)}`)
ok(notes.some((n) => n.startsWith('Mata: Tajam → ditampilkan')), 'eye stand-in named')
ok(standIns(exact).length === 0, 'no stand-in note for exact art')
console.log('layers self-check passed')
