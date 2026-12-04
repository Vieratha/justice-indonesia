import type { ThemeId } from '../ui/theme.ts'

// Character Creator data (Tahap 2, addendum 01 §4–§14, addendum 04 §1). Pure data: no React, no storage.
// Identity, gender expression and actual appearance are separate fields and never derived from one another,
// except the *initial* base theme, which follows gender until the player picks one (GDD §14).

export type Profession = 'jaksa' | 'advokat'
export const PROFESSIONS: { id: Profession; label: string; blurb: string }[] = [
  { id: 'jaksa', label: 'Jaksa', blurb: 'Jaksa muda di Kejaksaan Negeri Adikara (fiktif).' },
  { id: 'advokat', label: 'Advokat', blurb: 'Advokat junior di sebuah firma hukum fiktif di Kota Adikara.' },
]
export const professionLabel = (p: Profession) => (p === 'advokat' ? 'Advokat' : 'Jaksa')

/** Narrative route (addendum 01 §1). shortcut: two identities only; other identities await a decision (addendum 04 §8). */
export type Gender = 'laki-laki' | 'perempuan'
export const GENDERS: { id: Gender; label: string }[] = [
  { id: 'laki-laki', label: 'Laki-laki' },
  { id: 'perempuan', label: 'Perempuan' },
]

export type GenderExpression = 'maskulin' | 'feminin' | 'androgini' | 'kustom'
export const GENDER_EXPRESSIONS: { id: GenderExpression; label: string }[] = [
  { id: 'maskulin', label: 'Maskulin' },
  { id: 'feminin', label: 'Feminin' },
  { id: 'androgini', label: 'Androgini' },
  { id: 'kustom', label: 'Kustom / Campuran' },
]

export const TRAITS = ['Analitis', 'Empatik', 'Asertif', 'Diplomatis', 'Ambisius', 'Tenang', 'Karismatik'] as const
export type Trait = (typeof TRAITS)[number]
// shortcut: 1–2 traits is an implementation detail, not a GDD decision; change freely when the GDD sets a rule.
export const MAX_TRAITS = 2

export type RelationshipPreference = 'laki-laki' | 'perempuan' | 'keduanya' | 'tidak-romansa'
export const RELATIONSHIP_PREFERENCES: { id: RelationshipPreference; label: string }[] = [
  { id: 'laki-laki', label: 'Tertarik pada laki-laki' },
  { id: 'perempuan', label: 'Tertarik pada perempuan' },
  { id: 'keduanya', label: 'Tertarik pada keduanya' },
  { id: 'tidak-romansa', label: 'Tidak tertarik romansa' },
]

export const PROVINCES = [
  'Aceh', 'Sumatera Utara', 'Sumatera Barat', 'Riau', 'Kepulauan Riau', 'Jambi', 'Sumatera Selatan', 'Kepulauan Bangka Belitung', 'Bengkulu', 'Lampung',
  'Jakarta', 'Jawa Barat', 'Banten', 'Jawa Tengah', 'DI Yogyakarta', 'Jawa Timur', 'Bali', 'Nusa Tenggara Barat', 'Nusa Tenggara Timur',
  'Kalimantan Barat', 'Kalimantan Tengah', 'Kalimantan Selatan', 'Kalimantan Timur', 'Kalimantan Utara',
  'Sulawesi Utara', 'Gorontalo', 'Sulawesi Tengah', 'Sulawesi Barat', 'Sulawesi Selatan', 'Sulawesi Tenggara',
  'Maluku', 'Maluku Utara', 'Papua', 'Papua Barat', 'Papua Barat Daya', 'Papua Selatan', 'Papua Tengah', 'Papua Pegunungan',
] as const

// ── Appearance (addendum 01 §5) — option ids are what the avatar part registry draws (ui/avatar). ──
export const APPEARANCE_OPTIONS = {
  height: [{ id: 'pendek', label: 'Pendek' }, { id: 'sedang', label: 'Sedang' }, { id: 'tinggi', label: 'Tinggi' }],
  bodyType: [{ id: 'ramping', label: 'Ramping' }, { id: 'sedang', label: 'Sedang' }, { id: 'berisi', label: 'Berisi' }],
  proportion: [{ id: 'bahu-lebar', label: 'Bahu lebar' }, { id: 'seimbang', label: 'Seimbang' }, { id: 'pinggul-lebar', label: 'Pinggul lebar' }],
  skin: [
    { id: 'k1', label: 'Terang', color: '#f6d7c3' }, { id: 'k2', label: 'Kuning langsat', color: '#eec1a0' }, { id: 'k3', label: 'Sawo terang', color: '#d9a27c' },
    { id: 'k4', label: 'Sawo matang', color: '#c08660' }, { id: 'k5', label: 'Cokelat', color: '#9a6646' }, { id: 'k6', label: 'Gelap', color: '#6f4631' },
  ],
  face: [{ id: 'oval', label: 'Oval' }, { id: 'bulat', label: 'Bulat' }, { id: 'persegi', label: 'Persegi' }],
  eyes: [{ id: 'bulat', label: 'Bulat' }, { id: 'sipit', label: 'Sipit' }, { id: 'tajam', label: 'Tajam' }],
  eyeColor: [
    { id: 'hitam', label: 'Hitam', color: '#1d1d1f' }, { id: 'cokelat-tua', label: 'Cokelat tua', color: '#3b2a20' },
    { id: 'cokelat', label: 'Cokelat', color: '#6b4423' }, { id: 'hazel', label: 'Hazel', color: '#7a6a3a' },
  ],
  brows: [{ id: 'tipis', label: 'Tipis' }, { id: 'lurus', label: 'Lurus' }, { id: 'tebal', label: 'Tebal' }],
  nose: [{ id: 'kecil', label: 'Kecil' }, { id: 'sedang', label: 'Sedang' }, { id: 'mancung', label: 'Mancung' }],
  lips: [{ id: 'tipis', label: 'Tipis' }, { id: 'sedang', label: 'Sedang' }, { id: 'penuh', label: 'Penuh' }],
  hair: [
    { id: 'cepak', label: 'Cepak' }, { id: 'pendek-rapi', label: 'Pendek rapi' }, { id: 'pendek-ikal', label: 'Pendek ikal' }, { id: 'bob', label: 'Bob' },
    { id: 'sedang', label: 'Sebahu' }, { id: 'panjang-lurus', label: 'Panjang lurus' }, { id: 'panjang-ikat', label: 'Panjang diikat' },
  ],
  hairColor: [
    { id: 'hitam', label: 'Hitam', color: '#1f1b1a' }, { id: 'cokelat-tua', label: 'Cokelat tua', color: '#3d2a20' }, { id: 'cokelat', label: 'Cokelat', color: '#6a4a30' },
    { id: 'kemerahan', label: 'Kemerahan', color: '#7a3b2a' }, { id: 'abu', label: 'Abu-abu', color: '#8f8f8f' },
  ],
  facialHair: [{ id: 'tidak-ada', label: 'Tidak ada' }, { id: 'kumis', label: 'Kumis' }, { id: 'janggut-tipis', label: 'Janggut tipis' }],
} as const
type Opt<K extends keyof typeof APPEARANCE_OPTIONS> = (typeof APPEARANCE_OPTIONS)[K][number]['id']
export type Appearance = { [K in keyof typeof APPEARANCE_OPTIONS]: Opt<K> } & {
  glasses: boolean; earrings: boolean; mole: boolean; freckles: boolean; scar: boolean
}
export const EXTRAS: { id: 'glasses' | 'earrings' | 'mole' | 'freckles' | 'scar'; label: string }[] = [
  { id: 'glasses', label: 'Kacamata' }, { id: 'earrings', label: 'Anting' }, { id: 'mole', label: 'Tahi lalat' }, { id: 'freckles', label: 'Bintik' }, { id: 'scar', label: 'Bekas luka' },
]

// ── Clothing (addendum 01 §6). All designs are open to every character; a few unlock later (no mechanic yet). ──
// Design names and colours are placeholder implementation details, not GDD decisions.
export type OutfitCategory = 'kantor' | 'sidang' | 'kasual' | 'formal' | 'akhir-pekan'
export const OUTFIT_CATEGORIES: { id: OutfitCategory; label: string }[] = [
  { id: 'kantor', label: 'Kantor' }, { id: 'sidang', label: 'Sidang' }, { id: 'kasual', label: 'Kasual' }, { id: 'formal', label: 'Acara formal' }, { id: 'akhir-pekan', label: 'Akhir pekan' },
]
export type Outfit = {
  id: string; category: OutfitCategory; label: string
  top: { style: 'kemeja' | 'blazer' | 'toga' | 'kaos' | 'hoodie' | 'jas' | 'batik' | 'cardigan'; color: string; inner?: string; long: boolean }
  bottom: { style: 'celana' | 'rok' | 'celana-pendek' | 'gaun'; color: string }
  shoes: string
  /** How the design is obtained later (progression, achievement, story). Locked in the creator for now. */
  unlock?: string
}
export const OUTFITS: Outfit[] = [
  { id: 'kantor-blazer', category: 'kantor', label: 'Kemeja dan blazer', top: { style: 'blazer', color: '#2f3a4d', inner: '#f3f1ea', long: true }, bottom: { style: 'celana', color: '#2f3a4d' }, shoes: '#1f1f22' },
  { id: 'kantor-rok', category: 'kantor', label: 'Blazer dan rok', top: { style: 'blazer', color: '#4a4a48', inner: '#f3f1ea', long: true }, bottom: { style: 'rok', color: '#4a4a48' }, shoes: '#1f1f22' },
  { id: 'kantor-cardigan', category: 'kantor', label: 'Blus dan cardigan', top: { style: 'cardigan', color: '#7c6a55', inner: '#efe6d6', long: true }, bottom: { style: 'celana', color: '#3a3a3c' }, shoes: '#2a2321' },
  { id: 'sidang-celana', category: 'sidang', label: 'Toga dan celana', top: { style: 'toga', color: '#18181b', inner: '#f3f1ea', long: true }, bottom: { style: 'celana', color: '#18181b' }, shoes: '#0f0f10' },
  { id: 'sidang-rok', category: 'sidang', label: 'Toga dan rok', top: { style: 'toga', color: '#18181b', inner: '#f3f1ea', long: true }, bottom: { style: 'rok', color: '#18181b' }, shoes: '#0f0f10' },
  { id: 'kasual-kaos', category: 'kasual', label: 'Kaos dan jins', top: { style: 'kaos', color: '#6f8a7a', long: false }, bottom: { style: 'celana', color: '#3c4f6b' }, shoes: '#e9e6df' },
  { id: 'kasual-kemeja', category: 'kasual', label: 'Kemeja santai', top: { style: 'kemeja', color: '#a35d4a', long: true }, bottom: { style: 'celana', color: '#5a5048' }, shoes: '#3a2c25' },
  { id: 'formal-jas', category: 'formal', label: 'Jas lengkap', top: { style: 'jas', color: '#1d2433', inner: '#f3f1ea', long: true }, bottom: { style: 'celana', color: '#1d2433' }, shoes: '#0f0f10' },
  { id: 'formal-gaun', category: 'formal', label: 'Gaun formal', top: { style: 'kemeja', color: '#5b2f3c', long: false }, bottom: { style: 'gaun', color: '#5b2f3c' }, shoes: '#1f1f22' },
  { id: 'formal-batik', category: 'formal', label: 'Batik lengan panjang', top: { style: 'batik', color: '#7a4a24', inner: '#d9b77a', long: true }, bottom: { style: 'celana', color: '#26262a' }, shoes: '#1f1f22' },
  { id: 'formal-setelan', category: 'formal', label: 'Setelan acara kenegaraan', top: { style: 'jas', color: '#232a3a', inner: '#e8e3d6', long: true }, bottom: { style: 'celana', color: '#232a3a' }, shoes: '#0f0f10', unlock: 'Terbuka lewat progres karier' },
  { id: 'akhir-pekan-kaos', category: 'akhir-pekan', label: 'Kaos dan celana pendek', top: { style: 'kaos', color: '#c9a24a', long: false }, bottom: { style: 'celana-pendek', color: '#5b6b7a' }, shoes: '#e9e6df' },
  { id: 'akhir-pekan-hoodie', category: 'akhir-pekan', label: 'Hoodie', top: { style: 'hoodie', color: '#55606e', long: true }, bottom: { style: 'celana', color: '#2f3540' }, shoes: '#e9e6df' },
]
export type Clothing = Record<OutfitCategory, string>

export type Identity = {
  firstName: string; middleName: string; lastName: string
  gender: Gender | null
  /** yyyy-mm-dd */
  birthDate: string
  nationality: string; hometown: string; domicile: string
}
export type Region = { province: string; birthCity: string; grewUpCity: string; familyBackground: string; languages: string; traditions: string }
export type Education = { university: string; degree: string; achievements: string; organizations: string; internship: string; previousJob: string; motivation: string }

/**
 * Everything the Character Creator produces (addendum 01 §13). Theme preference lives beside it in the profile.
 * Extension points still awaiting decisions (not implemented on purpose):
 * - more gender identities: add ids to GENDERS/Gender and give them a route; themeForGender's fallback is Biru (GDD §14);
 * - sexual orientation (addendum 04 §1) and legal specialisation (addendum 01 §10, ⚖️): add a field here plus a default in
 *   defaultCharacter and a reader in normalizeCharacter. Stored profiles without the field stay valid (they get the default).
 */
export type CharacterData = {
  profession: Profession
  identity: Identity
  /** Initial value from the creator; may change through player decisions later (addendum 04 §1). Not identity. */
  genderExpression: GenderExpression | null
  appearance: Appearance
  clothing: Clothing
  personality: Trait[]
  region: Region
  education: Education
  relationship: { preference: RelationshipPreference | null }
}

export const DEFAULT_APPEARANCE: Appearance = {
  height: 'sedang', bodyType: 'sedang', proportion: 'seimbang', skin: 'k3', face: 'oval', eyes: 'bulat', eyeColor: 'cokelat-tua',
  brows: 'lurus', nose: 'sedang', lips: 'sedang', hair: 'pendek-rapi', hairColor: 'hitam', facialHair: 'tidak-ada',
  glasses: false, earrings: false, mole: false, freckles: false, scar: false,
}
export const DEFAULT_CLOTHING: Clothing = { kantor: 'kantor-blazer', sidang: 'sidang-celana', kasual: 'kasual-kaos', formal: 'formal-jas', 'akhir-pekan': 'akhir-pekan-kaos' }

/** "Raka Adi Pradipta" → first / middle / last. Single names stay in firstName (common in Indonesia). */
export function splitName(full: string): Pick<Identity, 'firstName' | 'middleName' | 'lastName'> {
  const parts = full.trim().split(/\s+/).filter(Boolean)
  if (parts.length <= 1) return { firstName: parts[0] ?? '', middleName: '', lastName: '' }
  return { firstName: parts[0], middleName: parts.slice(1, -1).join(' '), lastName: parts.at(-1)! }
}
export const displayName = (i: Pick<Identity, 'firstName' | 'middleName' | 'lastName'>) => [i.firstName, i.middleName, i.lastName].map((s) => s.trim()).filter(Boolean).join(' ')

export function defaultCharacter(name: string): CharacterData {
  return {
    profession: 'jaksa', // D4: preselected, changeable in the creator
    identity: { ...splitName(name), gender: null, birthDate: '', nationality: 'Indonesia', hometown: '', domicile: 'Kota Adikara' },
    genderExpression: null,
    appearance: { ...DEFAULT_APPEARANCE },
    clothing: { ...DEFAULT_CLOTHING },
    personality: [],
    region: { province: '', birthCity: '', grewUpCity: '', familyBackground: '', languages: '', traditions: '' },
    education: { university: '', degree: 'S.H.', achievements: '', organizations: '', internship: '', previousJob: '', motivation: '' },
    relationship: { preference: null },
  }
}

/** GDD §14: laki-laki → Biru Arsip, perempuan → Mawar Arsip. Only the initial value; never locked. */
export const themeForGender = (g: Gender): ThemeId => (g === 'perempuan' ? 'mawar-arsip' : 'biru-arsip')

export function ageOn(birthDate: string, today = new Date()): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate)
  if (!m) return null
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const date = new Date(y, mo - 1, d)
  if (date.getMonth() !== mo - 1 || date.getDate() !== d) return null
  let age = today.getFullYear() - y
  if (today.getMonth() < mo - 1 || (today.getMonth() === mo - 1 && today.getDate() < d)) age--
  return age
}
/** shortcut: sanity bounds only — an implementation detail, not a GDD decision and not a legal requirement. */
export const AGE_MIN = 18
export const AGE_MAX = 80

export type CreatorStep = 'profesi' | 'gender' | 'identitas' | 'penampilan' | 'pakaian' | 'kepribadian' | 'daerah' | 'pendidikan' | 'hubungan' | 'tinjauan'

/** Missing or invalid fields per step; empty array = step complete. */
export function stepErrors(c: CharacterData, step: CreatorStep): string[] {
  const e: string[] = []
  switch (step) {
    case 'gender':
      if (!c.identity.gender) e.push('Pilih identitas gender.')
      if (!c.genderExpression) e.push('Pilih ekspresi gender awal.')
      break
    case 'identitas': {
      if (!c.identity.firstName.trim()) e.push('Nama depan wajib diisi.')
      const age = ageOn(c.identity.birthDate)
      if (age === null) e.push('Tanggal lahir wajib diisi.')
      else if (age < AGE_MIN || age > AGE_MAX) e.push(`Usia harus antara ${AGE_MIN} dan ${AGE_MAX} tahun.`)
      if (!c.identity.nationality.trim()) e.push('Kewarganegaraan wajib diisi.')
      break
    }
    case 'pakaian':
      for (const cat of OUTFIT_CATEGORIES) {
        const o = OUTFITS.find((x) => x.id === c.clothing[cat.id])
        if (!o || o.category !== cat.id || o.unlock) e.push(`Pilih pakaian ${cat.label.toLowerCase()}.`)
      }
      break
    case 'kepribadian':
      if (c.personality.length < 1 || c.personality.length > MAX_TRAITS) e.push(`Pilih 1–${MAX_TRAITS} sifat.`)
      break
    case 'daerah':
      if (!c.region.province) e.push('Pilih provinsi asal.')
      break
    case 'hubungan':
      if (!c.relationship.preference) e.push('Pilih preferensi hubungan.')
      break
  }
  return e
}
export const CREATOR_STEPS: { id: CreatorStep; label: string }[] = [
  { id: 'profesi', label: 'Profesi' }, { id: 'gender', label: 'Gender' }, { id: 'identitas', label: 'Identitas' }, { id: 'penampilan', label: 'Penampilan' },
  { id: 'pakaian', label: 'Pakaian' }, { id: 'kepribadian', label: 'Kepribadian' }, { id: 'daerah', label: 'Latar daerah' }, { id: 'pendidikan', label: 'Pendidikan' },
  { id: 'hubungan', label: 'Hubungan' }, { id: 'tinjauan', label: 'Tinjauan' },
]
export const allErrors = (c: CharacterData) => CREATOR_STEPS.flatMap((s) => stepErrors(c, s.id))

// ── Reading stored data: keep valid values, fall back to defaults for anything unknown. ──
const pick = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T => (allowed.includes(v as T) ? (v as T) : fallback)
const str = (v: unknown, fallback = '') => (typeof v === 'string' ? v : fallback)
const obj = (v: unknown): Record<string, unknown> => (typeof v === 'object' && v !== null ? (v as Record<string, unknown>) : {})
const ids = <K extends keyof typeof APPEARANCE_OPTIONS>(k: K) => APPEARANCE_OPTIONS[k].map((o) => o.id) as readonly Opt<K>[]

export function normalizeCharacter(raw: unknown, fallbackName: string): CharacterData {
  const r = obj(raw)
  const d = defaultCharacter(fallbackName)
  const i = obj(r.identity), a = obj(r.appearance), cl = obj(r.clothing), rg = obj(r.region), ed = obj(r.education)
  const appearance = { ...d.appearance }
  for (const k of Object.keys(APPEARANCE_OPTIONS) as (keyof typeof APPEARANCE_OPTIONS)[]) (appearance as Record<string, string | boolean>)[k] = pick(a[k], ids(k), d.appearance[k] as never)
  for (const x of EXTRAS) appearance[x.id] = a[x.id] === true
  const clothing = { ...d.clothing }
  for (const c of OUTFIT_CATEGORIES) if (OUTFITS.some((o) => o.id === cl[c.id] && o.category === c.id)) clothing[c.id] = cl[c.id] as string
  return {
    profession: pick(r.profession, ['jaksa', 'advokat'], d.profession),
    identity: {
      firstName: str(i.firstName, d.identity.firstName), middleName: str(i.middleName), lastName: str(i.lastName, d.identity.lastName),
      gender: GENDERS.some((g) => g.id === i.gender) ? (i.gender as Gender) : null,
      birthDate: str(i.birthDate), nationality: str(i.nationality, d.identity.nationality), hometown: str(i.hometown), domicile: str(i.domicile, d.identity.domicile),
    },
    genderExpression: GENDER_EXPRESSIONS.some((g) => g.id === r.genderExpression) ? (r.genderExpression as GenderExpression) : null,
    appearance,
    clothing,
    personality: Array.isArray(r.personality) ? (r.personality.filter((t) => TRAITS.includes(t as Trait)) as Trait[]).slice(0, MAX_TRAITS) : [],
    region: Object.fromEntries(Object.keys(d.region).map((k) => [k, k === 'province' ? (PROVINCES.includes(rg[k] as never) ? (rg[k] as string) : '') : str(rg[k])])) as Region,
    education: Object.fromEntries(Object.keys(d.education).map((k) => [k, str(ed[k], d.education[k as keyof Education])])) as Education,
    relationship: { preference: RELATIONSHIP_PREFERENCES.some((p) => p.id === obj(r.relationship).preference) ? (obj(r.relationship).preference as RelationshipPreference) : null },
  }
}
