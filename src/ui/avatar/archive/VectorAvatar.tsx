import { useId, type ReactNode } from 'react'
import { APPEARANCE_OPTIONS, HAIR_STYLES, type Appearance, type HairStyle, type Outfit } from '../../../state/character'
import { FRAME, LAYERS, PORTRAIT_VIEWBOX, type Expression, type Layer } from '../layers'

// Layered 2D avatar renderer (addendum 01 §12). Layer order, frame and the asset registry live in ../layers.
// Visual direction (prototype): modern anime / visual-novel style — ~7-head proportions, dark line art, two-tone cel
// shading with light from the upper left, large layered eyes, hair built from pointed locks with a highlight band.
// ARCHIVED: hand-authored vector art from Tahap 2, replaced by the illustrated renderer (../Avatar.tsx). Nothing imports
// this file; it stays type-checked so it can be revived or compared against. See ./README.md.

type Geo = { S: number; C: number; W: number; H: number }
type Ctx = { a: Appearance; style: HairStyle; outfit: Outfit; expression: Expression; skin: string; hair: string; eye: string; geo: Geo; uid: string }

// ── Colour helpers ──
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const hex = (v: number[]) => '#' + v.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('')
/** Darker (f < 1) or brighter (f > 1) version of a colour. */
const shade = (c: string, f: number) => hex(rgb(c).map((x) => x * f))
/** Blend toward another colour; used for highlights so black hair still gets a visible sheen. */
const mix = (c: string, to: string, t: number) => { const a = rgb(c), b = rgb(to); return hex(a.map((x, i) => x + (b[i] - x) * t)) }
/** Line-art colour for a fill: a deep, slightly warm version of it. */
const line = (c: string) => mix(shade(c, 0.42), '#2a1712', 0.35)

const LW = 0.7 // line-art width in frame units

/** A filled shape with line art and a cel-shadow on the side away from the light (upper left). */
function Cel({ id, d, fill, shadow = 0.82, cut, stroke = true }: { id: string; d: string; fill: string; shadow?: number; cut?: string; stroke?: boolean }) {
  return (
    <g>
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill={fill} />
      {cut && <path d={cut} fill={shade(fill, shadow)} clipPath={`url(#${id})`} />}
      {stroke && <path d={d} fill="none" stroke={line(fill)} strokeWidth={LW} strokeLinejoin="round" />}
    </g>
  )
}

// ── Head and face (head centre ≈ (100, 38); eyes at y 44) ──
/** Lower-cheek offset per cheek option (frame units, outward). */
const CHEEK: Record<Appearance['cheeks'], number> = { normal: 0, 'sedikit-berisi': 1.2, berisi: 2.6, tirus: -2 }
/** Face outline for a face shape; cheeks move the lower-cheek control points, so every shape takes every cheek option. */
function facePath(a: Appearance): string {
  const k = CHEEK[a.cheeks]
  const [x0, y0, x1, y1, rest] = {
    oval: [82, 48, 86, 56, '92,62 C95,65 98,67 100,67 C102,67 105,65 108,62'],
    bulat: [81, 49, 86, 58, '93,63 C96,65 98,66 100,66 C102,66 104,65 107,63'],
    persegi: [81, 47, 82.5, 55, '87.5,60 C92,64 96.5,66 100,66 C103.5,66 108,64 112.5,60'],
  }[a.face] as [number, number, number, number, string]
  const L = x0, R = 200 - x0
  return `M${L},34 C${L - k * 0.4},${y0} ${x1 - k},${y1} ${rest} C${200 - x1 + k},${y1} ${R + k * 0.4},${y0} ${R},34 C${R},${L === 82 ? 22 : 21} 110,${L === 82 ? 14 : 13} 100,${L === 82 ? 14 : 13} C90,${L === 82 ? 14 : 13} ${L},${L === 82 ? 22 : 21} ${L},34 Z`
}

type EyeShape = { w: number; h: number; tilt: number }
const EYES: Record<Appearance['eyes'], EyeShape> = { bulat: { w: 6.4, h: 5.6, tilt: 0 }, sipit: { w: 6.8, h: 3.4, tilt: 0.4 }, tajam: { w: 6.8, h: 4.4, tilt: 1.6 } }
/** How open the lid is and how big the iris is, per expression. */
const LOOK: Record<Expression, { open: number; iris: number; dx: number }> = {
  netral: { open: 1, iris: 1, dx: 0 }, senang: { open: 0, iris: 1, dx: 0 }, sedih: { open: 0.85, iris: 1, dx: 0 }, marah: { open: 0.72, iris: 0.95, dx: 0 },
  terkejut: { open: 1.18, iris: 0.78, dx: 0 }, 'percaya-diri': { open: 0.8, iris: 1, dx: 0 }, gugup: { open: 0.95, iris: 0.9, dx: 1.1 }, serius: { open: 0.78, iris: 1, dx: 0 },
}

function eye(cx: number, s: -1 | 1, c: Ctx): ReactNode {
  const cy = 44, { w, tilt } = EYES[c.a.eyes], look = LOOK[c.expression]
  const lash = mix(shade(c.hair, 0.35), '#1b1110', 0.6)
  const inner = cx - s * w * 0.95, outer = cx + s * w
  if (look.open === 0) {
    // Closed, smiling eye: a single thick arc with a small outer flick.
    return <path key={cx} d={`M${inner},${cy + 0.6} Q${cx},${cy - 4.6} ${outer},${cy + 0.2} L${outer + s * 1.2},${cy + 1.2}`} fill="none" stroke={lash} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
  }
  const h = EYES[c.a.eyes].h * look.open
  const top = cy - h, outerY = cy - tilt - h * 0.15
  const white = `M${inner},${cy + 0.6} C${inner + s * 1.5},${top + 0.5} ${cx + s * w * 0.55},${top - 0.6} ${outer},${outerY} C${outer - s * 0.6},${cy + h * 0.55} ${cx + s * w * 0.4},${cy + h * 0.95} ${cx},${cy + h * 0.92} C${cx - s * w * 0.5},${cy + h * 0.9} ${inner + s * 0.8},${cy + h * 0.5} ${inner},${cy + 0.6} Z`
  const ix = cx + s * 0.3 + look.dx, iy = cy + 0.7, rx = w * 0.6 * look.iris, ry = Math.max(4.2, EYES[c.a.eyes].h) * 0.92 * look.iris
  const clip = `${c.uid}-eye${s}`
  return (
    <g key={cx}>
      <clipPath id={clip}><path d={white} /></clipPath>
      <path d={white} fill="#fdfaf6" />
      <g clipPath={`url(#${clip})`}>
        {/* Lid shadow on the eyeball, then the iris with a dark rim, a gradient and the pupil. */}
        <ellipse cx={ix} cy={iy} rx={rx} ry={ry} fill={`url(#${c.uid}-iris)`} stroke={shade(c.eye, 0.4)} strokeWidth={0.5} />
        <ellipse cx={ix} cy={iy + 0.4} rx={rx * 0.42} ry={ry * 0.5} fill={shade(c.eye, 0.22)} />
        <ellipse cx={ix} cy={iy + ry * 0.45} rx={rx * 0.7} ry={ry * 0.32} fill={mix(c.eye, '#ffffff', 0.35)} opacity={0.55} />
        <path d={`M${inner - 2},${top - 3} L${outer + 2},${outerY - 3} L${outer + 2},${outerY + 1.4} Q${cx},${top + 2.2} ${inner - 2},${cy + 1} Z`} fill="#6d5a63" opacity={0.28} />
        <ellipse cx={ix - 1.5} cy={iy - ry * 0.38} rx={1.5} ry={1.25} fill="#fff" />
        <circle cx={ix + 1.4} cy={iy + ry * 0.38} r={0.6} fill="#fff" opacity={0.9} />
      </g>
      {/* Upper lash line: a filled crescent, thickest at the outer corner, with a flick. */}
      <path d={`M${inner - s * 0.3},${cy + 0.9} C${inner + s * 1.3},${top - 0.6} ${cx + s * w * 0.55},${top - 1.9} ${outer + s * 0.6},${outerY - 0.6} L${outer + s * 1.9},${outerY + 0.6} L${outer + s * 0.4},${outerY + 0.9} C${cx + s * w * 0.5},${top - 0.1} ${inner + s * 1.4},${top + 0.9} ${inner + s * 0.3},${cy + 0.8} Z`} fill={lash} />
      <path d={`M${cx + s * w * 0.15},${cy + h * 0.98} Q${cx + s * w * 0.75},${cy + h * 0.82} ${outer - s * 0.2},${outerY + 1.6}`} fill="none" stroke={lash} strokeWidth={0.5} strokeLinecap="round" opacity={0.8} />
      <path d={`M${cx - s * w * 0.35},${top - 2.4} Q${cx + s * w * 0.35},${top - 3.3} ${outer - s * 0.4},${outerY - 2}`} fill="none" stroke={shade(c.skin, 0.6)} strokeWidth={0.45} strokeLinecap="round" />
    </g>
  )
}

function brow(cx: number, s: -1 | 1, c: Ctx): ReactNode {
  const t = { tipis: 0.9, lurus: 1.4, tebal: 2.1 }[c.a.brows]
  const [angle, dy] = ({ netral: [0, 0], senang: [-4, -0.6], sedih: [-15, -0.6], marah: [17, 1.2], terkejut: [-4, -2.6], 'percaya-diri': [s === 1 ? -7 : 4, s === 1 ? -1.6 : 0], gugup: [-10, -0.6], serius: [8, 0.8] } as const)[c.expression]
  const y = 35.5 + dy, inner = cx - s * 5, outer = cx + s * 6.5
  const d = `M${inner},${y + t * 0.4} Q${cx},${y - 2.1} ${outer},${y + 0.6} Q${cx},${y - 2.1 + t} ${inner},${y + t * 0.4 + t} Z`
  return <path key={cx} d={d} fill={shade(c.hair, 0.8)} stroke={line(c.hair)} strokeWidth={0.3} transform={`rotate(${angle * -s} ${cx} ${y})`} />
}

const MOUTH: Record<Expression, (c: Ctx) => ReactNode> = {
  netral: (c) => <path d="M97,58.6 Q100,59.4 103,58.6" fill="none" stroke={lipLine(c)} strokeWidth={lipW(c)} strokeLinecap="round" />,
  senang: () => <g><path d="M95.6,57.4 Q100,63.4 104.4,57.4 Q100,58.6 95.6,57.4 Z" fill="#9b3c40" stroke="#5e2326" strokeWidth={0.5} strokeLinejoin="round" /><path d="M97.6,60.6 Q100,62.4 102.4,60.6 Q100,60 97.6,60.6 Z" fill="#e0868a" /></g>,
  sedih: (c) => <path d="M97,59.6 Q100,57.8 103,59.6" fill="none" stroke={lipLine(c)} strokeWidth={lipW(c)} strokeLinecap="round" />,
  marah: (c) => <path d="M96.6,59 L99,58.3 L101,58.3 L103.4,59.2" fill="none" stroke={lipLine(c)} strokeWidth={lipW(c)} strokeLinecap="round" strokeLinejoin="round" />,
  terkejut: () => <ellipse cx={100} cy={59.2} rx={1.9} ry={2.4} fill="#8e363b" stroke="#5e2326" strokeWidth={0.5} />,
  'percaya-diri': (c) => <path d="M97,59 Q100.5,59.8 103.6,57.6" fill="none" stroke={lipLine(c)} strokeWidth={lipW(c)} strokeLinecap="round" />,
  gugup: (c) => <path d="M96.6,59 q0.85,-0.8 1.7,0 t1.7,0 t1.7,0 t1.7,0" fill="none" stroke={lipLine(c)} strokeWidth={lipW(c) * 0.9} strokeLinecap="round" />,
  serius: (c) => <path d="M97.4,58.8 L102.6,58.8" fill="none" stroke={lipLine(c)} strokeWidth={lipW(c)} strokeLinecap="round" />,
}
const lipW = (c: Ctx) => ({ tipis: 0.55, sedang: 0.75, penuh: 0.95 }[c.a.lips])
const lipLine = (c: Ctx) => mix(shade(c.skin, 0.45), '#7a2c30', 0.5)

// ── Hair: pointed locks over a cap, a back silhouette by length and texture, a highlight band ──
type Lock = [x0: number, x1: number, tipX: number, tipY: number, bend: number]
/** One pointed lock hanging from a base (x0..x1 at y0) to a tip; `bend` curves it sideways. */
const lockPath = ([x0, x1, tx, ty, bend]: Lock, y0 = 22) =>
  `M${x0},${y0} Q${(x0 + tx) / 2 + bend},${y0 + (ty - y0) * 0.6} ${tx},${ty} Q${(x1 + tx) / 2 + bend},${y0 + (ty - y0) * 0.5} ${x1},${y0} Z`

const CAP = 'M78.5,40 C76,17 88,8.5 100,8.5 C112,8.5 124,17 121.5,40 C119,30 112,24 100,23.5 C88,24 81,30 78.5,40 Z'
const FRINGE: Record<HairStyle['fringe'], { cap: string; locks: Lock[] }> = {
  poni: { cap: CAP, locks: [[79, 87, 80.5, 41, -0.5], [84.5, 93, 87, 41.5, 0.3], [90.5, 99, 93.5, 40.5, 0.4], [97, 105, 100.5, 41.5, 0.4], [103, 111.5, 107, 40.5, 0.6], [109, 117, 113.5, 41.5, 0.6], [114, 121.5, 120, 40.5, 0.5]] },
  samping: { cap: CAP, locks: [[78.5, 86, 79.5, 43, -1], [83, 93, 89, 40, 2], [89, 100, 98, 41, 3], [96, 107, 108, 37.5, 3], [104, 114, 116.5, 33.5, 2.5], [111, 121.5, 121.5, 31, 1.5]] },
  tengah: { cap: CAP, locks: [[78.5, 86, 79, 44, -1], [83, 92, 82.5, 41, -2.5], [88, 99.5, 87, 37.5, -3], [100.5, 112, 113, 37.5, 3], [108, 117, 117.5, 41, 2.5], [114, 121.5, 121, 44, 1]] },
  cepak: { cap: 'M79.5,36 C77.5,17 88.5,10 100,10 C111.5,10 122.5,17 120.5,36 C118.5,27 111,22 100,21.5 C89,22 81.5,27 79.5,36 Z', locks: [[82, 90, 85, 26.5, 0], [89, 98, 93, 25, 0], [97, 106, 101.5, 25, 0], [105, 113, 109, 25.5, 0], [112, 119, 116, 27.5, 0]] },
  jabrik: { cap: CAP, locks: [[79, 88, 80, 36, -1], [85, 95, 89, 33.5, 1], [93, 103, 99, 34.5, 1.5], [101, 111, 109, 33, 2], [108, 118, 118, 35.5, 1.5], [115, 121.5, 121, 39, 1]] },
  undercut: { cap: 'M80,36 C78,14 90,7 102,7.5 C114,8 123,16 121,34 C117,24 110,20 98,21 C89,22 83,28 80,36 Z', locks: [[84, 96, 96, 28, 4], [93, 106, 109, 26.5, 4], [102, 114, 118.5, 28.5, 3], [110, 120, 121, 33, 1.5]] },
}
/** Spikes above the crown for "jabrik". */
const SPIKES: Lock[] = [[80, 90, 76, 14, -2], [88, 98, 87, 3, -1], [96, 106, 101, 0, 0], [104, 114, 114, 3, 1], [111, 120, 124, 13, 2]]

const BOTTOM: Record<HairStyle['length'], number> = { pendek: 50, sedang: 92, panjang: 168 }

/** Back silhouette: both sides from the temples down to the length, ending in pointed (or curled) tips. */
function hairBackPath(h: HairStyle): string {
  const bottom = BOTTOM[h.length]
  const amp = { lurus: 0, bergelombang: 2.6, keriting: 3.4 }[h.texture]
  const spread = { lurus: 0, bergelombang: 2.5, keriting: 5 }[h.texture]
  const sideX = (y: number, dir: number) => {
    const t = Math.min(1, Math.max(0, (y - 40) / Math.max(1, bottom - 40)))
    const flare = h.length === 'panjang' ? 9 : h.length === 'sedang' ? 6 : 1
    return 100 + dir * (23 + flare * t + spread * Math.sin(Math.PI * Math.min(1, t * 1.2)) * 0.8 + amp * Math.sin(y * 0.28))
  }
  const pts: string[] = [`M${sideX(40, -1).toFixed(1)},40`]
  for (let y = 46; y < bottom - 6; y += 6) pts.push(`L${sideX(y, -1).toFixed(1)},${y}`)
  // Tips along the bottom edge, left to right: pointed for straight/wavy, rounded for curly.
  const n = h.length === 'pendek' ? 4 : 7
  const xl = sideX(bottom - 6, -1), xr = sideX(bottom - 6, 1)
  for (let i = 1; i <= n; i++) {
    const x = xl + ((xr - xl) * i) / n
    const tipY = bottom + (i % 2 ? -1 : 3) - (h.length === 'pendek' ? 0 : Math.abs(i - n / 2) * -0.6)
    if (h.texture === 'keriting') pts.push(`Q${(x - (xr - xl) / n / 2).toFixed(1)},${(tipY + 5).toFixed(1)} ${x.toFixed(1)},${(bottom - 4).toFixed(1)}`)
    else pts.push(`L${(x - (xr - xl) / n / 2).toFixed(1)},${tipY.toFixed(1)} L${x.toFixed(1)},${(bottom - 6).toFixed(1)}`)
  }
  for (let y = bottom - 12; y >= 46; y -= 6) pts.push(`L${sideX(y, 1).toFixed(1)},${y}`)
  pts.push(`L${sideX(40, 1).toFixed(1)},40 C125,14 112,5.5 100,5.5 C88,5.5 75,14 ${sideX(40, -1).toFixed(1)},40 Z`)
  return pts.join(' ')
}

function hairBack(c: Ctx): ReactNode {
  const h = c.style, base = shade(c.hair, 0.86)
  const nape = 'M78,40 C75,15 88,6 100,6 C112,6 125,15 122,40 L119.5,50 Q100,56 80.5,50 Z'
  const extra = h.extra === 'cepol'
    ? <Cel id={`${c.uid}-bun`} d="M88,12 C86,2 92,-3 100,-3 C108,-3 114,2 112,12 C108,16 92,16 88,12 Z" fill={base} cut="M100,-4 L116,-4 L116,18 L100,18 Z" />
    : h.extra === 'ikat'
      ? <Cel id={`${c.uid}-tail`} d="M112,30 C130,32 136,52 134,78 C133,96 128,112 121,122 L124,104 L117,114 L119,96 C122,76 121,56 110,42 Z" fill={base} cut="M126,20 L140,20 L140,130 L126,130 Z" />
      : h.extra === 'kepang'
        ? <g>{Array.from({ length: 9 }, (_, i) => <Cel key={i} id={`${c.uid}-br${i}`} d={`M${118 + i * 0.7},${54 + i * 9} c4,-1 6,3 5,6 c-1,3 -6,4 -9,2 c-2,-2 -0.5,-7 4,-8 Z`} fill={base} cut={`M${121 + i * 0.7},${50 + i * 9} l10,0 l0,14 l-10,0 Z`} />)}<path d="M122,135 l-2,6 l5,-2 l2,6 l1,-8 Z" fill={base} stroke={line(base)} strokeWidth={LW} /></g>
        : null
  const body = h.extra || h.length === 'pendek' ? nape : hairBackPath(h)
  return (
    <g>
      {extra}
      <Cel id={`${c.uid}-hb`} d={body} fill={base} shadow={0.8} cut="M104,0 L150,0 L150,200 L104,200 Z" />
      {/* Inner shade where the back hair meets the neck. */}
      {body !== nape && <path d="M84,52 Q100,64 116,52 L116,80 Q100,86 84,80 Z" fill={shade(base, 0.7)} opacity={0.55} />}
    </g>
  )
}

function hairFront(c: Ctx): ReactNode {
  const h = c.style, f = FRINGE[h.fringe]
  const tied = !!h.extra
  const ln = line(c.hair), hi = mix(c.hair, '#fff6ee', 0.32), dark = shade(c.hair, 0.72)
  const sideTip = h.length === 'pendek' || tied ? 0 : h.length === 'panjang' ? 96 : 74
  const sideLocks: Lock[] = sideTip ? [[78.5, 85, 79 - (h.texture === 'lurus' ? 0 : 2), sideTip, -2], [115, 121.5, 121 + (h.texture === 'lurus' ? 0 : 2), sideTip, 2]] : []
  const locks = [...(h.fringe === 'jabrik' ? SPIKES.map((l) => ({ l, y0: 18 })) : []), ...f.locks.map((l) => ({ l, y0: 22 })), ...sideLocks.map((l) => ({ l, y0: 28 }))]
  const clip = `${c.uid}-face`
  return (
    <g>
      {/* Cast shadow of the fringe on the face (clipped to the face). */}
      <g clipPath={`url(#${clip})`}>
        <clipPath id={clip}><path d={facePath(c.a)} /></clipPath>
        {f.locks.map((l, i) => <path key={i} d={lockPath([l[0], l[1], l[2] + 0.8, l[3] + 2.6, l[4]])} fill={shade(c.skin, 0.88)} opacity={0.8} />)}
      </g>
      {h.fringe === 'undercut' && [-1, 1].map((d) => <path key={d} d={`M${100 + d * 21.5},48 L${100 + d * 21},30 L${100 + d * 17},28 L${100 + d * 18},46 Z`} fill={dark} opacity={0.55} />)}
      <path d={f.cap} fill={c.hair} />
      {locks.map(({ l, y0 }, i) => <path key={i} d={lockPath(l, y0)} fill={c.hair} />)}
      {/* Darker underside of each lock, then the highlight band ("angel ring") across the crown. */}
      {f.locks.map((l, i) => <path key={`s${i}`} d={lockPath([l[0] + (l[1] - l[0]) * 0.5, l[1], l[2], l[3], l[4]])} fill={dark} opacity={0.35} />)}
      {h.fringe !== 'cepak' && <path d="M85,17.5 Q100,10 115,17.5 L113,19.2 L110.5,17.6 L108,19.6 L105,17.9 L102,19.8 L99,18 L96,19.6 L93,17.7 L90,19.3 L87.5,17.7 Z" fill={hi} opacity={0.55} />}
      {h.fringe === 'cepak' && <path d="M88,15 Q100,11 112,15 Q100,13.5 88,15 Z" fill={hi} />}
      {/* Strand lines for texture. */}
      {h.texture !== 'lurus' && <path d="M86,28 q3,4 1,9 M95,27 q3,5 1,10 M106,27 q3,5 1,9 M114,29 q2,4 1,8" fill="none" stroke={dark} strokeWidth={0.5} strokeLinecap="round" />}
      {/* Line art over everything. */}
      {/* Only outer edges get line art: the cap's crown arc and each lock's sides (no seam along the lock bases). */}
      <path d={f.cap.split(' C').slice(0, 3).join(' C')} fill="none" stroke={ln} strokeWidth={LW} strokeLinecap="round" />
      {locks.map(({ l, y0 }, i) => <path key={`o${i}`} d={lockPath(l, y0).replace(' Z', '')} fill="none" stroke={ln} strokeWidth={LW * 0.85} strokeLinejoin="round" strokeLinecap="round" />)}
    </g>
  )
}

// ── Body geometry (shoulders y 80, waist y 140, hips y 178, knees y 268, ankles y 338) ──
const arm = (d: number, g: Geo, wide = 0) => {
  const S = g.S
  return `M${100 + d * (S - 6)},84 C${100 + d * (S + 2)},${78 - wide} ${100 + d * (S + 3 + wide)},86 ${100 + d * (S + 4 + wide)},100 L${100 + d * (S + 6.5 + wide)},140 L${100 + d * (S + 8.5 + wide)},190 L${100 + d * (S + 3 - wide * 0.3)},190 L${100 + d * (S - 0.5 - wide * 0.3)},140 L${100 + d * (S - 4 - wide)},104 Z`
}
const leg = (d: number, g: Geo, wide = 0, to = 338) => {
  const H = g.H, k = Math.min(1, (to - 180) / 158)
  const ky = 268, ankleOut = 100 + d * (H * 0.42 + wide), ankleIn = 100 + d * (H * 0.14 - wide * 0.4)
  const outX = (y: number) => y <= ky ? 100 + d * (H + wide - (H * 0.36) * ((y - 180) / (ky - 180))) : ankleOut + d * (H * 0.22) * (1 - (y - ky) / 70)
  const inX = (y: number) => y <= ky ? 100 + d * (1 + (H * 0.2 - 1) * ((y - 196) / (ky - 196)) - wide * 0.4) : ankleIn + d * (H * 0.06) * (1 - (y - ky) / 70)
  void k
  return `M${100 + d * 0.5},172 L${outX(180)},176 Q${100 + d * (H + wide + 1)},${(180 + Math.min(to, ky)) / 2} ${outX(Math.min(to, ky))},${Math.min(to, ky)} ${to > ky ? `L${outX(to)},${to}` : ''} L${inX(to)},${to} ${to > ky ? `L${inX(ky)},${ky}` : ''} L${100 + d * 1},196 Z`
}
function torso(g: Geo, hem: number, flare = 0) {
  const { S, C, W, H } = g
  return `M${100 - 7},74 L${100 - S},81 Q${100 - S - 1},90 ${100 - C},104 C${100 - W - 1},124 ${100 - W},134 ${100 - W},142 C${100 - W},158 ${100 - H - flare},170 ${100 - H - 1 - flare},${hem} L${100 + H + 1 + flare},${hem} C${100 + H + flare},170 ${100 + W},158 ${100 + W},142 C${100 + W},134 ${100 + W + 1},124 ${100 + C},104 Q${100 + S + 1},90 ${100 + S},81 L${100 + 7},74 Q100,80 ${100 - 7},74 Z`
}
const RIGHT_SIDE = 'M106,60 L160,60 L160,360 L106,360 Z' // cel shadow region (light comes from the upper left)

const DRAW: Record<Layer, (c: Ctx) => ReactNode> = {
  'hair-back': hairBack,
  body: (c) => {
    const g = c.geo, sk = c.skin
    return (
      <g>
        {[-1, 1].map((d) => <Cel key={`l${d}`} id={`${c.uid}-leg${d}`} d={leg(d, g)} fill={sk} cut={d === 1 ? RIGHT_SIDE : `M${100 - g.H * 0.5},170 L100,170 L100,360 L${100 - g.H * 0.5},360 Z`} shadow={0.86} />)}
        {[-1, 1].map((d) => <Cel key={`a${d}`} id={`${c.uid}-arm${d}`} d={arm(d, g)} fill={sk} cut={d === 1 ? RIGHT_SIDE : `M${100 - g.S + 1},80 L${100 - g.S - 10},80 L${100 - g.S - 10},200 Z`} shadow={0.86} />)}
        {[-1, 1].map((d) => <Cel key={`h${d}`} id={`${c.uid}-hand${d}`} d={`M${100 + d * (g.S + 3)},189 C${100 + d * (g.S + 2)},197 ${100 + d * (g.S + 4)},204 ${100 + d * (g.S + 6.5)},205 C${100 + d * (g.S + 9.5)},204 ${100 + d * (g.S + 10)},196 ${100 + d * (g.S + 8.5)},189 Z`} fill={sk} shadow={0.88} />)}
        <Cel id={`${c.uid}-neck`} d="M94,56 L94,76 Q100,80 106,76 L106,56 Z" fill={sk} cut="M93,56 Q100,70 107,56 L107,64 Q100,74 93,64 Z" shadow={0.82} />
      </g>
    )
  },
  clothing: (c) => {
    const g = c.geo, o = c.outfit, top = o.top.color, inner = o.top.inner ?? mix(top, '#ffffff', 0.55), b = o.bottom, u = c.uid
    const jacket = o.top.style === 'blazer' || o.top.style === 'jas'
    const hem = { kemeja: 176, kaos: 178, blazer: 194, jas: 192, cardigan: 196, hoodie: 186, batik: 184, toga: 306 }[o.top.style]
    const trousers = b.style === 'celana' || b.style === 'celana-pendek'
    const shoe = (d: number) => { const x = 100 + d * g.H * 0.28; return `M${x - 5},338 L${x + 5},338 C${x + 6 + d * 1.5},344 ${x + 6 + d * 2},349 ${x + d * 2},351.5 L${x - 4 + d * 1},351.5 C${x - 7},349 ${x - 6.5},343 ${x - 5},338 Z` }
    return (
      <g>
        {/* Bottoms */}
        {trousers && [-1, 1].map((d) => <Cel key={`p${d}`} id={`${u}-pl${d}`} d={leg(d, g, 2.2, b.style === 'celana-pendek' ? 226 : 334)} fill={b.color} cut={d === 1 ? RIGHT_SIDE : `M${100 - 3},170 L100,170 L100,360 L${100 - 3},360 Z`} />)}
        {trousers && <Cel id={`${u}-hip`} d={`M${100 - g.W - 1},164 L${100 + g.W + 1},164 C${100 + g.H + 1},172 ${100 + g.H + 3},180 ${100 + g.H + 2.5},188 L100,198 L${100 - g.H - 2.5},188 C${100 - g.H - 3},180 ${100 - g.H - 1},172 ${100 - g.W - 1},164 Z`} fill={b.color} cut={RIGHT_SIDE} />}
        {b.style === 'rok' && <Cel id={`${u}-skirt`} d={`M${100 - g.W - 1},158 L${100 + g.W + 1},158 C${100 + g.H + 4},180 ${100 + g.H + 8},214 ${100 + g.H + 10},246 Q100,250 ${100 - g.H - 10},246 C${100 - g.H - 8},214 ${100 - g.H - 4},180 ${100 - g.W - 1},158 Z`} fill={b.color} cut={RIGHT_SIDE} />}
        {b.style === 'gaun' && <Cel id={`${u}-dress`} d={`M${100 - g.W - 1},140 L${100 + g.W + 1},140 C${100 + g.H + 6},176 ${100 + g.H + 14},240 ${100 + g.H + 18},292 Q100,298 ${100 - g.H - 18},292 C${100 - g.H - 14},240 ${100 - g.H - 6},176 ${100 - g.W - 1},140 Z`} fill={b.color} cut={RIGHT_SIDE} />}
        {(b.style === 'rok' || b.style === 'gaun') && <path d={b.style === 'rok' ? `M96,170 L93,244 M106,172 L110,244` : `M95,160 L88,292 M106,160 L114,292 M100,170 L100,296`} stroke={shade(b.color, 0.7)} strokeWidth={0.6} fill="none" />}
        {[-1, 1].map((d) => <Cel key={`f${d}`} id={`${u}-shoe${d}`} d={shoe(d)} fill={o.shoes} cut={d === 1 ? 'M100,330 L160,330 L160,360 L100,360 Z' : 'M0,346 L200,346 L200,360 L0,360 Z'} shadow={0.75} />)}

        {/* Toga: a long robe with wide sleeves over everything else. */}
        {o.top.style === 'toga' && <Cel id={`${u}-robe`} d={`M93,74 L${100 - g.S - 2},81 C${100 - g.S - 8},120 ${100 - g.H - 12},220 ${100 - g.H - 16},${hem} L${100 + g.H + 16},${hem} C${100 + g.H + 12},220 ${100 + g.S + 8},120 ${100 + g.S + 2},81 L107,74 Q100,80 93,74 Z`} fill={top} shadow={0.7} cut={RIGHT_SIDE} />}
        {o.top.style !== 'toga' && <Cel id={`${u}-torso`} d={torso(g, hem, o.top.style === 'blazer' || o.top.style === 'cardigan' ? 2 : 0)} fill={top} cut={RIGHT_SIDE} />}
        {[-1, 1].map((d) => o.top.long || o.top.style === 'toga'
          ? <Cel key={`sl${d}`} id={`${u}-sl${d}`} d={arm(d, g, o.top.style === 'toga' ? 4 : 1.2)} fill={top} cut={d === 1 ? RIGHT_SIDE : `M${100 - g.S - 2},120 L${100 - g.S - 16},120 L${100 - g.S - 16},200 Z`} />
          : <Cel key={`sl${d}`} id={`${u}-sl${d}`} d={`M${100 + d * (g.S - 6)},83 C${100 + d * (g.S + 2.5)},77 ${100 + d * (g.S + 4)},86 ${100 + d * (g.S + 5.6)},100 L${100 + d * (g.S + 6.8)},118 L${100 + d * (g.S - 1.6)},120 L${100 + d * (g.S - 4.6)},104 Z`} fill={top} cut={d === 1 ? RIGHT_SIDE : 'M0,0 L0,0 Z'} />)}

        {/* Fronts and collars */}
        {(jacket || o.top.style === 'toga') && <path d="M93.5,74.5 L100,112 L106.5,74.5 Q100,79 93.5,74.5 Z" fill={inner} stroke={line(inner)} strokeWidth={LW * 0.8} />}
        {jacket && <>
          {[-1, 1].map((d) => <Cel key={`lp${d}`} id={`${u}-lap${d}`} d={`M${100 + d * 6.5},74.5 L${100 + d * 10},84 L${100 + d * 7},88 L${100 + d * 1},118 L${100 + d * 0.5},112 Z`} fill={shade(top, 0.9)} stroke={true} />)}
          <path d="M100,118 L100,192" stroke={line(top)} strokeWidth={LW * 0.8} />
          {[128, 144].map((y) => <circle key={y} cx={102} cy={y} r={1.1} fill={shade(top, 0.6)} />)}
          {[-1, 1].map((d) => <path key={`pk${d}`} d={`M${100 + d * (g.W - 6)},160 l${d * 8},0`} stroke={line(top)} strokeWidth={LW * 0.8} />)}
        </>}
        {o.top.style === 'jas' && <Cel id={`${u}-tie`} d="M98.6,79 L101.4,79 L102.4,83 L101.6,108 L100,111 L98.4,108 L97.6,83 Z" fill="#6e2a33" cut="M100,70 L110,70 L110,120 L100,120 Z" />}
        {o.top.style === 'toga' && <><path d="M96,77 L100,95 L104,77 Z" fill="#f7f5ef" stroke={line('#f7f5ef')} strokeWidth={LW * 0.7} /><path d="M97.5,95 L96,110 L100,108 L104,110 L102.5,95 Z" fill="#f7f5ef" stroke={line('#f7f5ef')} strokeWidth={LW * 0.7} /></>}
        {(o.top.style === 'kemeja' || o.top.style === 'batik') && <>
          {[-1, 1].map((d) => <path key={`cl${d}`} d={`M${100 + d * 0.5},80 L${100 + d * 7.5},73.5 L${100 + d * 9.5},77 L${100 + d * 4},86 Z`} fill={shade(top, 1.08)} stroke={line(top)} strokeWidth={LW * 0.8} />)}
          <path d={`M100,84 L100,${hem}`} stroke={line(top)} strokeWidth={LW * 0.6} />
          {[96, 112, 128, 144, 160].map((y) => <circle key={y} cx={101.5} cy={y} r={0.75} fill={o.top.style === 'batik' ? inner : shade(top, 0.7)} />)}
        </>}
        {o.top.style === 'batik' && <g clipPath={`url(#${u}-torso)`} opacity={0.85}>
          {Array.from({ length: 30 }, (_, i) => { const x = 74 + (i % 6) * 10 + (Math.floor(i / 6) % 2) * 5, y = 92 + Math.floor(i / 6) * 18; return <g key={i} fill="none" stroke={inner} strokeWidth={0.6}><ellipse cx={x} cy={y - 2.6} rx={1.6} ry={2.6} /><ellipse cx={x} cy={y + 2.6} rx={1.6} ry={2.6} /><ellipse cx={x - 2.6} cy={y} rx={2.6} ry={1.6} /><ellipse cx={x + 2.6} cy={y} rx={2.6} ry={1.6} /></g> })}
        </g>}
        {o.top.style === 'kaos' && <path d="M93,74.5 Q100,84 107,74.5" fill="none" stroke={line(top)} strokeWidth={LW * 1.4} />}
        {o.top.style === 'cardigan' && <>
          <path d={`M95,75 L95,${hem} L105,${hem} L105,75 Q100,80 95,75 Z`} fill={inner} stroke={line(inner)} strokeWidth={LW * 0.7} />
          <path d="M95,75 Q100,84 105,75" fill="none" stroke={line(inner)} strokeWidth={LW} />
          {[110, 130, 150, 170].map((y) => <circle key={y} cx={94} cy={y} r={0.9} fill={shade(top, 0.6)} />)}
        </>}
        {o.top.style === 'hoodie' && <>
          <Cel id={`${u}-hood`} d="M88,74 C86,64 92,60 100,60 C108,60 114,64 112,74 Q100,86 88,74 Z" fill={shade(top, 0.92)} cut="M100,56 L118,56 L118,90 L100,90 Z" />
          <path d="M97,80 L96,100 M103,80 L104,100" stroke={mix(top, '#ffffff', 0.6)} strokeWidth={0.8} strokeLinecap="round" />
          <Cel id={`${u}-pocket`} d={`M${100 - 13},152 L${100 + 13},152 L${100 + 16},176 L${100 - 16},176 Z`} fill={shade(top, 0.94)} />
        </>}
        {/* Fold lines at the elbows and waist. */}
        {o.top.long && [-1, 1].map((d) => <path key={`fd${d}`} d={`M${100 + d * (g.S + 1)},138 q${d * 3},2 ${d * 6},0`} fill="none" stroke={line(top)} strokeWidth={0.5} />)}
      </g>
    )
  },
  head: (c) => {
    const sk = c.skin
    return (
      <g>
        {[-1, 1].map((d) => <Cel key={d} id={`${c.uid}-ear${d}`} d={`M${100 + d * 18},38 C${100 + d * 22.5},36 ${100 + d * 22.5},46 ${100 + d * 17.5},49 Z`} fill={sk} shadow={0.85} cut={d === 1 ? RIGHT_SIDE : 'M0,0 Z'} />)}
        <Cel id={`${c.uid}-head`} d={facePath(c.a)} fill={sk} shadow={0.9} cut="M112,30 C118,44 112,58 104,66 L130,66 L130,30 Z" />
        {/* Cheek blush, stronger when smiling. */}
        {[88, 112].map((x) => <ellipse key={x} cx={x} cy={52.5} rx={4.2} ry={1.9} fill="#f2867c" opacity={c.expression === 'senang' ? 0.42 : 0.2} />)}
        {c.expression === 'senang' && [86.5, 88.5, 110.5, 112.5].map((x) => <path key={x} d={`M${x},51.6 l-1,2`} stroke="#d9645c" strokeWidth={0.4} strokeLinecap="round" />)}
      </g>
    )
  },
  marks: (c) => (
    <g>
      {c.a.mole && <circle cx={106.5} cy={58.5} r={0.6} fill="#3a2a22" />}
      {c.a.freckles && [[85, 51], [87.5, 52.5], [86, 54], [113, 51], [115.5, 52.5], [114, 54]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={0.45} fill={shade(c.skin, 0.68)} />)}
      {c.a.scar && <path d="M113,46 L116,52" stroke={shade(c.skin, 0.72)} strokeWidth={0.6} strokeLinecap="round" />}
    </g>
  ),
  eyes: (c) => (
    <g>
      <defs>
        <linearGradient id={`${c.uid}-iris`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(c.eye, 0.35)} />
          <stop offset="0.45" stopColor={c.eye} />
          <stop offset="1" stopColor={mix(c.eye, '#ffffff', 0.45)} />
        </linearGradient>
      </defs>
      {eye(91, -1, c)}{eye(109, 1, c)}
      {c.expression === 'gugup' && <path d="M120,30 q2.4,4 0,6 q-2.4,-2 0,-6 Z" fill="#bfe0f5" stroke="#6aa0c8" strokeWidth={0.4} />}
      {c.expression === 'sedih' && <path d="M84.5,48 q-1,3 0,4 q1,-1 0,-4 Z" fill="#cfe8f7" opacity={0.8} />}
    </g>
  ),
  brows: (c) => <g>{brow(91, -1, c)}{brow(109, 1, c)}</g>,
  nose: (c) => {
    const st = shade(c.skin, 0.66)
    return {
      kecil: <path d="M100.6,52.4 L101.6,53.4" stroke={st} strokeWidth={0.7} strokeLinecap="round" />,
      sedang: <path d="M101,49.5 L102,53 L100.3,53.6" fill="none" stroke={st} strokeWidth={0.6} strokeLinecap="round" strokeLinejoin="round" />,
      mancung: <g><path d="M101.2,44.5 L102.6,52.6 L100.2,53.6" fill="none" stroke={st} strokeWidth={0.6} strokeLinecap="round" strokeLinejoin="round" /><path d="M99.4,45 Q99,49 99.6,52" stroke={mix(c.skin, '#ffffff', 0.5)} strokeWidth={0.6} fill="none" strokeLinecap="round" /></g>,
    }[c.a.nose]
  },
  mouth: (c) => (
    <g>
      {MOUTH[c.expression](c)}
      {c.a.lips === 'penuh' && c.expression !== 'senang' && c.expression !== 'terkejut' && <path d="M98.4,61 Q100,61.7 101.6,61" stroke={shade(c.skin, 0.8)} strokeWidth={0.5} fill="none" strokeLinecap="round" />}
    </g>
  ),
  'facial-hair': (c) => c.a.facialHair === 'kumis'
    ? <path d="M95,56.4 Q97.5,54.8 100,55.8 Q102.5,54.8 105,56.4 Q102.5,57 100,56.6 Q97.5,57 95,56.4 Z" fill={shade(c.hair, 0.9)} stroke={line(c.hair)} strokeWidth={0.35} />
    : <path d="M84,52 C86,60 92,65.5 100,66.5 C108,65.5 114,60 116,52 C114,58 108,62.5 100,63 C92,62.5 86,58 84,52 Z" fill={c.hair} opacity={0.32} />,
  'hair-front': hairFront,
  accessories: (c) => (
    <g>
      {c.a.earrings && [-1, 1].map((d) => <circle key={d} cx={100 + d * 19} cy={48.6} r={1.2} fill="#d8b45a" stroke="#8a6a24" strokeWidth={0.35} />)}
      {c.a.glasses && <g fill="#ffffff" fillOpacity={0.08} stroke="#2a2326" strokeWidth={0.7}>
        <rect x={83} y={39} width={15.5} height={10.5} rx={3} /><rect x={101.5} y={39} width={15.5} height={10.5} rx={3} />
        <path d="M98.5,43.5 Q100,42.4 101.5,43.5 M83,42 L80.5,40.6 M117,42 L119.5,40.6" fill="none" />
      </g>}
    </g>
  ),
}

const colorOf = <K extends 'skin' | 'eyeColor' | 'hairColor'>(k: K, id: string) => (APPEARANCE_OPTIONS[k] as readonly { id: string; color: string }[]).find((o) => o.id === id)!.color

/** Archived vector avatar (Tahap 2 prototype art). Not used by the app since the illustration renderer became primary; kept for reference only. */
export function VectorAvatar({ appearance, outfit, expression = 'netral', view = 'full', label, className = '' }: { appearance: Appearance; outfit: Outfit; expression?: Expression; view?: 'full' | 'portrait'; label: string; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const a = appearance
  const m = { ramping: 0.92, sedang: 1, berisi: 1.12 }[a.bodyType]
  const [S, C, W, H] = { 'bahu-lebar': [25, 22, 16, 17], seimbang: [22, 19.5, 14.5, 18], 'pinggul-lebar': [19.5, 17.5, 12.5, 21] }[a.proportion].map((v) => v * m)
  const c: Ctx = { a, style: HAIR_STYLES.find((h) => h.id === a.hair) as HairStyle, outfit, expression, skin: colorOf('skin', a.skin), hair: colorOf('hairColor', a.hairColor), eye: colorOf('eyeColor', a.eyeColor), geo: { S, C, W, H }, uid }
  const scale = view === 'full' ? { pendek: 0.95, sedang: 1, tinggi: 1.04 }[a.height] : 1
  const hidden: Partial<Record<Layer, boolean>> = { marks: !(a.mole || a.freckles || a.scar), 'facial-hair': a.facialHair === 'tidak-ada', accessories: !(a.glasses || a.earrings) }
  return (
    <svg viewBox={view === 'full' ? `0 0 ${FRAME.width} ${FRAME.height}` : PORTRAIT_VIEWBOX} role="img" aria-label={label} className={className} data-art="vektor-arsip">
      <g transform={`translate(100 352) scale(${scale}) translate(-100 -352)`}>
        {LAYERS.map((layer) => (hidden[layer] ? null : <g key={layer} data-layer={layer}>{DRAW[layer](c)}</g>))}
      </g>
    </svg>
  )
}
