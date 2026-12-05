// Avatar layer pipeline: AI-generated source images (one shared canvas) -> layer files in src/ui/avatar/art.
// Usage: node scripts/avatar-pipeline/pipeline.mjs scripts/avatar-pipeline/female.json [outDir] [--debug]
// Writes PNG layer files under <outDir>/<cfg.character>/. See README.md here for the method.
import { readFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { readPng, writePng } from './png.mjs'

const cfg = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const outDir = process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : 'src/ui/avatar/art'
// Every base character (cfg.character: laki-laki | perempuan) has its own art folder; bases never share art.
const DEBUG = process.argv.includes('--debug')
const src = (f) => readPng(join(cfg.sourceDir, f))

const B = src(cfg.base), W = B.w, H = B.h, N = W * H
const L = (d, i) => 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]
const inBox = (x, y, [x0, y0, x1, y1]) => x >= x0 && x < x1 && y >= y0 && y < y1
// White pockets between hair and neck: background the border flood cannot reach.
const lightBg = (d, i) => { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; return 0.299 * r + 0.587 * g + 0.114 * b > 200 && Math.max(r, g, b) - Math.min(r, g, b) < 25 }
const inAny = (x, y, boxes) => boxes.some((b) => inBox(x, y, b))
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)

// ── masks ──
/** Figure alpha: flood the near-white background in from the border; soft alpha on the 2 px edge band. */
function figure(img) {
  const d = img.data, bg = new Uint8Array(N), stack = []
  const white = (i) => d[i * 4] > 232 && d[i * 4 + 1] > 232 && d[i * 4 + 2] > 228
  for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x)
  for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1)
  while (stack.length) {
    const i = stack.pop()
    if (bg[i] || !white(i)) continue
    bg[i] = 1
    const x = i % W
    if (x > 0) stack.push(i - 1)
    if (x < W - 1) stack.push(i + 1)
    if (i >= W) stack.push(i - W)
    if (i < N - W) stack.push(i + W)
  }
  const a = new Float32Array(N), sum = (j) => d[j * 4] + d[j * 4 + 1] + d[j * 4 + 2]
  for (let i = 0; i < N; i++) {
    if (bg[i]) continue
    const x = i % W
    let edge = false, obj = sum(i)
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const j = i + dy * W + dx
      if (x + dx < 0 || x + dx >= W || j < 0 || j >= N) continue
      if (bg[j]) { if (Math.abs(dx) <= 2 && Math.abs(dy) <= 2) edge = true } else obj = Math.min(obj, sum(j))
    }
    // On the edge band the art was blended with the white background: alpha is how far the pixel moved from white
    // towards the nearby object colour (the darkest figure pixel around it).
    a[i] = edge ? clamp01((765 - sum(i)) / Math.max(30, 765 - obj)) : 1
  }
  return a
}
/** Undo the white background blended into the figure's soft edge, so edges keep their own colour. */
function unwhite(img, fig) {
  const o = new Uint8ClampedArray(img.data)
  for (let i = 0; i < N; i++) { const a = fig[i]; if (a > 0.05 && a < 1) for (let c = 0; c < 3; c++) o[i * 4 + c] = (img.data[i * 4 + c] - 255 * (1 - a)) / a }
  return { w: W, h: H, data: o }
}
// Skin by hue, not brightness, so shaded skin stays skin: clearly orange (red > green > blue with margins) and not
// dark. Dark-brown hair and its highlights have almost no green-blue gap; the blouse and the blazer are near grey.
const L0 = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b
const skinColour = (d, i) => { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; return g - b > 18 && r - g > 25 && L0(r, g, b) > 95 }
// Gold: much less blue than skin (b < 0.42 r; skin here is ~0.52 r), or yellower than skin (g > 0.78 r; skin ~0.69 r).
// Pale yellow highlights count too (r up to 255): the 2026-12-05 base has bright, pale earrings.
const gold = (d, i) => { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; return r > 140 && ((b < 0.42 * r && g > 0.62 * r) || (g > 0.78 * r && r - b > 45)) }
function dilate(m, r) {
  const o = new Float32Array(N)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let v = 0
    for (let dy = -r; dy <= r && v < 1; dy++) for (let dx = -r; dx <= r; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < W && yy >= 0 && yy < H) v = Math.max(v, m[yy * W + xx]) }
    o[y * W + x] = v
  }
  return o
}
/** The parts of mask m (>0.5) of at least min pixels (4-connected). */
function bigParts(m, min) {
  const keep = new Float32Array(N), seen = new Uint8Array(N)
  for (let s = 0; s < N; s++) {
    if (seen[s] || m[s] <= 0.5) continue
    const part = [], stack = [s]; seen[s] = 1
    while (stack.length) {
      const i = stack.pop(), x = i % W; part.push(i)
      for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < N && !seen[j] && m[j] > 0.5) { seen[j] = 1; stack.push(j) }
    }
    if (part.length >= min) for (const i of part) keep[i] = m[i]
  }
  return keep
}
/** The parts of mask m (>0.5) connected to a seed pixel; drops stray specks such as a re-rendered blouse fold. */
function connectedTo(m, seed) {
  const keep = new Float32Array(N), stack = []
  for (let i = 0; i < N; i++) if (seed[i] && m[i] > 0.5) stack.push(i)
  while (stack.length) {
    const i = stack.pop()
    if (keep[i] || m[i] <= 0.5) continue
    keep[i] = m[i]
    const x = i % W
    if (x > 0) stack.push(i - 1)
    if (x < W - 1) stack.push(i + 1)
    if (i >= W) stack.push(i - W)
    if (i < N - W) stack.push(i + W)
  }
  return keep
}
function boxBlur(m, r) {
  const t = new Float32Array(N), o = new Float32Array(N)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, n = 0; for (let d = -r; d <= r; d++) { const xx = x + d; if (xx >= 0 && xx < W) { s += m[y * W + xx]; n++ } } t[y * W + x] = s / n }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, n = 0; for (let d = -r; d <= r; d++) { const yy = y + d; if (yy >= 0 && yy < H) { s += t[yy * W + x]; n++ } } o[y * W + x] = s / n }
  return o
}
const erode = (m, r) => { const inv = m.map((v) => 1 - v); return dilate(inv, r).map((v) => 1 - v) }
/** Fill masked pixels of an RGB image from their surroundings (Jacobi relaxation of the Laplace equation). */
function inpaint(img, mask, iters = 400) {
  const d = new Float32Array(img.data), idx = []
  for (let i = 0; i < N; i++) if (mask[i]) idx.push(i)
  // Start from a vertical blend of the nearest unmasked pixels above and below: relaxation alone converges too slowly
  // across a wide box and left the masked features' dark pixels showing through as a block.
  for (const i of idx) {
    let up = i, dn = i
    while (up >= W && mask[up]) up -= W
    while (dn < N - W && mask[dn]) dn += W
    const t = (i - up) / Math.max(1, dn - up)
    for (let c = 0; c < 3; c++) d[i * 4 + c] = d[up * 4 + c] * (1 - t) + d[dn * 4 + c] * t
  }
  for (let it = 0; it < iters; it++) for (const i of idx) for (let c = 0; c < 3; c++) d[i * 4 + c] = (d[(i - 1) * 4 + c] + d[(i + 1) * 4 + c] + d[(i - W) * 4 + c] + d[(i + W) * 4 + c]) / 4
  return { w: W, h: H, data: Uint8ClampedArray.from(d) }
}
/**
 * Paints out an object hanging over both the figure and the background (an earring). A plain fill blends in the white
 * background and leaves a light, earring-shaped patch inside the hair or skin. Here a masked pixel that mostly borders
 * background becomes background; the others are filled from figure pixels only.
 */
function inpaintObject(img, mask0, iters = 400) {
  // Background is only what connects to the outside; the earring's own light rim (inside hair) is painted out with it.
  const lightPx = (i) => { const r = img.data[i * 4], g = img.data[i * 4 + 1], b = img.data[i * 4 + 2]; return 0.299 * r + 0.587 * g + 0.114 * b > 200 && Math.max(r, g, b) - Math.min(r, g, b) < 25 }
  const fig = figure(img), near = dilate(mask0, 3)
  const mask = mask0.map((v, i) => (v || (near[i] && fig[i] > 0.5 && lightPx(i)) ? 1 : 0))
  const bgPx = (i) => fig[i] < 0.5
  const idx = []; for (let i = 0; i < N; i++) if (mask[i]) idx.push(i)
  const known = new Uint8Array(N), bg = new Float32Array(N), d = new Float32Array(img.data)
  for (let i = 0; i < N; i++) if (!mask[i]) { known[i] = bgPx(i) ? 2 : 1; bg[i] = known[i] === 2 ? 1 : 0 }
  for (const i of idx) bg[i] = 0.5
  for (let it = 0; it < iters; it++) for (const i of idx) bg[i] = (bg[i - 1] + bg[i + 1] + bg[i - W] + bg[i + W]) / 4
  // Figure colour: relaxation over masked pixels, averaging only neighbours that are figure (known or already filled).
  const filled = new Uint8Array(N); for (let i = 0; i < N; i++) if (known[i] === 1) filled[i] = 1
  for (let pass = 0; pass < 200; pass++) { // grow inward first, so every masked pixel starts from a figure colour
    let grew = 0
    for (const i of idx) if (!filled[i]) { let s = [0, 0, 0], n = 0; for (const j of [i - 1, i + 1, i - W, i + W]) if (filled[j]) { for (let c = 0; c < 3; c++) s[c] += d[j * 4 + c]; n++ } if (n) { for (let c = 0; c < 3; c++) d[i * 4 + c] = s[c] / n; filled[i] = 2; grew++ } }
    if (!grew) break
  }
  for (let it = 0; it < iters; it++) for (const i of idx) { let s = [0, 0, 0], n = 0; for (const j of [i - 1, i + 1, i - W, i + W]) if (filled[j]) { for (let c = 0; c < 3; c++) s[c] += d[j * 4 + c]; n++ } if (n) for (let c = 0; c < 3; c++) d[i * 4 + c] = s[c] / n }
  for (const i of idx) if (bg[i] > 0.5 || !filled[i]) for (let c = 0; c < 3; c++) d[i * 4 + c] = 255
  return { w: W, h: H, data: Uint8ClampedArray.from(d) }
}
function blurDiff(a, b, r = 2) {
  const raw = new Float32Array(N)
  for (let i = 0; i < N; i++) raw[i] = (Math.abs(a.data[i * 4] - b.data[i * 4]) + Math.abs(a.data[i * 4 + 1] - b.data[i * 4 + 1]) + Math.abs(a.data[i * 4 + 2] - b.data[i * 4 + 2])) / 3
  const o = new Float32Array(N)
  for (let y = r; y < H - r; y++) for (let x = r; x < W - r; x++) { let s = 0; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) s += raw[(y + dy) * W + x + dx]; o[y * W + x] = s / (2 * r + 1) ** 2 }
  return o
}

// ── base character ──
const featureBoxes = Object.values(cfg.features).flatMap((f) => f.boxes)
const hz = cfg.headZone, hairZone = [hz[0], hz[1], hz[2], cfg.chinY + 22]
// Earrings: saturated gold pixels as seeds, grown into the connected mid-tone metal (the thin bars are too pale to
// pass the gold test on their own). Light skin and dark hair stop the growth.
const metal = (d, i) => { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], l = 0.299 * r + 0.587 * g + 0.114 * b; return l > 110 && l < 245 && r - b > 12 && r - b < 130 && !(r - g > 35 && r - b > 20) }
const goldMask = (img) => {
  const seed = new Float32Array(N), cand = new Float32Array(N)
  for (let i = 0; i < N; i++) if (inAny(i % W, (i / W) | 0, cfg.earringBoxes)) { if (gold(img.data, i)) seed[i] = 1; if (seed[i] || metal(img.data, i)) cand[i] = 1 }
  return dilate(connectedTo(cand, seed), 1)
}

// Earrings are painted out first, so where one hung over the background the figure recedes to the background.
const goldB = goldMask(B), Bi = inpaintObject(B, goldB), figB = figure(Bi), B2 = unwhite(Bi, figB)
const longMask = (() => { const m = src('mask-long.png').data, o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = clamp01((m[i * 4 + 1] - Math.max(m[i * 4], m[i * 4 + 2]) - 60) / 80); return o })()
const longNear = dilate(longMask.map((v) => (v > 0.5 ? 1 : 0)), 3)
// Hair of the base (cepol) image: non-skin pixels near the long-hair silhouette, above the collar, outside the face features.
// Light hair highlights pass the skin colour test, so deep inside the mask they count as hair regardless.
const longCore = erode(longMask.map((v) => (v > 0.5 ? 1 : 0)), 4)
// The face: skin-hued pixels connected to the face centre (plus the feature boxes) inside the head zone, above the chin,
// closed and smoothed so the hairline follows the art instead of a hand-made key mask. Feature boxes and style diffs
// never reach past it.
// A thick dark area inside a feature box is a lock of hair over the brow, not a feature: it stays with the hair.
// Thickness is measured around the boxes too, so a thin sliver of hair inside a box edge that belongs to thick hair
// outside it (the temples) counts as hair.
const hairLockB = (() => {
  const around = featureBoxes.map(([x0, y0, x1, y1]) => [x0 - 14, y0 - 14, x1 + 14, y1 + 14]), dark = new Float32Array(N)
  for (let i = 0; i < N; i++) if (inAny(i % W, (i / W) | 0, around) && L(B2.data, i) < 100) dark[i] = 1
  const thick = dilate(erode(dark, 4), 5)
  return thick.map((v, i) => v * dark[i])
})()
const face = (() => {
  const cand = new Float32Array(N), seed = new Float32Array(N)
  for (let i = 0; i < N; i++) {
    const x = i % W, y = (i / W) | 0
    if (!inBox(x, y, hz) || y >= cfg.chinY || !figB[i]) continue
    const feat = inAny(x, y, featureBoxes) && !hairLockB[i]
    if (skinColour(B2.data, i) || feat) cand[i] = 1
    if (feat) seed[i] = 1
  }
  return erode(erode(dilate(connectedTo(dilate(cand, 1), seed), 3), 3), 3)
})()
let hairB = new Float32Array(N)
for (let i = 0; i < N; i++) { const x = i % W, y = (i / W) | 0; if (figB[i] && inBox(x, y, hairZone) && longNear[i] && !face[i] && (!skinColour(B2.data, i) || longCore[i])) hairB[i] = 1 }
hairB = erode(dilate(hairB, 2), 2).map((v, i) => v * longNear[i] * figB[i] * (face[i] ? 0 : 1))

// Body skin: skin colour inside the skin zones (neck, hands, ankles). The stricter test keeps the pinkish-white blouse out.
const strictSkin = skinColour
let bodySkin = new Float32Array(N)
for (let i = 0; i < N; i++) { const x = i % W, y = (i / W) | 0; if (figB[i] && y >= cfg.chinY - 2 && !hairB[i] && inAny(x, y, cfg.skinZones) && strictSkin(B2.data, i) && (!inAny(x, y, cfg.blouseZones ?? []) || B2.data[i * 4] - B2.data[i * 4 + 2] > 28)) bodySkin[i] = 1 }
bodySkin = erode(dilate(bodySkin, 2), 2)
// Keeps the hand and neck outlines with the skin, so they follow the skin colour.
const bodyMask = dilate(bodySkin, 2).map((v, i) => (inAny(i % W, (i / W) | 0, cfg.skinZones) ? v : 0))
const headMask = new Float32Array(N)
for (let i = 0; i < N; i++) { const x = i % W, y = (i / W) | 0; if (figB[i] && inBox(x, y, hz) && !hairB[i] && (y < cfg.chinY || (y < cfg.chinY + 8 && !bodyMask[i] && !strictSkin(B2.data, i)))) headMask[i] = 1 }

// Face features: cut from the base, and the head underneath filled with the surrounding skin.
const featMask = new Float32Array(N)
for (let i = 0; i < N; i++) if (inAny(i % W, (i / W) | 0, featureBoxes)) featMask[i] = 1
// Skin under the features: blended from the nearest skin pixels above and below, so hair at the box sides never
// bleeds in, then lightly blurred across. (General relaxation pulled the hair colour into the whole box.)
const faceFill = (() => {
  const d = new Float32Array(B2.data), isSkin = (i) => !featMask[i] && skinColour(B2.data, i)
  for (let i = 0; i < N; i++) {
    if (!featMask[i]) continue
    let up = i, dn = i
    for (let k = 0; k < 90 && up >= W && !isSkin(up); k++) up -= W
    for (let k = 0; k < 90 && dn < N - W && !isSkin(dn); k++) dn += W
    const okU = isSkin(up), okD = isSkin(dn)
    if (!okU && !okD) continue
    const t = !okU ? 1 : !okD ? 0 : (i - up) / Math.max(1, dn - up)
    for (let c = 0; c < 3; c++) d[i * 4 + c] = B2.data[up * 4 + c] * (1 - t) + B2.data[dn * 4 + c] * t
  }
  const o = new Float32Array(d)
  for (let i = 0; i < N; i++) if (featMask[i]) for (let c = 0; c < 3; c++) { let s = 0; for (let dx = -4; dx <= 4; dx++) s += d[(i + dx) * 4 + c]; o[i * 4 + c] = s / 9 }
  return { w: W, h: H, data: Uint8ClampedArray.from(o) }
})()

// ── layer output ──
const layers = [] // { key, img, alpha, tint: 'skin' | 'hair' | null, plainImg?, plainAlpha? } in source pixels
const add = (key, img, alpha, tint, plainImg = null, plainAlpha = null) => layers.push({ key, img, alpha, tint, plainImg, plainAlpha })

const headLayer = { key: cfg.keys.head, img: faceFill, alpha: null, tint: 'skin' }
layers.push(headLayer)
add(cfg.keys.body, B2, dilate(bodyMask, 3).map((v, i) => v * figB[i]), 'skin') // reaches 3 px under clothing and head
add(cfg.keys.clothing, B2, figB.map((v, i) => (headMask[i] || bodyMask[i] || hairB[i] ? 0 : v)), null)
add(cfg.keys.earrings, B, goldB.map((v, i) => v * clamp01((240 - L(B.data, i)) / 50)), null) // pale pixels are mostly background
// A feature with "shading" brings its own skin shading (eyelids, nose bridge, lips area) as a .tint over a feathered
// box, so it follows the skin colour; its line art and colours (lashes, iris, eye whites, lips) go in the plain file.
const feather = (boxes, f = 5) => new Float32Array(N).map((_, i) => { const x = i % W, y = (i / W) | 0; let v = 0; for (const [x0, y0, x1, y1] of boxes) v = Math.max(v, clamp01(Math.min(x - x0, x1 - 1 - x, y - y0, y1 - 1 - y) / f)); return v })
/**
 * Face features of one image (the base, or a variant edited from it): pick(name, feature) gives the variant key, boxes
 * and irises to use for that feature, or null to skip it. Skin under the features is always the base's faceFill.
 */
function addFeatures(img, pick) {
for (const [name, f0] of Object.entries(cfg.features)) {
  const sel = pick(name, f0)
  if (!sel) continue
  const f = { ...f0, ...sel }
  const a = new Float32Array(N)
  // Brows are thin strokes; a thick dark area in the box is a lock of the base's hair over the temple, not a brow.
  let hairLock = null
  if (f.tint === 'hair') {
    const dark = new Float32Array(N)
    for (let i = 0; i < N; i++) if (inAny(i % W, (i / W) | 0, f.boxes.map(([x0, y0, x1, y1]) => [x0 - 8, y0 - 8, x1 + 8, y1 + 8])) && L(img.data, i) < L(faceFill.data, i) - 20) dark[i] = 1
    hairLock = dilate(erode(dark, 4), 6)
  }
  for (let i = 0; i < N; i++) {
    if (!inAny(i % W, (i / W) | 0, f.boxes)) continue
    const d = img.data, r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]
    const dist = Math.hypot(r - faceFill.data[i * 4], g - faceFill.data[i * 4 + 1], b - faceFill.data[i * 4 + 2])
    // Eye whites and catchlights: nearly colourless and much lighter than the skin (shaded whites included), drawn as is;
    // left in the skin tint they turn blue-grey on dark skin.
    const neutralWhite = name === 'eyes' && dist > 18 && L(d, i) > Math.max(150, L(faceFill.data, i) + 40) && r - b < 55 && g > 0.85 * r
    // Eyelid and lip shading (skin hue, close to the surrounding skin) is left to the skin-tinted layers; line art in a
    // skin hue (nose and lip lines on mid-tone skin) is much darker than the skin around it and stays here.
    const skinHue = r > 150 && g > 90 && r - b > 15 && r >= g && L(d, i) > L(faceFill.data, i) - 30
    const lighter = L(d, i) > L(faceFill.data, i) + 5 // skin highlights stay with the tinted skin
    // A hair-tinted feature (brows) takes no skin at all: skin in its box would be coloured as hair (a grey band).
    // Nor the base's own hair where a box reaches the hairline: it would show as a dark band under other styles.
    const skinForHair = f.tint === 'hair' && (skinColour(d, i) || hairB[i] > 0.5)
    // Brows are dark strokes: only pixels clearly darker than the skin, so the box leaves no faint outline.
    const browStroke = clamp01((L(faceFill.data, i) - L(d, i) - 6) / 20)
    a[i] = neutralWhite ? 1 : skinHue || lighter || skinForHair ? 0 : f.tint === 'hair' ? (inAny(i % W, (i / W) | 0, cfg.features.eyes.boxes) ? 0 : browStroke * (1 - hairLock[i])) : clamp01((dist - 22) / 30)
    // The soft brown body under the brow stroke is skin-hued; clearly darker than the skin, it is brow (partly), so
    // the brow reads as a full shape in the hair colour instead of a thin line.
    if (f.tint === 'hair' && skinColour(d, i) && hairB[i] <= 0.5 && !inAny(i % W, (i / W) | 0, cfg.features.eyes.boxes)) a[i] = Math.max(a[i], 0.5 * clamp01((L(faceFill.data, i) - L(d, i) - 14) / 30) * (1 - hairLock[i]))
    // Mid-brown crease and lip lines drawn as is keep the reference skin's orange-brown and show as orange specks on
    // deep skin: only clearly dark line art (lashes, lid line) stays untinted; the rest shows in the tinted layer.
    if (f.tint === 'skin' && !neutralWhite) a[i] *= clamp01((L(faceFill.data, i) - L(d, i) - 45) / 45)
  }
  // Irises ([cx, cy, rx, ry] ellipses) go in their own .iris file, multiplied by the eye colour at render time; the
  // plain file keeps the lashes and eye whites around them.
  const iris = f.irises ? new Float32Array(N).map((_, i) => { const x = i % W, y = (i / W) | 0; return Math.max(0, ...f.irises.map(([cx, cy, rx, ry]) => clamp01((1 - Math.hypot((x - cx) / rx, (y - cy) / ry)) * rx / 1.5))) }) : null
  if (iris) for (let i = 0; i < N; i++) a[i] *= 1 - iris[i]
  if (f.shading) add(f.key, img, feather(f.boxes), f.tint, unpremultiply(img, faceFill, a), a)
  else add(f.key, unpremultiply(img, faceFill, a), a, f.tint ?? null)
  if (iris) Object.assign(layers.at(-1), { iris, irisImg: img })
  if (DEBUG) console.log(f.key, 'pixels', a.filter((v) => v > 0.5).length)
}
}
addFeatures(B2, () => ({}))

// Variants: images edited from the base with a mask (scripts/avatar-pipeline/comfy.mjs), so everything outside the
// edit is the base pixel for pixel and the layers line up.
const variantImg = (file) => { const raw = src(file); return unwhite(raw, figure(raw)) }
for (const v of cfg.variants ?? []) {
  const img = variantImg(v.image)
  // Face variants (expressions, eye shapes): only the listed features, from the variant image.
  if (v.features) addFeatures(img, (name) => (v.features[name] ? { key: v.features[name], ...(v.boxes?.[name] && { boxes: v.boxes[name] }), ...(v.irises?.[name] !== undefined && { irises: v.irises[name] }) } : null))
  // Accessory (glasses): what the edit changed inside its box, drawn as is; skin-hued pixels are left to the face.
  if (v.accessory) {
    const diff = blurDiff(img, B2, 1), a = new Float32Array(N)
    // The edit also redraws the eyes behind the lenses; those belong to the eye layers (any eye shape). Inside the eye
    // boxes only the frame stays: pixels that are dark in the edit and were clearly lighter in the base.
    for (let i = 0; i < N; i++) {
      const x = i % W, y = (i / W) | 0
      if (!inBox(x, y, v.box) || skinColour(img.data, i)) continue
      a[i] = inAny(x, y, cfg.features.eyes.boxes) ? clamp01((L(B2.data, i) - L(img.data, i) - 40) / 20) * clamp01((90 - L(img.data, i)) / 20) : clamp01((diff[i] - 18) / 30)
    }
    add(v.accessory, img, a, null)
  }
  // Outfit: the whole clothed figure minus head, hair and skin. Skin the outfit shows (bare legs) joins the shared
  // body layer, under every outfit, so it is there whenever a short outfit is worn.
  if (v.clothing) {
    const fig = figure(src(v.image)), skin = new Float32Array(N)
    for (let i = 0; i < N; i++) { const x = i % W, y = (i / W) | 0; if (fig[i] && inBox(x, y, v.skinBox) && skinColour(img.data, i)) skin[i] = 1 }
    const legs = erode(dilate(skin, 2), 2)
    const body = layers.find((l) => l.key === cfg.keys.body), bodyImg = { w: W, h: H, data: new Uint8ClampedArray(body.img.data) }
    for (let i = 0; i < N; i++) if (legs[i]) for (let c = 0; c < 3; c++) bodyImg.data[i * 4 + c] = img.data[i * 4 + c]
    const legsUnder = dilate(legs, 3)
    body.img = bodyImg
    body.alpha = body.alpha.map((a, i) => Math.max(a, legsUnder[i] * fig[i]))
    // The edit still wears the base's earrings; they are not clothing (the earrings have their own layer).
    const ears = dilate(goldMask(src(v.image)).map((v, i) => Math.max(v, goldB[i])), 2)
    add(v.clothing, img, fig.map((a, i) => (headMask[i] || bodyMask[i] || hairB[i] || legs[i] || ears[i] ? 0 : a)), null)
  }
}

const bareScalp = new Float32Array(N)
// Hair styles: mask x the style's own image. Parts over the base figure go in front, the rest behind the body.
const figBcore = erode(figB.map((v) => (v > 0.5 ? 1 : 0)), 1)
for (const h of cfg.hair) {
  const gm = h.mask === 'base' ? null : goldMask(src(h.image))
  const raw = gm && inpaintObject(src(h.image), gm), img = raw ? unwhite(raw, figure(raw)) : B2
  // Where an earring hung over the background, the painted-out patch became background: it is not hair.
  const earPatch = gm ? dilate(gm, 4).map((v, i) => (v && lightBg(img.data, i) ? 1 : 0)) : null
  let m
  if (h.mask === 'base') m = hairB
  else if (h.mask === 'diff') {
    const fig = figure(img), diff = blurDiff(img, B2)
    m = new Float32Array(N)
    // Skin-hued pixels are skin only where the base had skin (brown hair highlights share the skin hue); bangs may
    // cover the forehead down to just below the brow tops, where the edit changed the pixel.
    // Below the neck the hair lies over the blazer: there only warm (brown) pixels count as hair, the blazer is neutral.
    const browTop = Math.min(...cfg.features.brows.boxes.map((b) => b[1])) + 15, near = dilate(face, 15), temples = near.map((v, i) => (v && (i / W | 0) >= browTop - 15 && (i / W | 0) < cfg.chinY ? 1 : 0))
    const region = h.region ?? [280, 0, 670, 450]
    for (let i = 0; i < N; i++) {
      const x = i % W, y = (i / W) | 0
      const low = h.overBlazer && y > cfg.chinY + 30
      if (!fig[i] || !inBox(x, y, region) || !(low ? diff[i] > 12 : diff[i] > 30 || hairB[i]) || gold(img.data, i)) continue
      if (skinColour(img.data, i) && (face[i] || (skinColour(B2.data, i) && !hairB[i]))) continue
      // Where the base had a lock of hair (temples, beside the eyes), the style may show skin: strongly orange is skin there
      // (brown hair r-b < 60; higher up, warm hair highlights reach it, so the test stays in this band).
      if (temples[i] && skinColour(img.data, i) && img.data[i * 4] - img.data[i * 4 + 2] > 70) continue
      if (face[i] && !(y < browTop && diff[i] > 30)) continue
      // Skin in the shadow of a lock fails the skin hue test (too dark) but is far more saturated than brown hair.
      if (face[i] && img.data[i * 4] - img.data[i * 4 + 2] > 55 && L(img.data, i) > 80) continue
      // Ears and neck of the base (shaded ears fail the skin hue test): only dark pixels over them can be hair.
      if ((headMask[i] || bodyMask[i]) && L(img.data, i) > 90) continue
      if (lightBg(img.data, i)) continue
      // Styles that lie over the blazer (overBlazer): the AI redrew the jacket there as well, so any change counts, and
      // hair is told apart by saturation ((r-b)/r: brown hair and its dark shadows 0.3+, the redrawn blazer and its warm-grey
      // highlights under 0.2), as a soft alpha.
      // Pixels the edit left as they were (diff <= 12: base blazer, blouse) are never hair.
      if (low) { const r = img.data[i * 4], b = img.data[i * 4 + 2], sat = (r - b) / Math.max(1, r); m[i] = L(img.data, i) < 160 ? clamp01((sat - 0.18) / 0.1) : 0; continue }
      if (y > cfg.chinY + 30 && img.data[i * 4] - img.data[i * 4 + 2] < 13) continue
      m[i] = 1
    }
    // The dark line art around the curls is neutral like the blazer: it stays where it hugs warm hair (2 px).
    const warmCore = dilate(m.map((v, i) => (h.overBlazer && v > 0.5 && (i / W | 0) > cfg.chinY + 30 ? 1 : 0)), 2)
    for (let i = 0; i < N; i++) if (warmCore[i] && !m[i] && fig[i] && inBox(i % W, (i / W) | 0, region) && L(img.data, i) < 70) m[i] = 1
    // Softened by a 3x3 average so the cut has no stair-step edge against the blazer or the neck.
    // Closing only fills gaps with dark pixels (line art between strands); a light pixel it adds is skin or background.
    // Kept: regions connected to the base's hair, or with dark hair above chin level (hair behind the neck is cut off
    // from the rest by the ear and earring). Stray changes lower down (on the blazer) are dropped.
    const seed = m.map((v, i) => (hairB[i] || (v && (i / W | 0) < cfg.chinY + 40 && L(img.data, i) < 120) ? 1 : 0))
    // Curls lying on the blazer may touch the upper hair only through neutral line art: large parts count on their own.
    const pre = m, shut = erode(dilate(m, 4), 4), big = h.overBlazer ? bigParts(shut, 400) : new Float32Array(N), closed = connectedTo(shut, seed).map((v, i) => Math.max(v, big[i])), hard = closed.map((v, i) => (!v ? 0 : pre[i] ? pre[i] : (i / W | 0) <= cfg.chinY + 30 && L(img.data, i) < 110 ? 1 : 0))
    m = hard.map((_, i) => { let s = 0; for (const d of [-W - 1, -W, -W + 1, -1, 0, 1, W - 1, W, W + 1]) s += hard[i + d] ?? 0; return lightBg(img.data, i) ? 0 : (s / 9) * fig[i] })
  } else {
    const k = src(h.mask).data, fig = figure(img)
    m = new Float32Array(N)
    for (let i = 0; i < N; i++) m[i] = clamp01((k[i * 4 + 1] - Math.max(k[i * 4], k[i * 4 + 2]) - 60) / 80) * fig[i]
    m = m.map((v, i) => (face[i] ? 0 : v))
  }
  // Contour smoothing: blurred and re-sharpened around 0.5, so the cut against the face and the background follows a
  // smooth curve instead of pixel stairs (the hairline and temple locks looked jagged).
  { const b = boxBlur(boxBlur(m, 2), 1); const fig = figure(img); m = b.map((v, i) => (m[i] < 0.05 && (face[i] || L(img.data, i) > 120) ? 0 : clamp01((v - 0.5) * 2.5 + 0.5) * fig[i])) } // never grows onto skin or background
  // The back layer holds the whole style (plus a margin under the figure), so the front/back split leaves no seam.
  // It also grows 6 px into the style's own dark (hair-like) pixels only, closing the gap an AI mask leaves along the
  // shoulders; skin or light pixels tinted as hair would turn into white blocks.
  const figH = figure(raw ?? B), grown = dilate(m, 6)
  const front = m.map((v, i) => v * figBcore[i]), back = grown.map((v, i) => Math.max(m[i], v * ((figBcore[i] || figH[i] > 0.5) && !face[i] && L(img.data, i) < 110 && (i / W | 0) <= cfg.chinY + 30 ? 1 : 0)))
  // The head layer has a hole where the base wears its own (cepol) hair; a style that leaves part of it bare
  // fills it with its own pixels there, drawn as is.
  // Where the base's own (cepol) hair sits but this style shows skin, the head layer gets skin there (hidden under
  // the cepol hair when that style is worn).
  // Skin-hued by warmth alone counts (shaded skin by the hairline fails the skin hue test and showed as white specks);
  // the outline of the figure never does (it put a fringe of rim light around the hair).
  if (h.mask !== 'base') { const figS = erode(figure(img).map((v) => (v > 0.5 ? 1 : 0)), 3); for (let i = 0; i < N; i++) if (hairB[i] && m[i] < 0.5 && figS[i] && img.data[i * 4] - img.data[i * 4 + 2] > 30 && L(img.data, i) > 60) bareScalp[i] = 1 }
  if (earPatch) for (let i = 0; i < N; i++) if (earPatch[i]) front[i] = back[i] = 0
  const hairImg = decontaminate(img, back, gm && dilate(gm, 5))
  add(`hair-front/${h.id}`, hairImg, front, 'hair')
  add(`hair-back/${h.id}`, hairImg, back, 'hair')
  if (DEBUG) {
    console.log(h.id, 'hair px', m.filter((v) => v > 0.5).length)
    debugMask(`mask-${h.id}`, img, m)
  }
}
// Bare scalp: skin filled in from the face, under the base's hair.
const scalpFill = inpaint(faceFill, hairB, 500)
for (let i = 0; i < N; i++) if (bareScalp[i]) for (let c = 0; c < 3; c++) faceFill.data[i * 4 + c] = scalpFill.data[i * 4 + c]
headLayer.alpha = headMask.map((v, i) => Math.max(v, dilate1(bareScalp, i)) * figB[i])
function dilate1(m, i) { return m[i] || m[i - 1] || m[i + 1] || m[i - W] || m[i + W] ? 1 : 0 }
if (DEBUG) { debugMask('mask-gold', B, goldB); debugMask('mask-face', B2, face); debugMask('mask-head', B2, headMask); debugMask('mask-body', B2, bodyMask); debugMask('mask-hairB', B2, hairB) }

/**
 * Hair edge colours: a pixel near the edge of the hair mask is a blend of hair and the skin or background behind it,
 * and tinted as hair that blend becomes a grey halo. Edge pixels clearly lighter than the solid hair next to them take
 * that hair's colour (alpha keeps the soft edge).
 */
function decontaminate(img, m, ears = null) {
  // Earring patches (painted out, often light) are recoloured from the hair around them as well.
  const o = new Uint8ClampedArray(img.data), near = m.map((v) => (v > 0.02 ? 1 : 0))
  const solid = erode(m.map((v, i) => (v > 0.9 && !(ears && ears[i]) ? 1 : 0)), 2)
  for (let i = 0; i < N; i++) {
    if (!near[i] || solid[i]) continue
    const x = i % W, y = (i / W) | 0, r = ears && ears[i] ? 9 : 4
    let s = [0, 0, 0], n = 0
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const j = (y + dy) * W + x + dx; if (j >= 0 && j < N && solid[j]) { for (let c = 0; c < 3; c++) s[c] += img.data[j * 4 + c]; n++ } }
    if (!n) continue
    const avg = s.map((v) => v / n)
    if (L(img.data, i) > 0.299 * avg[0] + 0.587 * avg[1] + 0.114 * avg[2] + 15) for (let c = 0; c < 3; c++) o[i * 4 + c] = avg[c]
  }
  return { w: W, h: H, data: o }
}
function unpremultiply(img, under, a) {
  const o = new Uint8ClampedArray(img.data)
  for (let i = 0; i < N; i++) if (a[i] > 0.02) for (let c = 0; c < 3; c++) o[i * 4 + c] = (img.data[i * 4 + c] - (1 - a[i]) * under.data[i * 4 + c]) / a[i]
  return { w: W, h: H, data: o }
}
function debugMask(name, img, m) {
  const o = new Uint8ClampedArray(N * 4)
  // Masked-out pixels are dimmed and pushed to red.
  for (let i = 0; i < N; i++) { const out = m[i] < 0.5; for (let c = 0; c < 3; c++) o[i * 4 + c] = img.data[i * 4 + c] * (out ? 0.4 : 1) + (out && c === 0 ? 120 : 0); o[i * 4 + 3] = 255 }
  writePng(join(outDir, `_debug-${name}.png`), { w: W, h: H, data: o })
}

// ── frame alignment: base figure's hair top -> frame hairTopY, shoe bottom -> feetY, legs centred on centerX ──
let top = H, bottom = 0, sx = 0, sn = 0
for (let i = 0; i < N; i++) if (figB[i] > 0.5) { const x = i % W, y = (i / W) | 0; if (y < top) top = y; if (y > bottom) bottom = y; if (y > H * 0.6) { sx += x; sn++ } }
const { hairTopY, feetY, centerX, pxPerUnit } = cfg.frame
const OW = 200 * pxPerUnit, OH = 360 * pxPerUnit, k = ((feetY - hairTopY) * pxPerUnit) / (bottom - top), cx = sx / sn
console.log(`figure y ${top}..${bottom}, centre x ${cx.toFixed(1)}, scale ${k.toFixed(3)} (source px per unit ${(1 / k * pxPerUnit).toFixed(2)})`)

/** .tint level of the reference skin / hair colour; must match MID in src/ui/avatar/Avatar.tsx. */
const MID = 0.75
function render({ img, alpha, tint, key = '' }, ref) {
  // Face features keep half of their hue shift from the reference skin: a reddish lid crease or lip line, scaled per
  // channel onto deep skin tones, turned into bright orange specks.
  const hueKeep = /^(eyes|nose|mouth)\//.test(key) ? 0.5 : 1
  const highlights = false // hair highlights now stay in the .tint (MID encoding) instead of a white overlay file
  const tintOut = new Uint8ClampedArray(OW * OH * 4), hiOut = new Uint8ClampedArray(OW * OH * 4)
  let hiMax = 0, any = false
  for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) {
    const fx = (x + 0.5 - centerX * pxPerUnit) / k + cx - 0.5, fy = (y + 0.5 - hairTopY * pxPerUnit) / k + top - 0.5
    const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0
    let a = 0, r = 0, g = 0, b = 0
    for (const [dx, dy, w] of [[0, 0, (1 - tx) * (1 - ty)], [1, 0, tx * (1 - ty)], [0, 1, (1 - tx) * ty], [1, 1, tx * ty]]) {
      const xx = x0 + dx, yy = y0 + dy
      if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue
      const i = yy * W + xx, aw = alpha[i] * w
      a += aw; r += img.data[i * 4] * aw; g += img.data[i * 4 + 1] * aw; b += img.data[i * 4 + 2] * aw
    }
    if (a < 0.004) continue
    any = true
    r /= a; g /= a; b /= a
    const o = (y * OW + x) * 4
    if (tint) {
      // Shading as a per-channel ratio to the art's own reference colour, so warm shadows stay warm after colouring.
      // Skin and hair keep their highlights in the file itself: the reference sits at MID, not at white, and the
      // renderer maps the ratio through a ramp per colour (a white overlay file gave hard-edged grey blocks).
      const l = 0.299 * r + 0.587 * g + 0.114 * b, hi = highlights ? clamp01((l - ref.l) / (255 - ref.l)) * clamp01((a - 0.9) / 0.1) : 0
      if (tint === 'hair') {
        // Hair: brightness only. The model paints coloured rim light (often blue) that must not follow every hair
        // colour; edge pixels (partly background) are never highlights, which gave a light halo.
        // Brows never go lighter than the hair colour itself (lighter brown strokes read as faint brows).
        const v = Math.round(Math.min(a < 0.9 || key.startsWith('brows/') ? MID : 1, MID * l / ref.l) * 255)
        tintOut[o] = tintOut[o + 1] = tintOut[o + 2] = v
        a *= clamp01((225 - l) / 50) // soft hair edges blended with the white background fade out instead of a grey fringe
      } else {
        const s = tint === 'skin' ? MID : 1
        const lq = l / ref.l, q = (c, rc) => Math.round(Math.min(1, s * (lq + (c / rc - lq) * hueKeep)) * 255)
        tintOut[o] = q(r, ref.r); tintOut[o + 1] = q(g, ref.g); tintOut[o + 2] = q(b, ref.b)
      }
      tintOut[o + 3] = Math.round(a * 255)
      if (hi > 0.02) { hiOut[o] = hiOut[o + 1] = hiOut[o + 2] = 255; hiOut[o + 3] = Math.round(a * hi * 0.6 * 255); hiMax = Math.max(hiMax, hi) }
    } else { tintOut[o] = r; tintOut[o + 1] = g; tintOut[o + 2] = b; tintOut[o + 3] = Math.round(a * 255) }
  }
  return { tintOut, hiOut, hiMax, any }
}
/** Reference colour of a layer's own pixels: the pixel at luminance quantile q; the chosen colour is matched to it. */
function median({ img, alpha }, q = 0.5) {
  const v = []
  for (let i = 0; i < N; i += 3) if (alpha[i] > 0.9) v.push(i)
  v.sort((p, q2) => L(img.data, p) - L(img.data, q2))
  const i = v[Math.floor(v.length * q)], d = img.data
  return { r: Math.max(1, d[i * 4]), g: Math.max(1, d[i * 4 + 1]), b: Math.max(1, d[i * 4 + 2]), l: L(d, i) }
}
const eyesLayer = layers.find((l) => l.iris)
const refs = { eye: eyesLayer && median({ img: B2, alpha: eyesLayer.iris }), skin: median(layers.find((l) => l.key === cfg.keys.head)), hair: median(layers.find((l) => l.key === `hair-front/${cfg.hair[0].id}`), 0.6) }
console.log('tint reference levels', refs)
for (const layer of layers) {
  const rendered = render(layer, refs[layer.tint]), { tintOut, hiOut, any } = rendered
  let { hiMax } = rendered
  if (!any) { console.log('empty', layer.key); continue }
  if (layer.plainImg) {
    const p = render({ img: layer.plainImg, alpha: layer.plainAlpha, tint: null }).tintOut
    hiOut.set(p); hiMax = 1
  }
  const base = join(outDir, cfg.character, layer.key)
  mkdirSync(dirname(base), { recursive: true })
  if (layer.tint) {
    writePng(`${base}.tint.png`, { w: OW, h: OH, data: tintOut })
    if (hiMax > 0.15) writePng(`${base}.png`, { w: OW, h: OH, data: hiOut })
  } else writePng(`${base}.png`, { w: OW, h: OH, data: tintOut })
  if (layer.iris) writePng(`${base}.iris.png`, { w: OW, h: OH, data: render({ img: layer.irisImg, alpha: layer.iris, tint: 'eye' }, refs.eye).tintOut })
  console.log('wrote', layer.key, layer.tint ? `(tint ${layer.tint}${hiMax > 0.15 ? ' + highlights' : ''})` : '')
}
