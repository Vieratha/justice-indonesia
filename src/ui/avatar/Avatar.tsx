import type { ReactNode } from 'react'
import { APPEARANCE_OPTIONS, HAIR_STYLES, type Appearance, type HairFringe, type HairLength, type HairStyle, type HairTexture, type Outfit } from '../../state/character'
import { assetFor, FRAME, LAYERS, PORTRAIT_VIEWBOX, type Expression, type Layer } from './layers'

// Layered 2D avatar renderer (addendum 01 §12). Layer order, frame and the asset registry live in ./layers.
// Every layer variant without registered art is drawn here as a placeholder SVG.

type Ctx = { a: Appearance; style: HairStyle; outfit: Outfit; expression: Expression; skin: string; hair: string; eye: string; g: { s: number; w: number; h: number; arm: number; leg: number } }

/**
 * The variant key a layer is drawn with, e.g. "mouth/penuh/senang". Original art for that key goes in
 * ./art/mouth/penuh/senang.png (shared 200×360 frame); see ./art/README.md.
 * Colour-dependent layers include the colour id so recoloured art can be supplied per colour.
 */
function variantKey(layer: Layer, c: Ctx): string | null {
  const a = c.a
  switch (layer) {
    case 'hair-back': case 'hair-front': return `${layer}/${a.hair}/${a.hairColor}`
    case 'body': return `body/${a.proportion}/${a.bodyType}/${a.skin}`
    case 'clothing': return `clothing/${c.outfit.id}/${a.proportion}/${a.bodyType}`
    case 'head': return `head/${a.face}/${a.skin}`
    case 'marks': return a.mole || a.freckles || a.scar ? `marks/${+a.mole}${+a.freckles}${+a.scar}` : null
    case 'eyes': return `eyes/${a.eyes}/${a.eyeColor}/${c.expression}`
    case 'brows': return `brows/${a.brows}/${a.hairColor}/${c.expression}`
    case 'nose': return `nose/${a.nose}/${a.skin}`
    case 'mouth': return `mouth/${a.lips}/${c.expression}`
    case 'facial-hair': return a.facialHair === 'tidak-ada' ? null : `facial-hair/${a.facialHair}/${a.hairColor}`
    case 'accessories': return a.glasses || a.earrings ? `accessories/${+a.glasses}${+a.earrings}` : null
  }
}

const shade = (hex: string, f: number) => '#' + [1, 3, 5].map((i) => Math.round(Math.min(255, parseInt(hex.slice(i, i + 2), 16) * f)).toString(16).padStart(2, '0')).join('')

// ── Placeholder drawings ──
// Hair is drawn from the catalog parameters (length, texture, fringe, extra), so every catalog entry changes the preview.
type Pt = [number, number]
/** Smooth path through points (quadratic segments through the midpoints). */
function smooth(pts: Pt[]): string {
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i], [nx, ny] = pts[i + 1]
    d += ` Q${x.toFixed(1)},${y.toFixed(1)} ${((x + nx) / 2).toFixed(1)},${((y + ny) / 2).toFixed(1)}`
  }
  const [lx, ly] = pts.at(-1)!
  return `${d} L${lx.toFixed(1)},${ly.toFixed(1)}`
}
const WAVE: Record<HairTexture, { amp: number; freq: number; spread: number }> = {
  lurus: { amp: 0, freq: 0, spread: 38 }, bergelombang: { amp: 3, freq: 0.32, spread: 44 }, keriting: { amp: 4.5, freq: 0.75, spread: 52 },
}
const BOTTOM: Record<HairLength, number> = { pendek: 86, sedang: 120, panjang: 180 }

/** Back silhouette: crown, both sides down to the hair length, a soft bottom edge. */
function hairBackPath(h: HairStyle): string {
  const w = WAVE[h.texture], bottom = BOTTOM[h.length]
  const side = (dir: -1 | 1): Pt[] => {
    const pts: Pt[] = []
    for (let y = 70; y <= bottom; y += 6) {
      const t = (y - 70) / Math.max(1, bottom - 70)
      pts.push([100 + dir * (35 + (w.spread - 35) * t + w.amp * Math.sin(y * w.freq)), y])
    }
    return pts
  }
  const left = side(-1), right = side(1).reverse()
  const scallops = h.texture === 'keriting' ? 5 : 2
  const edge: Pt[] = Array.from({ length: scallops + 1 }, (_, i) => [left.at(-1)![0] + ((right[0][0] - left.at(-1)![0]) * i) / scallops, bottom + (i % 2 ? -6 : 0)])
  const crown: Pt[] = [[right.at(-1)![0], 70], [132, 34], [100, 20], [68, 34]]
  return smooth([...left, ...edge, ...right, ...crown, left[0]]) + ' Z'
}

const FRINGE: Record<HairFringe, string> = {
  cepak: 'M72,62 Q72,30 100,30 Q128,30 128,62 Q121,47 100,45 Q79,47 72,62 Z',
  samping: 'M70,70 Q66,27 100,27 Q134,27 130,70 Q127,52 113,45 Q97,55 77,51 Q72,58 70,70 Z',
  tengah: 'M69,70 Q66,26 100,26 Q134,26 131,70 Q128,50 112,44 Q104,42 100,48 Q96,42 88,44 Q72,50 69,70 Z',
  poni: 'M69,72 Q66,25 100,25 Q134,25 131,72 L129,57 Q100,53 71,57 Z',
  jabrik: 'M70,66 Q70,34 76,32 L73,19 L86,28 L88,13 L98,26 L105,11 L110,27 L121,16 L120,31 L131,25 Q131,42 130,66 Q124,48 100,46 Q78,48 70,66 Z',
  undercut: 'M75,58 Q72,30 100,26 Q128,24 130,44 L130,52 Q120,40 104,42 Q90,48 76,51 Z',
}

function hairBack(c: Ctx): ReactNode {
  const h = c.style
  if (h.extra === 'cepol') return <circle cx={100} cy={24} r={13} fill={c.hair} />
  if (h.extra === 'ikat') return <path d="M126,44 Q150,52 146,104 Q144,140 134,150 Q130,120 132,96 Q130,66 120,52 Z" fill={c.hair} />
  if (h.extra === 'kepang') return <g fill={c.hair}>{Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx={126 + i * 1.2} cy={62 + i * 14} rx={7 - i * 0.3} ry={8} />)}</g>
  if (h.length === 'pendek' && h.texture === 'lurus') return null
  return <path d={hairBackPath(h)} fill={c.hair} />
}

function hairFront(c: Ctx): ReactNode {
  const h = c.style, dark = shade(c.hair, 0.72)
  const tied = !!h.extra
  const lock = h.length === 'pendek' || tied ? 0 : BOTTOM[h.length] - (h.length === 'panjang' ? 60 : 22)
  return (
    <g fill={c.hair}>
      {h.fringe === 'undercut' && [-1, 1].map((d) => <path key={d} d={`M${100 + d * 31},72 L${100 + d * 29},50 L${100 + d * 22},48 L${100 + d * 24},66 Z`} opacity={0.55} />)}
      <path d={FRINGE[h.fringe]} />
      {lock > 0 && [-1, 1].map((d) => <path key={d} d={`M${100 + d * 34},60 Q${100 + d * 38},${lock - 20} ${100 + d * 33},${lock} L${100 + d * 27},${lock - 8} Q${100 + d * 30},${lock - 28} ${100 + d * 28},62 Z`} />)}
      {h.texture === 'keriting' && [76, 86, 96, 106, 116, 124].map((x, i) => <circle key={x} cx={x} cy={i % 2 ? 36 : 40} r={6} />)}
      {h.texture === 'bergelombang' && <path d="M80,40 q6,6 12,0 t12,0 M90,34 q5,5 10,0 t10,0" fill="none" stroke={dark} strokeWidth={1.3} strokeLinecap="round" />}
      {h.texture === 'lurus' && h.fringe !== 'cepak' && <path d="M88,32 Q96,40 98,48 M110,31 Q106,40 108,46" fill="none" stroke={dark} strokeWidth={1} strokeLinecap="round" opacity={0.6} />}
    </g>
  )
}

function eye(x: number, c: Ctx, side: -1 | 1): ReactNode {
  const y = 72, ex = c.expression
  const lash = shade(c.hair, 0.6)
  if (ex === 'senang') return <path key={x} d={`M${x - 6},${y + 1} Q${x},${y - 5} ${x + 6},${y + 1}`} fill="none" stroke={lash} strokeWidth={2} strokeLinecap="round" />
  const big = ex === 'terkejut' ? 1.2 : 1
  const [rx, ry, ir] = { bulat: [6, 7, 4.5], sipit: [6.5, 4, 3.4], tajam: [6.5, 5, 3.8] }[c.a.eyes].map((v, i) => (i < 2 ? v * big : ex === 'terkejut' ? v * 0.7 : v))
  const dx = ex === 'gugup' ? 1.5 * side : 0
  const white = c.a.eyes === 'tajam'
    ? <path d={`M${x - rx},${y} Q${x},${y - ry * 1.5} ${x + rx},${y - 1} Q${x},${y + ry * 1.2} ${x - rx},${y} Z`} fill="#fbfaf7" />
    : <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fbfaf7" />
  return (
    <g key={x}>
      {white}
      <circle cx={x + dx} cy={y + 0.5} r={ir} fill={c.eye} />
      <circle cx={x + dx} cy={y + 0.5} r={ir * 0.45} fill="#111" />
      <circle cx={x + dx - ir * 0.35} cy={y - ir * 0.35} r={ir * 0.3} fill="#fff" />
      <path d={`M${x - rx - 0.5},${y - ry * 0.35} Q${x},${y - ry * 1.25} ${x + rx + 0.5},${y - ry * 0.35}`} fill="none" stroke={lash} strokeWidth={1.8} strokeLinecap="round" />
    </g>
  )
}

function brow(x: number, c: Ctx, side: -1 | 1): ReactNode {
  const w = { tipis: 1.4, lurus: 2.4, tebal: 3.8 }[c.a.brows]
  // Positive angle lowers the inner end.
  const [angle, dy] = ({ netral: [0, 0], senang: [-4, -1], sedih: [-14, -1], marah: [16, 1], terkejut: [-4, -4], 'percaya-diri': [side === 1 ? -6 : 4, side === 1 ? -3 : 0], gugup: [-9, -1], serius: [7, 1] } as const)[c.expression]
  return <line key={x} x1={x - 6} y1={60 + dy} x2={x + 6} y2={60 + dy} stroke={shade(c.hair, 0.85)} strokeWidth={w} strokeLinecap="round" transform={`rotate(${angle * -side} ${x} ${60 + dy})`} />
}

const MOUTH: Record<Expression, string> = {
  netral: 'M93,94 Q100,96.5 107,94',
  senang: 'M92,92 Q100,103 108,92 Z',
  sedih: 'M93,97 Q100,91.5 107,97',
  marah: 'M93,96.5 Q100,93 107,96.5',
  terkejut: '',
  'percaya-diri': 'M93,94.5 Q101,97 108,91',
  gugup: 'M92,95 q2,-2 4,0 t4,0 t4,0 t4,0',
  serius: 'M94,95 L106,95',
}

function torso(c: Ctx, bottom = 234) {
  const { s, w, h } = c.g
  return `M${100 - s},124 Q100,114 ${100 + s},124 L${100 + w},196 L${100 + h},${bottom} L${100 - h},${bottom} L${100 - w},196 Z`
}

const DRAW: Record<Layer, (c: Ctx) => ReactNode> = {
  'hair-back': hairBack,
  body: (c) => {
    const { s, h, arm, leg } = c.g
    return (
      <g>
        <rect x={92} y={94} width={16} height={32} rx={4} fill={shade(c.skin, 0.92)} />
        <path d={torso(c)} fill={c.skin} />
        {[-1, 1].map((d) => <line key={`a${d}`} x1={100 + d * (s - 4)} y1={130} x2={100 + d * (s + 6)} y2={234} stroke={c.skin} strokeWidth={arm} strokeLinecap="round" />)}
        {[-1, 1].map((d) => <line key={`l${d}`} x1={100 + d * h * 0.5} y1={232} x2={100 + d * (h * 0.5 - 2)} y2={342} stroke={c.skin} strokeWidth={leg} strokeLinecap="round" />)}
      </g>
    )
  },
  clothing: (c) => {
    const { s, w, h, arm, leg } = c.g
    const o = c.outfit, top = o.top.color, inner = o.top.inner ?? shade(top, 1.25)
    const b = o.bottom
    const legsTo = b.style === 'celana-pendek' ? 278 : 336
    return (
      <g>
        {b.style === 'celana' || b.style === 'celana-pendek'
          ? [-1, 1].map((d) => <line key={d} x1={100 + d * h * 0.5} y1={226} x2={100 + d * (h * 0.5 - 2)} y2={legsTo} stroke={b.color} strokeWidth={leg + 3} strokeLinecap="butt" />)
          : <path d={b.style === 'rok' ? `M${100 - h},226 L${100 + h},226 L${100 + h + 8},292 L${100 - h - 8},292 Z` : `M${100 - w},190 L${100 + w},190 L${100 + h + 16},318 L${100 - h - 16},318 Z`} fill={b.color} />}
        {o.top.style === 'toga'
          ? <path d={`M${100 - s - 4},124 Q100,112 ${100 + s + 4},124 L${100 + h + 18},300 L${100 - h - 18},300 Z`} fill={top} />
          : <path d={torso(c, b.style === 'gaun' ? 200 : 240)} fill={top} />}
        {[-1, 1].map((d) => <line key={`s${d}`} x1={100 + d * (s - 4)} y1={128} x2={100 + d * (s + (o.top.long ? 5.5 : 1.5))} y2={o.top.long ? 222 : 156} stroke={top} strokeWidth={arm + 3} strokeLinecap="round" />)}
        {/* Front details */}
        {(o.top.style === 'blazer' || o.top.style === 'jas' || o.top.style === 'toga' || o.top.style === 'cardigan') && (
          <path d={`M${100 - 11},120 L100,${o.top.style === 'cardigan' ? 236 : 168} L${100 + 11},120 Z`} fill={inner} />
        )}
        {o.top.style === 'toga' && <path d="M93,121 L100,136 L107,121 Z" fill="#f3f1ea" />}
        {o.top.style === 'jas' && <path d="M98,128 L102,128 L103,160 L100,166 L97,160 Z" fill="#7a2f34" />}
        {o.top.style === 'kemeja' && <path d="M90,118 L100,130 L110,118 L106,116 L100,124 L94,116 Z" fill={shade(top, 1.2)} />}
        {o.top.style === 'kaos' && <path d="M91,119 Q100,128 109,119" fill="none" stroke={shade(top, 0.8)} strokeWidth={2} />}
        {o.top.style === 'hoodie' && <><path d="M86,118 Q100,132 114,118 Q112,110 100,110 Q88,110 86,118 Z" fill={shade(top, 0.85)} /><rect x={86} y={196} width={28} height={16} rx={4} fill={shade(top, 0.9)} /></>}
        {o.top.style === 'batik' && Array.from({ length: 12 }, (_, i) => <circle key={i} cx={100 + ((i % 4) - 1.5) * 12} cy={142 + Math.floor(i / 4) * 26} r={3.2} fill="none" stroke={inner} strokeWidth={1.4} />)}
        {[-1, 1].map((d) => <ellipse key={`f${d}`} cx={100 + d * (h * 0.5 - 2)} cy={346} rx={leg * 0.75} ry={5} fill={o.shoes} />)}
      </g>
    )
  },
  head: (c) => {
    const f = c.a.face
    return (
      <g fill={c.skin}>
        <ellipse cx={72} cy={74} rx={5} ry={7} />
        <ellipse cx={128} cy={74} rx={5} ry={7} />
        {f === 'oval' && <ellipse cx={100} cy={70} rx={28} ry={34} />}
        {f === 'bulat' && <ellipse cx={100} cy={71} rx={31} ry={32} />}
        {f === 'persegi' && <path d="M72,52 Q72,36 100,36 Q128,36 128,52 L128,84 Q126,100 100,104 Q74,100 72,84 Z" />}
        {c.expression === 'senang' && <><ellipse cx={84} cy={84} rx={5} ry={2.5} fill="#e88f86" opacity={0.35} /><ellipse cx={116} cy={84} rx={5} ry={2.5} fill="#e88f86" opacity={0.35} /></>}
      </g>
    )
  },
  marks: (c) => (
    <g>
      {c.a.mole && <circle cx={111} cy={97} r={1.1} fill="#3a2a22" />}
      {c.a.freckles && [[83, 81], [87, 83], [85, 86], [113, 81], [117, 83], [115, 86]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={0.8} fill={shade(c.skin, 0.7)} />)}
      {c.a.scar && <path d="M117,77 L123,86" stroke={shade(c.skin, 0.75)} strokeWidth={1.3} strokeLinecap="round" />}
    </g>
  ),
  eyes: (c) => <g>{eye(88, c, -1)}{eye(112, c, 1)}{c.expression === 'gugup' && <path d="M126,52 q3,5 0,7 q-3,-2 0,-7 Z" fill="#9fc6e6" />}</g>,
  brows: (c) => <g>{brow(88, c, -1)}{brow(112, c, 1)}</g>,
  nose: (c) => {
    const st = shade(c.skin, 0.75)
    return { kecil: <path d="M99,84 L101,85.5" stroke={st} strokeWidth={1.4} strokeLinecap="round" />, sedang: <path d="M100,78 L98,86 L101.5,86.5" fill="none" stroke={st} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />, mancung: <path d="M101,74 L97.5,86 Q99.5,88 102.5,86.5" fill="none" stroke={st} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" /> }[c.a.nose]
  },
  mouth: (c) => {
    const w = { tipis: 1.4, sedang: 2, penuh: 2.8 }[c.a.lips]
    if (c.expression === 'terkejut') return <ellipse cx={100} cy={95.5} rx={3.5} ry={4.5} fill="#7d3a3a" />
    const d = MOUTH[c.expression]
    return d.endsWith('Z') ? <path d={d} fill="#7d3a3a" stroke="#7d3a3a" strokeWidth={w * 0.5} strokeLinejoin="round" /> : <path d={d} fill="none" stroke="#9c4a45" strokeWidth={w} strokeLinecap="round" />
  },
  'facial-hair': (c) => c.a.facialHair === 'kumis'
    ? <path d="M91,90.5 Q100,86 109,90.5 Q100,89 91,90.5 Z" fill={c.hair} stroke={c.hair} strokeWidth={1.6} strokeLinejoin="round" />
    : <path d="M75,86 Q78,104 100,106 Q122,104 125,86 Q122,98 100,100 Q78,98 75,86 Z" fill={c.hair} opacity={0.45} />,
  'hair-front': hairFront,
  accessories: (c) => (
    <g>
      {c.a.earrings && [72, 128].map((x) => <circle key={x} cx={x} cy={82} r={2.2} fill="#c9a24a" />)}
      {c.a.glasses && <g fill="none" stroke="#2a2a2e" strokeWidth={1.6}><rect x={79} y={65} width={18} height={14} rx={4} /><rect x={103} y={65} width={18} height={14} rx={4} /><path d="M97,71 Q100,69 103,71" /></g>}
    </g>
  ),
}

const colorOf = <K extends 'skin' | 'eyeColor' | 'hairColor'>(k: K, id: string) => (APPEARANCE_OPTIONS[k] as readonly { id: string; color: string }[]).find((o) => o.id === id)!.color

export function Avatar({ appearance: a, outfit, expression = 'netral', view = 'full', label, className = '' }: { appearance: Appearance; outfit: Outfit; expression?: Expression; view?: 'full' | 'portrait'; label: string; className?: string }) {
  const m = { ramping: 0.9, sedang: 1, berisi: 1.15 }[a.bodyType]
  const [s, w, h] = { 'bahu-lebar': [40, 29, 29], seimbang: [35, 27, 30], 'pinggul-lebar': [31, 23, 35] }[a.proportion].map((v) => v * m)
  const c: Ctx = { a, style: HAIR_STYLES.find((h) => h.id === a.hair) as HairStyle, outfit, expression, skin: colorOf('skin', a.skin), hair: colorOf('hairColor', a.hairColor), eye: colorOf('eyeColor', a.eyeColor), g: { s, w, h, arm: 11 * m, leg: 14 * m } }
  const scale = view === 'full' ? { pendek: 0.95, sedang: 1, tinggi: 1.04 }[a.height] : 1

  return (
    <svg viewBox={view === 'full' ? `0 0 ${FRAME.width} ${FRAME.height}` : PORTRAIT_VIEWBOX} role="img" aria-label={label} className={className}>
      <g transform={`translate(100 352) scale(${scale}) translate(-100 -352)`}>
        {LAYERS.map((layer) => {
          const key = variantKey(layer, c)
          if (!key) return null
          const asset = assetFor(key)
          return <g key={layer} data-layer={layer}>{asset ? <image href={asset} width={FRAME.width} height={FRAME.height} /> : DRAW[layer](c)}</g>
        })}
      </g>
    </svg>
  )
}
