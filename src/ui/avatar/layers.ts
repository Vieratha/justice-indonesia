// Avatar layer contract (addendum 01 §12). Every layer shares one 200×360 frame and anchor, so any single part can be
// swapped without touching the rest, and no image exists per combination. Pure module (no Vite APIs), so the
// coverage script and the self-check can run it under Node; the asset files themselves are listed in ./assets.ts.

import { APPEARANCE_OPTIONS, EXTRAS, HAIR_STYLES, OUTFITS, type Appearance, type Gender, type HairStyle, type Outfit } from '../../state/character.ts'

export const EXPRESSIONS = [
  { id: 'netral', label: 'Netral' }, { id: 'senang', label: 'Senang' }, { id: 'sedih', label: 'Sedih' }, { id: 'marah', label: 'Marah' },
  { id: 'terkejut', label: 'Terkejut' }, { id: 'percaya-diri', label: 'Percaya diri' }, { id: 'gugup', label: 'Gugup' }, { id: 'serius', label: 'Serius' },
] as const
export type Expression = (typeof EXPRESSIONS)[number]['id']

/** Back to front. Expression is not a layer of its own: it selects the eyes, brows and mouth variants. */
export const LAYERS = ['hair-back', 'body', 'clothing', 'head', 'marks', 'eyes', 'brows', 'nose', 'mouth', 'facial-hair', 'hair-front', 'accessories'] as const
export type Layer = (typeof LAYERS)[number]
export const LAYER_LABEL: Record<Layer, string> = {
  'hair-back': 'rambut', body: 'tubuh', clothing: 'pakaian', head: 'bentuk wajah', marks: 'tanda wajah', eyes: 'mata', brows: 'alis',
  nose: 'hidung', mouth: 'bibir', 'facial-hair': 'rambut wajah', 'hair-front': 'rambut', accessories: 'aksesori',
}

export const FRAME = { width: 200, height: 360 }
export const PORTRAIT_VIEWBOX = '68 2 64 72'
/** Height scale about the feet (100, 352) in full view. The portrait is never scaled, so it matches for every height. */
export const HEIGHT_SCALE = { pendek: 0.95, sedang: 1, tinggi: 1.04 } as const
/**
 * Full-body view: the frame plus headroom, so even art touching the frame's top edge stays visible at the tallest
 * setting (352 - 352 × 1.04 ≈ -14.1). The box is the same for every height, so heights compare to each other.
 */
export const FULL_VIEWBOX = '0 -15 200 376'

/**
 * Base character the art is painted on. It follows the character's gender identity, and art of one base is never
 * drawn on the other (art lives under art/<base>/). Tahap 7 appearance change goes through Avatar `overrides`, not here.
 */
export type AvatarBase = Gender

/**
 * Files of one variant, all on the same frame (art/README.md):
 *   href  <key>.png       painted as is (line art, details, highlights)
 *   tint  <key>.tint.png  shading, multiplied by the layer's colour (TINT) at render time
 *   iris  <key>.iris.png  iris shading, multiplied by the eye colour
 */
export type ArtFiles = { href?: string; tint?: string; iris?: string }
/** "<base>/<variant key>" → files, e.g. "perempuan/eyes/bulat/netral". */
export type AssetTable = Record<string, ArtFiles>

/** Which colour a layer's .tint file is multiplied by. Colours are never part of a variant key. */
export const TINT: Partial<Record<Layer, 'skin' | 'hair'>> = { 'hair-back': 'hair', body: 'skin', head: 'skin', eyes: 'skin', brows: 'hair', nose: 'skin', mouth: 'skin', 'facial-hair': 'hair', 'hair-front': 'hair' }

/** Extras are drawn only from their own art; a missing one is left out (and reported), never replaced by another extra. */
const OPTIONAL: readonly Layer[] = ['marks', 'facial-hair', 'accessories']
export const MARK_KEY = { mole: 'tahi-lalat', freckles: 'bintik', scar: 'bekas-luka' } as const
export const ACCESSORY_KEY = { glasses: 'kacamata', earrings: 'anting' } as const

/** The variant keys each layer is drawn with, e.g. mouth → ["mouth/penuh/senang"]; [] = layer not shown. */
export function variantKeys(a: Appearance, outfit: Outfit, expression: Expression): Record<Layer, string[]> {
  const on = <K extends string>(map: Record<string, K>, dir: string) => Object.entries(map).filter(([f]) => a[f as keyof Appearance]).map(([, k]) => `${dir}/${k}`)
  return {
    'hair-back': [`hair-back/${a.hair}`],
    body: [`body/${a.proportion}/${a.bodyType}`],
    clothing: [`clothing/${outfit.id}/${a.proportion}/${a.bodyType}`],
    head: [`head/${a.face}/${a.cheeks}`],
    marks: on(MARK_KEY, 'marks'),
    eyes: [`eyes/${a.eyes}/${expression}`],
    brows: [`brows/${a.brows}/${expression}`],
    nose: [`nose/${a.nose}`],
    mouth: [`mouth/${a.lips}/${expression}`],
    'facial-hair': a.facialHair === 'tidak-ada' ? [] : [`facial-hair/${a.facialHair}`],
    'hair-front': [`hair-front/${a.hair}`],
    accessories: on(ACCESSORY_KEY, 'accessories'),
  }
}

/** One drawn piece. used === wanted: exact art; another key: the nearest art of the same base; null: no art yet. */
export type Piece = { layer: Layer; wanted: string; used: string | null; art?: ArtFiles }

// ── Stand-ins. A missing variant is drawn with the art of the same base and layer that looks most like it: each key
// segment is scored by visual likeness (hair by length, tied/loose, fringe and texture; outfits by bottom, top and
// category; ordered options by distance in their list), earlier segments first. Ties keep the sorted key order. ──
type Opt = { id: string }
const ordinal = (list: readonly Opt[]) => (a: string, b: string) => {
  const i = list.findIndex((o) => o.id === a), j = list.findIndex((o) => o.id === b)
  return a === b ? 1 : i < 0 || j < 0 ? 0 : 1 - Math.abs(i - j) / list.length
}
const hairLike = (a: string, b: string) => {
  const x = HAIR_STYLES.find((h) => h.id === a), y = HAIR_STYLES.find((h) => h.id === b)
  if (!x || !y) return a === b ? 1 : 0
  const len = ['pendek', 'sedang', 'panjang'], tex = ['lurus', 'bergelombang', 'keriting']
  const tied = (h: HairStyle) => h.extra ?? ''
  return (a === b ? 1 : 0) + (tied(x) === tied(y) ? 6 : !tied(x) === !tied(y) ? 5 : 0) // loose vs pulled back is the silhouette
    + 8 * (1 - Math.abs(len.indexOf(x.length) - len.indexOf(y.length)) / 2)
    + (x.fringe === y.fringe ? 2 : (x.fringe === 'poni') === (y.fringe === 'poni') ? 1 : 0)
    + 2 * (1 - Math.abs(tex.indexOf(x.texture) - tex.indexOf(y.texture)) / 2)
}
const outfitLike = (a: string, b: string) => {
  const x = OUTFITS.find((o) => o.id === a), y = OUTFITS.find((o) => o.id === b)
  if (!x || !y) return a === b ? 1 : 0
  const skirt = (s: string) => s === 'rok' || s === 'gaun', tailored = (s: string) => ['blazer', 'jas', 'toga'].includes(s)
  return (a === b ? 1 : 0) + (x.bottom.style === y.bottom.style ? 4 : skirt(x.bottom.style) === skirt(y.bottom.style) ? 2 : 0)
    + (x.top.style === y.top.style ? 3 : tailored(x.top.style) === tailored(y.top.style) ? 1 : 0)
    + (x.category === y.category ? 2 : 0) + (x.top.long === y.top.long ? 1 : 0)
}
const exprLike = ordinal(EXPRESSIONS)
const O = APPEARANCE_OPTIONS
/** Likeness function per key segment of each layer. */
const LIKENESS: Record<string, ((a: string, b: string) => number)[]> = {
  'hair-back': [hairLike], 'hair-front': [hairLike], body: [ordinal(O.proportion), ordinal(O.bodyType)],
  clothing: [outfitLike, ordinal(O.proportion), ordinal(O.bodyType)], head: [ordinal(O.face), ordinal(O.cheeks)],
  eyes: [ordinal(O.eyes), exprLike], brows: [ordinal(O.brows), exprLike], mouth: [ordinal(O.lips), exprLike], nose: [ordinal(O.nose)],
}

function nearest(assets: AssetTable, base: AvatarBase, wanted: string): string | null {
  const seg = wanted.split('/'), prefix = `${base}/${seg[0]}/`, like = LIKENESS[seg[0]] ?? []
  let best: string | null = null, bestScore: number[] = []
  for (const k of Object.keys(assets).sort()) {
    if (!k.startsWith(prefix)) continue
    const s = k.slice(base.length + 1).split('/')
    if (s.length !== seg.length) continue
    const score = s.slice(1).map((v, i) => like[i]?.(seg[i + 1], v) ?? (v === seg[i + 1] ? 1 : 0))
    const i = score.findIndex((v, n) => v !== bestScore[n])
    if (best === null || (i >= 0 && score[i] > bestScore[i])) { best = k.slice(base.length + 1); bestScore = score }
  }
  return best
}

const FACE: readonly Layer[] = ['eyes', 'brows', 'mouth']
/** Every piece of a configuration, resolved against the art of its base. No art at all for the base → []. */
export function resolveAvatar(assets: AssetTable, base: AvatarBase | null, a: Appearance, outfit: Outfit, expression: Expression): Piece[] {
  if (!base || !Object.keys(assets).some((k) => k.startsWith(`${base}/`))) return []
  const piece = (layer: Layer, wanted: string): Piece => {
    const used = assets[`${base}/${wanted}`] ? wanted : OPTIONAL.includes(layer) ? null : nearest(assets, base, wanted)
    return { layer, wanted, used, art: used ? assets[`${base}/${used}`] : undefined }
  }
  const resolve = (ex: Expression) => { const keys = variantKeys(a, outfit, ex); return LAYERS.flatMap((layer) => keys[layer].map((w) => piece(layer, w))) }
  const pieces = resolve(expression)
  // One expression for the whole face: if eyes, brows or mouth lack it, all three show the neutral face (never a smiling mouth under neutral eyes).
  const mixed = pieces.some((p) => FACE.includes(p.layer) && p.used?.split('/').pop() !== expression)
  if (!mixed || expression === 'netral') return pieces
  const neutral = resolve('netral')
  return pieces.map((p, i) => FACE.includes(p.layer) ? { ...neutral[i], wanted: p.wanted } : p)
}

/**
 * Parts of a configuration that still lack their own art (shown with the nearest art or left out). A face part whose
 * art exists for its shape but not for the expression is reported as "ekspresi".
 */
export const missingLayers = (pieces: Piece[]) => [...new Set(pieces.filter((p) => p.used !== p.wanted).map((p) => {
  const expressionOnly = p.used && ['eyes', 'brows', 'mouth'].includes(p.layer) && p.used.split('/').slice(0, -1).join('/') === p.wanted.split('/').slice(0, -1).join('/')
  return expressionOnly ? 'ekspresi' : LAYER_LABEL[p.layer]
}))]

/** Label and options of each key segment per layer, for the Creator's stand-in note. */
type Named = readonly { id: string; label: string }[]
const markOpts: Named = EXTRAS.filter((e) => e.id in MARK_KEY).map((e) => ({ id: MARK_KEY[e.id as keyof typeof MARK_KEY], label: e.label }))
const accessoryOpts: Named = EXTRAS.filter((e) => e.id in ACCESSORY_KEY).map((e) => ({ id: ACCESSORY_KEY[e.id as keyof typeof ACCESSORY_KEY], label: e.label }))
const SEGMENT_NAMES: Record<Layer, [label: string, options: Named][]> = {
  'hair-back': [['Rambut', HAIR_STYLES]], 'hair-front': [['Rambut', HAIR_STYLES]],
  body: [['Proporsi', O.proportion], ['Tipe tubuh', O.bodyType]], clothing: [['Pakaian', OUTFITS], ['Proporsi', O.proportion], ['Tipe tubuh', O.bodyType]],
  head: [['Bentuk wajah', O.face], ['Pipi', O.cheeks]], eyes: [['Mata', O.eyes], ['Ekspresi', EXPRESSIONS]], brows: [['Alis', O.brows], ['Ekspresi', EXPRESSIONS]],
  mouth: [['Bibir', O.lips], ['Ekspresi', EXPRESSIONS]], nose: [['Hidung', O.nose]],
  marks: [['Tanda wajah', markOpts]], accessories: [['Aksesori', accessoryOpts]], 'facial-hair': [['Rambut wajah', O.facialHair]],
}
/**
 * What is drawn instead of the player's choice, one line per choice: "Rambut: Kepang → ditampilkan Cepol", or
 * "Kacamata: belum digambar" for an extra without art. Display only: the choice itself stays saved.
 */
export function standIns(pieces: Piece[]): string[] {
  const out = new Set<string>()
  for (const p of pieces) {
    if (p.used === p.wanted) continue
    const names = SEGMENT_NAMES[p.layer], w = p.wanted.split('/').slice(1), u = p.used?.split('/').slice(1)
    const name = (i: number, id: string) => names[i]?.[1].find((o) => o.id === id)?.label ?? id
    if (!u) { out.add(`${name(0, w[0])}: belum digambar`); continue }
    w.forEach((v, i) => { if (v !== u[i]) out.add(`${names[i]?.[0] ?? LAYER_LABEL[p.layer]}: ${name(i, v)} → ditampilkan ${name(i, u[i])}`) })
  }
  return [...out]
}

// ── Coverage manifest: for each base and each creator option, whether art exists for it. ──
type Dim = { id: string; label: string; values: readonly { id: string; label: string }[]; parts?: [dir: string, segment: number][]; note?: string }
const opts = <K extends keyof typeof APPEARANCE_OPTIONS>(k: K) => APPEARANCE_OPTIONS[k] as readonly { id: string; label: string }[]
export const COVERAGE_DIMENSIONS: Dim[] = [
  { id: 'hair', label: 'Gaya rambut', values: HAIR_STYLES, parts: [['hair-front', 0], ['hair-back', 0]] },
  { id: 'face', label: 'Bentuk wajah', values: opts('face'), parts: [['head', 0]] },
  { id: 'cheeks', label: 'Pipi', values: opts('cheeks'), parts: [['head', 1]] },
  { id: 'eyes', label: 'Bentuk mata', values: opts('eyes'), parts: [['eyes', 0]] },
  { id: 'expression', label: 'Ekspresi', values: EXPRESSIONS, parts: [['eyes', 1], ['brows', 1], ['mouth', 1]] },
  { id: 'brows', label: 'Alis', values: opts('brows'), parts: [['brows', 0]] },
  { id: 'nose', label: 'Hidung', values: opts('nose'), parts: [['nose', 0]] },
  { id: 'lips', label: 'Bibir', values: opts('lips'), parts: [['mouth', 0]] },
  { id: 'proportion', label: 'Proporsi', values: opts('proportion'), parts: [['body', 0], ['clothing', 1]] },
  { id: 'bodyType', label: 'Tipe tubuh', values: opts('bodyType'), parts: [['body', 1], ['clothing', 2]] },
  { id: 'outfit', label: 'Pakaian (katalog L/P)', values: OUTFITS.map((o) => ({ id: o.id, label: `${o.label} (${o.catalog === 'perempuan' ? 'P' : 'L'})` })), parts: [['clothing', 0]] },
  { id: 'facialHair', label: 'Rambut wajah', values: opts('facialHair').filter((o) => o.id !== 'tidak-ada'), parts: [['facial-hair', 0]] },
  { id: 'marks', label: 'Tanda wajah', values: EXTRAS.filter((e) => e.id in MARK_KEY).map((e) => ({ id: MARK_KEY[e.id as keyof typeof MARK_KEY], label: e.label })), parts: [['marks', 0]] },
  { id: 'accessories', label: 'Aksesori', values: EXTRAS.filter((e) => e.id in ACCESSORY_KEY).map((e) => ({ id: ACCESSORY_KEY[e.id as keyof typeof ACCESSORY_KEY], label: e.label })), parts: [['accessories', 0]] },
  { id: 'skin', label: 'Warna kulit', values: opts('skin'), note: 'warna di-tint saat render: tercakup bila tubuh dan wajah punya aset' },
  { id: 'hairColor', label: 'Warna rambut', values: opts('hairColor'), note: 'warna di-tint saat render: tercakup bila ada aset rambut' },
  { id: 'eyeColor', label: 'Warna mata', values: opts('eyeColor'), note: 'warna di-tint saat render: tercakup bila mata punya berkas .iris' },
  { id: 'height', label: 'Tinggi badan', values: opts('height'), note: 'skala saat render: selalu tercakup bila tubuh punya aset' },
]

export type Coverage = { id: string; label: string; note?: string; values: { id: string; label: string; covered: boolean }[] }[]
export function coverage(assets: AssetTable, base: AvatarBase): Coverage {
  const keys = Object.keys(assets).filter((k) => k.startsWith(`${base}/`)).map((k) => k.slice(base.length + 1).split('/'))
  const has = (dir: string, i?: number, v?: string) => keys.some((s) => s[0] === dir && (i === undefined || s[i + 1] === v))
  const colour: Record<string, () => boolean> = {
    skin: () => has('body') && has('head'),
    hairColor: () => has('hair-front'),
    eyeColor: () => Object.entries(assets).some(([k, f]) => k.startsWith(`${base}/eyes/`) && !!f.iris),
    height: () => has('body'),
  }
  return COVERAGE_DIMENSIONS.map(({ id, label, values, parts, note }) => ({
    id, label, note,
    values: values.map((v) => ({ id: v.id, label: v.label, covered: parts ? parts.every(([dir, i]) => has(dir, i, v.id)) : colour[id]() })),
  }))
}

/** "./art/perempuan/eyes/bulat/netral.iris.png" → key "perempuan/eyes/bulat/netral", kind "iris". Debug files (_*) are skipped. */
export function assetTable(paths: Record<string, string>): AssetTable {
  const table: AssetTable = {}
  for (const [path, url] of Object.entries(paths)) {
    const m = /^\.\/art\/((?:[^/_][^/]*\/)*[^/_.][^/.]*)(?:\.(tint|iris))?\.(?:png|webp|svg)$/.exec(path)
    if (m) (table[m[1]] ??= {})[(m[2] as 'tint' | 'iris' | undefined) ?? 'href'] = url
  }
  return table
}
