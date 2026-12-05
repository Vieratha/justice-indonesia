import type { ThemeId } from '../ui/theme.ts'
import { isProvince, PROVINCES } from './locations.ts'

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

/** Not asked in the creator. null is the neutral starting value; it develops through play in Tahap 7 and is never derived from gender. */
export type GenderExpression = 'maskulin' | 'feminin' | 'androgini' | 'kustom'
export const GENDER_EXPRESSIONS: { id: GenderExpression; label: string }[] = [
  { id: 'maskulin', label: 'Maskulin' },
  { id: 'feminin', label: 'Feminin' },
  { id: 'androgini', label: 'Androgini' },
  { id: 'kustom', label: 'Kustom / Campuran' },
]

/** Traits shape dialogue variants and NPC reactions only; they never set legal competencies or case outcomes. */
export const TRAITS = [
  'Lembut', 'Sabar', 'Idealis', 'Perfeksionis', 'Humoris', 'Pemberani', 'Introvert', 'Ekstrovert',
  'Kritis', 'Analitis', 'Empatik', 'Tegas', 'Ambisius', 'Diplomatis', 'Tenang', 'Karismatik',
] as const
export type Trait = (typeof TRAITS)[number]
export const MIN_TRAITS = 3
export const MAX_TRAITS = 5
/** Trait ids from Tahap 2 that were renamed. */
const OLD_TRAITS: Record<string, Trait> = { Asertif: 'Tegas' }

// Not asked in the creator. Kept in the model so attraction can develop through story events in Tahap 7.
export type RelationshipPreference = 'laki-laki' | 'perempuan' | 'keduanya' | 'tidak-romansa'
export const RELATIONSHIP_PREFERENCES: { id: RelationshipPreference; label: string }[] = [
  { id: 'laki-laki', label: 'Tertarik pada laki-laki' },
  { id: 'perempuan', label: 'Tertarik pada perempuan' },
  { id: 'keduanya', label: 'Tertarik pada keduanya' },
  { id: 'tidak-romansa', label: 'Tidak tertarik romansa' },
]

export { PROVINCES }

// ── Hair catalog. Each entry is drawn from its parameters (ui/avatar), so a new style is one line here.
// Both catalogs are open to every character; the character's own catalog is listed first.
export type HairLength = 'pendek' | 'sedang' | 'panjang'
export type HairTexture = 'lurus' | 'bergelombang' | 'keriting'
export type HairFringe = 'cepak' | 'samping' | 'tengah' | 'poni' | 'jabrik' | 'undercut'
export type HairExtra = 'ikat' | 'cepol' | 'kepang'
export type HairStyle = { id: string; label: string; catalog: Gender; length: HairLength; texture: HairTexture; fringe: HairFringe; extra?: HairExtra }
export const HAIR_STYLES = [
  { id: 'cepak', label: 'Cepak', catalog: 'laki-laki', length: 'pendek', texture: 'lurus', fringe: 'cepak' },
  { id: 'pendek-rapi', label: 'Pendek rapi', catalog: 'laki-laki', length: 'pendek', texture: 'lurus', fringe: 'samping' },
  { id: 'undercut', label: 'Undercut', catalog: 'laki-laki', length: 'pendek', texture: 'lurus', fringe: 'undercut' },
  { id: 'jabrik', label: 'Jabrik', catalog: 'laki-laki', length: 'pendek', texture: 'lurus', fringe: 'jabrik' },
  { id: 'pendek-gelombang', label: 'Pendek bergelombang', catalog: 'laki-laki', length: 'pendek', texture: 'bergelombang', fringe: 'samping' },
  { id: 'pendek-ikal', label: 'Pendek keriting', catalog: 'laki-laki', length: 'pendek', texture: 'keriting', fringe: 'samping' },
  { id: 'sedang-belah-tengah', label: 'Sedang belah tengah', catalog: 'laki-laki', length: 'sedang', texture: 'lurus', fringe: 'tengah' },
  { id: 'sedang-keriting', label: 'Sedang keriting', catalog: 'laki-laki', length: 'sedang', texture: 'keriting', fringe: 'tengah' },
  { id: 'gondrong-cepol', label: 'Gondrong dicepol', catalog: 'laki-laki', length: 'panjang', texture: 'lurus', fringe: 'samping', extra: 'cepol' },
  { id: 'pixie', label: 'Pixie', catalog: 'perempuan', length: 'pendek', texture: 'bergelombang', fringe: 'samping' },
  { id: 'bob', label: 'Bob berponi', catalog: 'perempuan', length: 'sedang', texture: 'lurus', fringe: 'poni' },
  { id: 'sedang', label: 'Sebahu', catalog: 'perempuan', length: 'sedang', texture: 'lurus', fringe: 'tengah' },
  { id: 'sebahu-gelombang', label: 'Sebahu bergelombang', catalog: 'perempuan', length: 'sedang', texture: 'bergelombang', fringe: 'samping' },
  { id: 'panjang-lurus', label: 'Panjang lurus', catalog: 'perempuan', length: 'panjang', texture: 'lurus', fringe: 'tengah' },
  { id: 'panjang-poni', label: 'Panjang berponi', catalog: 'perempuan', length: 'panjang', texture: 'lurus', fringe: 'poni' },
  { id: 'panjang-gelombang', label: 'Panjang bergelombang', catalog: 'perempuan', length: 'panjang', texture: 'bergelombang', fringe: 'samping' },
  { id: 'panjang-keriting', label: 'Panjang keriting', catalog: 'perempuan', length: 'panjang', texture: 'keriting', fringe: 'tengah' },
  { id: 'panjang-ikat', label: 'Kuncir kuda', catalog: 'perempuan', length: 'panjang', texture: 'lurus', fringe: 'samping', extra: 'ikat' },
  { id: 'cepol', label: 'Cepol', catalog: 'perempuan', length: 'panjang', texture: 'lurus', fringe: 'tengah', extra: 'cepol' },
  { id: 'kepang', label: 'Kepang', catalog: 'perempuan', length: 'panjang', texture: 'lurus', fringe: 'tengah', extra: 'kepang' },
] as const satisfies readonly HairStyle[]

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
  cheeks: [{ id: 'normal', label: 'Normal' }, { id: 'sedikit-berisi', label: 'Sedikit berisi' }, { id: 'berisi', label: 'Berisi' }, { id: 'tirus', label: 'Tirus' }],
  eyes: [{ id: 'bulat', label: 'Bulat' }, { id: 'sipit', label: 'Sipit' }, { id: 'tajam', label: 'Tajam' }],
  eyeColor: [
    { id: 'hitam', label: 'Hitam', color: '#1d1d1f' }, { id: 'cokelat-tua', label: 'Cokelat tua', color: '#3b2a20' },
    { id: 'cokelat', label: 'Cokelat', color: '#6b4423' }, { id: 'hazel', label: 'Hazel', color: '#7a6a3a' },
  ],
  brows: [{ id: 'tipis', label: 'Tipis' }, { id: 'lurus', label: 'Lurus' }, { id: 'tebal', label: 'Tebal' }],
  nose: [{ id: 'kecil', label: 'Kecil' }, { id: 'sedang', label: 'Sedang' }, { id: 'mancung', label: 'Mancung' }],
  lips: [{ id: 'tipis', label: 'Tipis' }, { id: 'sedang', label: 'Sedang' }, { id: 'penuh', label: 'Penuh' }],
  hair: HAIR_STYLES,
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

// ── Clothing (addendum 01 §6). The starting choice is limited to the character's gender catalog; wider choices open through expression development in Tahap 7. A few designs unlock later (no mechanic yet). ──
// Design names and colours are placeholder implementation details, not GDD decisions.
export type OutfitCategory = 'kantor' | 'sidang' | 'kasual' | 'formal' | 'akhir-pekan'
export const OUTFIT_CATEGORIES: { id: OutfitCategory; label: string }[] = [
  { id: 'kantor', label: 'Kantor' }, { id: 'sidang', label: 'Sidang' }, { id: 'kasual', label: 'Kasual' }, { id: 'formal', label: 'Acara formal' }, { id: 'akhir-pekan', label: 'Akhir pekan' },
]
export type Outfit = {
  id: string; category: OutfitCategory; label: string; catalog: Gender
  top: { style: 'kemeja' | 'blazer' | 'toga' | 'kaos' | 'hoodie' | 'jas' | 'batik' | 'cardigan'; color: string; inner?: string; long: boolean }
  bottom: { style: 'celana' | 'rok' | 'celana-pendek' | 'gaun'; color: string }
  shoes: string
  /** How the design is obtained later (progression, achievement, story). Locked in the creator for now. */
  unlock?: string
}
const L = 'laki-laki', P = 'perempuan'
export const OUTFITS: Outfit[] = [
  { id: 'kantor-blazer', catalog: L, category: 'kantor', label: 'Kemeja dan blazer', top: { style: 'blazer', color: '#2f3a4d', inner: '#f3f1ea', long: true }, bottom: { style: 'celana', color: '#2f3a4d' }, shoes: '#1f1f22' },
  { id: 'kantor-kemeja', catalog: L, category: 'kantor', label: 'Kemeja lengan panjang', top: { style: 'kemeja', color: '#dfe4ea', long: true }, bottom: { style: 'celana', color: '#3a3f4a' }, shoes: '#1f1f22' },
  { id: 'kantor-rok', catalog: P, category: 'kantor', label: 'Blazer dan rok', top: { style: 'blazer', color: '#4a4a48', inner: '#f3f1ea', long: true }, bottom: { style: 'rok', color: '#4a4a48' }, shoes: '#1f1f22' },
  { id: 'kantor-blazer-celana', catalog: P, category: 'kantor', label: 'Blazer dan celana', top: { style: 'blazer', color: '#3b3346', inner: '#f3f1ea', long: true }, bottom: { style: 'celana', color: '#3b3346' }, shoes: '#1f1f22' },
  { id: 'kantor-cardigan', catalog: P, category: 'kantor', label: 'Blus dan cardigan', top: { style: 'cardigan', color: '#7c6a55', inner: '#efe6d6', long: true }, bottom: { style: 'celana', color: '#3a3a3c' }, shoes: '#2a2321' },
  { id: 'sidang-celana', catalog: L, category: 'sidang', label: 'Toga dan celana', top: { style: 'toga', color: '#18181b', inner: '#f3f1ea', long: true }, bottom: { style: 'celana', color: '#18181b' }, shoes: '#0f0f10' },
  { id: 'sidang-rok', catalog: P, category: 'sidang', label: 'Toga dan rok', top: { style: 'toga', color: '#18181b', inner: '#f3f1ea', long: true }, bottom: { style: 'rok', color: '#18181b' }, shoes: '#0f0f10' },
  { id: 'sidang-celana-p', catalog: P, category: 'sidang', label: 'Toga dan celana', top: { style: 'toga', color: '#18181b', inner: '#f3f1ea', long: true }, bottom: { style: 'celana', color: '#18181b' }, shoes: '#0f0f10' },
  { id: 'kasual-kaos', catalog: L, category: 'kasual', label: 'Kaos dan jins', top: { style: 'kaos', color: '#6f8a7a', long: false }, bottom: { style: 'celana', color: '#3c4f6b' }, shoes: '#e9e6df' },
  { id: 'kasual-kemeja', catalog: L, category: 'kasual', label: 'Kemeja santai', top: { style: 'kemeja', color: '#a35d4a', long: true }, bottom: { style: 'celana', color: '#5a5048' }, shoes: '#3a2c25' },
  { id: 'kasual-blus', catalog: P, category: 'kasual', label: 'Blus dan jins', top: { style: 'kemeja', color: '#c98f8a', long: false }, bottom: { style: 'celana', color: '#3c4f6b' }, shoes: '#e9e6df' },
  { id: 'kasual-rok', catalog: P, category: 'kasual', label: 'Kaos dan rok', top: { style: 'kaos', color: '#8a9fb4', long: false }, bottom: { style: 'rok', color: '#4d4a5c' }, shoes: '#e9e6df' },
  { id: 'formal-jas', catalog: L, category: 'formal', label: 'Jas lengkap', top: { style: 'jas', color: '#1d2433', inner: '#f3f1ea', long: true }, bottom: { style: 'celana', color: '#1d2433' }, shoes: '#0f0f10' },
  { id: 'formal-batik', catalog: L, category: 'formal', label: 'Batik lengan panjang', top: { style: 'batik', color: '#7a4a24', inner: '#d9b77a', long: true }, bottom: { style: 'celana', color: '#26262a' }, shoes: '#1f1f22' },
  { id: 'formal-setelan', catalog: L, category: 'formal', label: 'Setelan acara kenegaraan', top: { style: 'jas', color: '#232a3a', inner: '#e8e3d6', long: true }, bottom: { style: 'celana', color: '#232a3a' }, shoes: '#0f0f10', unlock: 'Terbuka lewat progres karier' },
  { id: 'formal-gaun', catalog: P, category: 'formal', label: 'Gaun formal', top: { style: 'kemeja', color: '#5b2f3c', long: false }, bottom: { style: 'gaun', color: '#5b2f3c' }, shoes: '#1f1f22' },
  { id: 'formal-batik-rok', catalog: P, category: 'formal', label: 'Batik dan rok', top: { style: 'batik', color: '#6a3a4a', inner: '#d9b77a', long: true }, bottom: { style: 'rok', color: '#26262a' }, shoes: '#1f1f22' },
  { id: 'formal-setelan-p', catalog: P, category: 'formal', label: 'Setelan acara kenegaraan', top: { style: 'jas', color: '#2d2a3a', inner: '#e8e3d6', long: true }, bottom: { style: 'rok', color: '#2d2a3a' }, shoes: '#0f0f10', unlock: 'Terbuka lewat progres karier' },
  { id: 'akhir-pekan-kaos', catalog: L, category: 'akhir-pekan', label: 'Kaos dan celana pendek', top: { style: 'kaos', color: '#c9a24a', long: false }, bottom: { style: 'celana-pendek', color: '#5b6b7a' }, shoes: '#e9e6df' },
  { id: 'akhir-pekan-hoodie', catalog: L, category: 'akhir-pekan', label: 'Hoodie', top: { style: 'hoodie', color: '#55606e', long: true }, bottom: { style: 'celana', color: '#2f3540' }, shoes: '#e9e6df' },
  { id: 'akhir-pekan-gaun', catalog: P, category: 'akhir-pekan', label: 'Gaun santai', top: { style: 'kaos', color: '#9bb59a', long: false }, bottom: { style: 'gaun', color: '#9bb59a' }, shoes: '#e9e6df' },
  { id: 'akhir-pekan-hoodie-p', catalog: P, category: 'akhir-pekan', label: 'Hoodie', top: { style: 'hoodie', color: '#7a6577', long: true }, bottom: { style: 'celana', color: '#2f3540' }, shoes: '#e9e6df' },
]
export type Clothing = Record<OutfitCategory, string>
/** Starting catalog for the creator. With no gender chosen yet, both catalogs are shown. */
export const outfitsFor = (gender: Gender | null, category: OutfitCategory) => OUTFITS.filter((o) => o.category === category && (!gender || o.catalog === gender))
/** First unlocked design of each category in the gender's catalog. */
export const defaultClothing = (gender: Gender): Clothing =>
  Object.fromEntries(OUTFIT_CATEGORIES.map((c) => [c.id, outfitsFor(gender, c.id).find((o) => !o.unlock)!.id])) as Clothing

export type Identity = {
  firstName: string; middleName: string; lastName: string
  gender: Gender | null
  /** yyyy-mm-dd */
  birthDate: string
  nationality: string
  /** Current domicile; independent of the regional background. */
  domicile: string
}
export type Region = { province: string; birthCity: string; grewUpCity: string; familyBackground: string; languages: string; traditions: string }
export type Education = { level: string; university: string; degree: string; achievements: string; organizations: string; internship: string; previousJob: string; motivation: string }

// Structured education choices; any field may also hold free text from "Lainnya". Universities are fictional
// (no real institution names); a real one can be typed through "Lainnya".
export const EDUCATION_LEVELS = ['S1', 'S2', 'S3'] as const
export const DEGREES_BY_LEVEL: Record<string, readonly string[]> = { S1: ['S.H.'], S2: ['M.H.', 'M.Kn.'], S3: ['Dr.'] }
export const EDUCATION_OPTIONS = {
  university: ['Universitas Adikara', 'Universitas Negeri Sindara', 'Institut Hukum Cempaka', 'Universitas Tanjung Wening', 'Sekolah Tinggi Hukum Nusantara Raya'],
  achievements: ['Tidak ada', 'Lulus dengan pujian', 'Juara kompetisi peradilan semu', 'Penerima beasiswa prestasi', 'Asisten dosen'],
  organizations: ['Tidak ada', 'Badan eksekutif mahasiswa', 'Klinik bantuan hukum kampus', 'Komunitas peradilan semu', 'Pers mahasiswa', 'Organisasi daerah'],
  internship: ['Tidak ada', 'Kantor advokat', 'Pengadilan', 'Kejaksaan', 'Lembaga bantuan hukum', 'Kantor notaris', 'Bagian hukum perusahaan'],
  previousJob: ['Belum pernah bekerja', 'Paralegal', 'Staf hukum perusahaan', 'Asisten peneliti hukum', 'Jurnalis', 'Pegawai administrasi'],
  motivation: ['Membela yang lemah', 'Menegakkan hukum', 'Tradisi keluarga', 'Tantangan intelektual', 'Karier yang stabil'],
} as const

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
  /** null = neutral start (not asked in the creator); develops through player decisions in Tahap 7. Not identity. */
  genderExpression: GenderExpression | null
  appearance: Appearance
  clothing: Clothing
  personality: Trait[]
  region: Region
  education: Education
  /** null = narrative default (see initialAttraction) until story events in Tahap 7 develop it. */
  relationship: { preference: RelationshipPreference | null }
}

/**
 * Narrative default at the start of the game: heterosexual relative to the character's gender. Only a story default;
 * attraction may develop through Tahap 7 events and never changes gender identity.
 */
export const initialAttraction = (g: Gender | null, r: CharacterData['relationship']): RelationshipPreference | null =>
  r.preference ?? (g === 'laki-laki' ? 'perempuan' : g === 'perempuan' ? 'laki-laki' : null)

export const DEFAULT_APPEARANCE: Appearance = {
  height: 'sedang', bodyType: 'sedang', proportion: 'seimbang', skin: 'k3', face: 'oval', cheeks: 'normal', eyes: 'bulat', eyeColor: 'cokelat-tua',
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
    identity: { ...splitName(name), gender: null, birthDate: '', nationality: 'Indonesia', domicile: 'Kota Adikara' },
    genderExpression: null,
    appearance: { ...DEFAULT_APPEARANCE },
    clothing: { ...DEFAULT_CLOTHING },
    personality: [],
    region: { province: '', birthCity: '', grewUpCity: '', familyBackground: '', languages: '', traditions: '' },
    education: { level: 'S1', university: '', degree: 'S.H.', achievements: '', organizations: '', internship: '', previousJob: '', motivation: '' },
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

export type CreatorStep = 'profesi' | 'gender' | 'identitas' | 'penampilan' | 'pakaian' | 'kepribadian' | 'daerah' | 'pendidikan' | 'tinjauan'

/** Missing or invalid fields per step; empty array = step complete. */
export function stepErrors(c: CharacterData, step: CreatorStep): string[] {
  const e: string[] = []
  switch (step) {
    case 'gender':
      if (!c.identity.gender) e.push('Pilih identitas gender.')
      break
    case 'identitas': {
      if (!c.identity.firstName.trim()) e.push('Nama depan wajib diisi.')
      const age = ageOn(c.identity.birthDate)
      if (age === null) e.push('Tanggal lahir wajib diisi.')
      else if (age < AGE_MIN || age > AGE_MAX) e.push(`Usia harus antara ${AGE_MIN} dan ${AGE_MAX} tahun.`)
      if (!c.identity.nationality.trim()) e.push('Kewarganegaraan wajib diisi.')
      if (!c.identity.domicile.trim()) e.push('Domisili saat ini wajib diisi.')
      break
    }
    case 'pakaian':
      for (const cat of OUTFIT_CATEGORIES) {
        const o = OUTFITS.find((x) => x.id === c.clothing[cat.id])
        if (!o || o.category !== cat.id || o.unlock || (c.identity.gender && o.catalog !== c.identity.gender)) e.push(`Pilih pakaian ${cat.label.toLowerCase()}.`)
      }
      break
    case 'kepribadian':
      if (c.personality.length < MIN_TRAITS || c.personality.length > MAX_TRAITS) e.push(`Pilih ${MIN_TRAITS}–${MAX_TRAITS} sifat.`)
      break
    case 'daerah':
      if (!isProvince(c.region.province)) e.push('Pilih provinsi asal dari daftar.')
      break
  }
  return e
}
export const CREATOR_STEPS: { id: CreatorStep; label: string }[] = [
  { id: 'profesi', label: 'Profesi' }, { id: 'gender', label: 'Gender' }, { id: 'identitas', label: 'Identitas' }, { id: 'penampilan', label: 'Penampilan' },
  { id: 'pakaian', label: 'Pakaian' }, { id: 'kepribadian', label: 'Kepribadian' }, { id: 'daerah', label: 'Latar daerah' }, { id: 'pendidikan', label: 'Pendidikan' },
  { id: 'tinjauan', label: 'Tinjauan' },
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
      birthDate: str(i.birthDate), nationality: str(i.nationality, d.identity.nationality), domicile: str(i.domicile, d.identity.domicile),
    },
    genderExpression: GENDER_EXPRESSIONS.some((g) => g.id === r.genderExpression) ? (r.genderExpression as GenderExpression) : null,
    appearance,
    clothing,
    personality: Array.isArray(r.personality)
      ? [...new Set(r.personality.map((t) => OLD_TRAITS[t as string] ?? t).filter((t) => TRAITS.includes(t as Trait)) as Trait[])].slice(0, MAX_TRAITS)
      : [],
    region: {
      ...(Object.fromEntries(Object.keys(d.region).map((k) => [k, k === 'province' ? (isProvince(rg[k]) ? rg[k] : '') : str(rg[k])])) as Region),
      // Tahap 2 kept "Kota asal" under identity; it moves to "Kota tempat tumbuh" when that is still empty.
      grewUpCity: str(rg.grewUpCity) || str(i.hometown),
    },
    education: Object.fromEntries(Object.keys(d.education).map((k) => [k, str(ed[k], d.education[k as keyof Education])])) as Education,
    relationship: { preference: RELATIONSHIP_PREFERENCES.some((p) => p.id === obj(r.relationship).preference) ? (obj(r.relationship).preference as RelationshipPreference) : null },
  }
}
