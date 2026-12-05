import { useId } from 'react'
import { APPEARANCE_OPTIONS, type Appearance, type Gender, type Outfit } from '../../state/character'
import { avatarPieces } from './assets'
import { FRAME, FULL_VIEWBOX, HEIGHT_SCALE, missingLayers, PORTRAIT_VIEWBOX, TINT, type Expression } from './layers'

// Layered 2D avatar renderer (addendum 01 §12): illustrated art only. Layer order, keys and the fallback rules live in
// ./layers, the files in ./art. The Tahap 2 vector drawing is archived in ./archive and no longer drawn: a part without
// art uses the nearest art of the same base (and the creator says so), and a base without any art shows a placeholder.

const colorOf = <K extends 'skin' | 'eyeColor' | 'hairColor'>(k: K, id: string) => (APPEARANCE_OPTIONS[k] as readonly { id: string; color: string }[]).find((o) => o.id === id)!.color
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
/**
 * Iris art is painted as a mid-tone iris (luminance ≈ 130); the palette swatches are deep, so the swatch is brightened
 * toward that level, keeping its hue. The factor is capped so black eyes stay dark.
 */
const irisColour = (hex: string) => {
  const c = rgb(hex), k = Math.min(3, 130 / Math.max(1, 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]))
  return '#' + c.map((v) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, '0')).join('')
}

/** Level of the art's reference skin / hair colour in .tint files (scripts/avatar-pipeline: MID); above it are highlights. */
const MID = 0.75
/**
 * Colour ramp: per channel, 5 table stops for .tint levels 0, ¼, ½, ¾ (the chosen colour) and 1 (highlight).
 * Skin: warm shadows, lifted on deep tones, so they keep detail instead of sinking to near black as a plain multiply
 * does. Hair: neutral shadows and a sheen that stays visible on black hair.
 */
const ramp = (hex: string, kind: 'skin' | 'hair') => {
  const c = rgb(hex).map((v) => v / 255), lum = 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]
  const depth = kind === 'skin' ? 0.55 + 0.25 * lum : 0.75, sheen = kind === 'skin' ? 0.45 : 0.3 + 0.15 * (1 - lum)
  const warm = kind === 'skin' ? [1, 0.9, 0.86] : [1, 1, 1] // skin shadows lose green and blue a little faster than red
  return c.map((v, ch) => [0, 0.25, 0.5, MID, 1].map((t) => {
    // Skin highlights: the art's own ratio to the reference skin, same hue (toward white they turn grey-blue on deep
    // tones and glare on the nose). Hair sheen goes toward white.
    if (t >= MID) return kind === 'skin' ? Math.min(1, v * (t / MID)) : v + (1 - v) * sheen * ((t - MID) / (1 - MID))
    const u = (MID - t) / MID
    return v * (1 - u * depth) * (1 - u * (1 - warm[ch]))
  }).map((x) => x.toFixed(3)).join(' '))
}

/**
 * One avatar configuration drawn as full body or portrait (the portrait is a crop of the same drawing, so both always
 * match). `base` is the character's gender identity: it picks the base character's art. `overrides` is the hook for
 * gradual appearance change (Tahap 7, Feminisasi / Maskulinisasi): it is applied on top of the player's own choices for
 * display only and never touches gender identity or the stored appearance.
 */
export function Avatar({ base, appearance, overrides, outfit, expression = 'netral', view = 'full', label, className = '' }: { base: Gender | null; appearance: Appearance; overrides?: Partial<Appearance>; outfit: Outfit; expression?: Expression; view?: 'full' | 'portrait'; label: string; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const a = overrides ? { ...appearance, ...overrides } : appearance
  const pieces = avatarPieces(base, a, outfit, expression)
  const viewBox = view === 'full' ? FULL_VIEWBOX : PORTRAIT_VIEWBOX

  if (!pieces.length) {
    return (
      <svg viewBox={viewBox} role="img" aria-label={`${label} (ilustrasi belum tersedia)`} className={className} data-art="belum-tersedia">
        <g fill="none" stroke="currentColor" strokeWidth={0.6} strokeDasharray="2 1.6" className="text-ink-soft" opacity={0.6}>
          <ellipse cx={100} cy={36} rx={15} ry={18} />
          <path d="M70,120 Q72,64 100,60 Q128,64 130,120 L124,350 H76 Z" />
        </g>
        <text x={100} y={34} textAnchor="middle" fontSize={4.4} fill="currentColor" className="text-ink-soft">Ilustrasi</text>
        <text x={100} y={40} textAnchor="middle" fontSize={4.4} fill="currentColor" className="text-ink-soft">belum tersedia</text>
      </svg>
    )
  }

  const ramps = { skin: ramp(colorOf('skin', a.skin), 'skin'), hair: ramp(colorOf('hairColor', a.hairColor), 'hair') }
  const colour = { eye: irisColour(colorOf('eyeColor', a.eyeColor)) }
  const scale = view === 'full' ? HEIGHT_SCALE[a.height] : 1
  const img = (href: string, filter?: string) => <image href={href} width={FRAME.width} height={FRAME.height} preserveAspectRatio="none" filter={filter} />

  return (
    <svg viewBox={viewBox} role="img" aria-label={label} className={className} data-art="ilustrasi" data-aset={missingLayers(pieces).length ? 'sebagian' : 'lengkap'}>
      <defs>
        {/* Render-time colouring, kept inside the art's own alpha: skin and hair .tint through their colour ramp; .iris multiplied by the eye colour. */}
        {(['skin', 'hair'] as const).map((t) => (
          <filter key={t} id={`${uid}-tint-${t}`} colorInterpolationFilters="sRGB" x="0" y="0" width="1" height="1">
            <feComponentTransfer result="lit">
              <feFuncR type="table" tableValues={ramps[t][0]} />
              <feFuncG type="table" tableValues={ramps[t][1]} />
              <feFuncB type="table" tableValues={ramps[t][2]} />
            </feComponentTransfer>
            <feComposite in="lit" in2="SourceAlpha" operator="in" />
          </filter>
        ))}
        {(['eye'] as const).map((t) => (
          <filter key={t} id={`${uid}-tint-${t}`} colorInterpolationFilters="sRGB" x="0" y="0" width="1" height="1">
            <feFlood floodColor={colour[t]} result="colour" />
            <feBlend in="SourceGraphic" in2="colour" mode="multiply" result="lit" />
            <feComposite in="lit" in2="SourceAlpha" operator="in" />
          </filter>
        ))}
      </defs>
      <g transform={`translate(100 352) scale(${scale}) translate(-100 -352)`}>
        {pieces.map(({ layer, used, art }) => art && (
          <g key={`${layer}/${used}`} data-layer={layer} data-key={used}>
            {art.tint && img(art.tint, TINT[layer] && `url(#${uid}-tint-${TINT[layer]})`)}
            {art.iris && img(art.iris, `url(#${uid}-tint-eye)`)}
            {art.href && img(art.href)}
          </g>
        ))}
      </g>
    </svg>
  )
}
