import { useEffect, useId, useState, type ReactNode } from 'react'
import {
  AGE_MAX, AGE_MIN, ageOn, allErrors, APPEARANCE_OPTIONS, CREATOR_STEPS, defaultClothing, DEGREES_BY_LEVEL, displayName, EDUCATION_LEVELS, EDUCATION_OPTIONS, EXTRAS,
  GENDERS, HAIR_STYLES, MAX_TRAITS, MIN_TRAITS, OUTFIT_CATEGORIES, OUTFITS, outfitsFor, professionLabel, PROFESSIONS, stepErrors, themeForGender, TRAITS,
  type Appearance, type CharacterData, type CreatorStep, type Education, type Gender, type Identity, type OutfitCategory, type Region,
} from '../../state/character'
import { citiesFor, GAME_CITY, PROVINCES } from '../../state/locations'
import type { CharacterProfile } from '../../state/save'
import { Avatar } from '../avatar/Avatar'
import { avatarPieces } from '../avatar/assets'
import { EXPRESSIONS, standIns, type Expression } from '../avatar/layers'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { Modal } from '../components/Modal'
import { applyTheme, THEMES, type ThemeId } from '../theme'

// Character Creator (Tahap 2, addendum 01 §2–§14). Onboarding after Permainan Baru; the Main Menu is untouched.
// The draft is written to the profile on every step change, so it can be resumed from Lanjutkan.
// Not here on purpose: legal specialisation (⚖️ needs research first), local account layer (D1), gender expression
// and relationship questions (start neutral / narrative default; both develop in Tahap 7), Cross-Expression mechanics (Tahap 7).

type Prefs = CharacterProfile['preferences']
export type CreatorResult = { character: CharacterData; preferences: Prefs }

const inputCls = 'w-full rounded border border-line bg-paper px-3 py-2 text-ink placeholder:text-ink-soft/70'

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-soft">{hint}</span>}
    </label>
  )
}

function Text({ label, value, onChange, hint, placeholder, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; hint?: string; placeholder?: string; type?: string }) {
  return <Field label={label} hint={hint}><input type={type} className={inputCls} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} /></Field>
}

/** Typeable, searchable text field (native datalist). Free text stays allowed; callers validate where a list value is required. */
function Combo({ label, value, onChange, options, hint, placeholder }: { label: string; value: string; onChange: (v: string) => void; options: readonly string[]; hint?: string; placeholder?: string }) {
  const id = useId()
  return (
    <Field label={label} hint={hint}>
      <input list={id} autoComplete="off" className={inputCls} value={value} placeholder={placeholder ?? 'Ketik untuk mencari'} onChange={(e) => onChange(e.target.value)} />
      <datalist id={id}>{options.map((o) => <option key={o} value={o} />)}</datalist>
    </Field>
  )
}

const OTHER = '__lainnya'
/** Structured choice with "Lainnya…", which opens a free-text input. Empty value = not filled (optional). */
function SelectOther({ label, value, options, onChange }: { label: string; value: string; options: readonly string[]; onChange: (v: string) => void }) {
  const id = useId()
  const [other, setOther] = useState(value !== '' && !options.includes(value))
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-ink">{label}</label>
      <select id={id} className={inputCls} value={other ? OTHER : value} onChange={(e) => {
        const v = e.target.value
        setOther(v === OTHER)
        onChange(v === OTHER ? '' : v)
      }}>
        <option value="">Pilih (opsional)</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
        <option value={OTHER}>Lainnya…</option>
      </select>
      {other && <input className={`${inputCls} mt-2`} aria-label={`${label}, isian lainnya`} placeholder="Tulis sendiri" value={value} onChange={(e) => onChange(e.target.value)} />}
    </div>
  )
}

/** Radio cards; exactly one per group is marked. `color` shows a colour chip. */
function Choice<T extends string>({ legend, options, value, onChange, cols = 3 }: { legend: string; options: readonly { id: T; label: string; blurb?: string; color?: string; disabled?: string }[]; value: T | null; onChange: (v: T) => void; cols?: number }) {
  const name = useId()
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-ink">{legend}</legend>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${cols >= 4 ? 7 : 9}rem, 1fr))` }}>
        {options.map((o) => {
          const on = value === o.id
          return (
            <label key={o.id} className={`flex items-center gap-2 rounded border px-3 py-2 text-sm transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brass-dark ${o.disabled ? 'cursor-not-allowed opacity-55' : 'cursor-pointer'} ${on ? 'border-2 border-brass-dark bg-beige-dark' : 'border-line bg-paper hover:bg-beige/40'}`}>
              <input type="radio" name={name} className="sr-only" checked={on} disabled={!!o.disabled} onChange={() => onChange(o.id)} />
              {o.color && <span aria-hidden="true" className="h-5 w-5 shrink-0 rounded-full border border-ink/20" style={{ background: o.color }} />}
              <span className="min-w-0 flex-1">
                <span className={`block ${on ? 'font-semibold' : ''} text-ink`}>{o.label}</span>
                {(o.blurb || o.disabled) && <span className="block text-xs text-ink-soft">{o.disabled ? `Terkunci · ${o.disabled}` : o.blurb}</span>}
              </span>
              {on && <span aria-hidden="true" className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brass-dark text-xs text-paper">✓</span>}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function Toggle({ label, checked, onChange, disabled }: { label: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <label className={`inline-flex items-center gap-2 rounded border px-3 py-1.5 text-sm has-focus-visible:outline-2 has-focus-visible:outline-brass-dark ${disabled ? 'cursor-not-allowed opacity-55' : 'cursor-pointer'} ${checked ? 'border-brass-dark bg-beige font-semibold' : 'border-line bg-paper'}`}>
      <input type="checkbox" className="sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span aria-hidden="true" className={`grid h-4 w-4 place-items-center rounded-sm border ${checked ? 'border-brass-dark bg-brass-dark text-paper' : 'border-ink-soft/60'}`}>{checked ? '✓' : ''}</span>
      {label}
    </label>
  )
}

function ThemePicker({ value, onChange }: { value: ThemeId; onChange: (t: ThemeId) => void }) {
  return (
    <Choice legend="Tema tampilan" cols={2} value={value} onChange={onChange}
      options={THEMES.map((t) => ({ id: t.id, label: t.label, color: t.swatches[2], blurb: 'Dapat diganti kapan saja di Pengaturan' }))} />
  )
}

const label = <T extends string>(list: readonly { id: T; label: string }[], id: T | null) => list.find((o) => o.id === id)?.label ?? '—'

export function CharacterCreator({ profile, onPersist, onExit, onConfirm }: {
  profile: CharacterProfile
  /** Writes the draft; returns false when storage failed (the creator keeps its state). */
  onPersist: (r: CreatorResult) => boolean
  onExit: () => void
  onConfirm: (r: CreatorResult) => void
}) {
  const [c, setC] = useState(profile.character)
  const [prefs, setPrefs] = useState(profile.preferences)
  const [step, setStep] = useState<CreatorStep>('profesi')
  const [shownErrors, setShownErrors] = useState<string[]>([])
  const [expression, setExpression] = useState<Expression>('netral')
  const [previewCat, setPreviewCat] = useState<OutfitCategory>('kantor')
  const [confirming, setConfirming] = useState(false)

  useEffect(() => applyTheme(prefs.theme), [prefs.theme])

  const idx = CREATOR_STEPS.findIndex((s) => s.id === step)
  const name = displayName(c.identity) || 'Karakter baru'
  const outfit = OUTFITS.find((o) => o.id === c.clothing[previewCat])!
  const age = ageOn(c.identity.birthDate)

  const setIdentity = (p: Partial<Identity>) => setC((x) => ({ ...x, identity: { ...x.identity, ...p } }))
  const setLook = (p: Partial<Appearance>) => setC((x) => ({ ...x, appearance: { ...x.appearance, ...p } }))
  const setRegion = (p: Partial<Region>) => setC((x) => ({ ...x, region: { ...x.region, ...p } }))
  const setEdu = (p: Partial<Education>) => setC((x) => ({ ...x, education: { ...x.education, ...p } }))
  const setGender = (g: Gender) => {
    // Starting outfits come from the gender's catalog: keep valid picks, replace the rest with that catalog's defaults.
    setC((x) => {
      const fallback = defaultClothing(g)
      const clothing = Object.fromEntries(OUTFIT_CATEGORIES.map((cat) => [cat.id, OUTFITS.find((o) => o.id === x.clothing[cat.id])?.catalog === g ? x.clothing[cat.id] : fallback[cat.id]])) as CharacterData['clothing']
      return { ...x, identity: { ...x.identity, gender: g }, clothing }
    })
    // GDD §14: the initial theme follows gender until the player picks a theme.
    if (g && !prefs.themeChosen) setPrefs((p) => ({ ...p, theme: themeForGender(g) }))
  }

  const go = (to: CreatorStep, check: boolean) => {
    const errs = check ? stepErrors(c, step) : []
    setShownErrors(errs)
    if (errs.length) return
    if (c.identity.firstName.trim() && !onPersist({ character: c, preferences: prefs })) return
    setStep(to)
    if (to === 'pakaian') setPreviewCat('kantor')
    window.scrollTo({ top: 0 })
  }
  const exit = () => { if (!c.identity.firstName.trim() || onPersist({ character: c, preferences: prefs })) onExit() }
  const remaining = allErrors(c)

  let body: ReactNode
  switch (step) {
    case 'profesi':
      body = <Choice legend="Pilih profesi" cols={2} value={c.profession} onChange={(v) => setC({ ...c, profession: v })} options={PROFESSIONS.map((p) => ({ ...p }))} />
      break
    case 'gender':
      body = (
        <div className="space-y-6">
          <Choice legend="Identitas gender" cols={2} value={c.identity.gender} onChange={setGender} options={GENDERS} />
          <p className="text-sm text-ink-soft">Identitas gender menentukan rute naratif utama. Gender tidak menentukan kecerdasan, kompetensi, integritas, atau kemampuan profesional.</p>
          <ThemePicker value={prefs.theme} onChange={(t) => setPrefs({ theme: t, themeChosen: true })} />
          {!prefs.themeChosen && <p className="-mt-4 text-xs text-ink-soft">Tema awal mengikuti identitas gender sampai Anda memilih tema sendiri.</p>}
        </div>
      )
      break
    case 'identitas':
      body = (
        <div className="grid gap-4 sm:grid-cols-3">
          <Text label="Nama depan" value={c.identity.firstName} onChange={(v) => setIdentity({ firstName: v })} hint="Terisi dari Nama Karakter di Menu Utama" />
          <Text label="Nama tengah (opsional)" value={c.identity.middleName} onChange={(v) => setIdentity({ middleName: v })} />
          <Text label="Nama belakang (opsional)" value={c.identity.lastName} onChange={(v) => setIdentity({ lastName: v })} />
          <Text label="Tanggal lahir" type="date" value={c.identity.birthDate} onChange={(v) => setIdentity({ birthDate: v })} hint={age !== null ? `Usia ${age} tahun` : `Usia ${AGE_MIN}–${AGE_MAX} tahun`} />
          <Text label="Kewarganegaraan" value={c.identity.nationality} onChange={(v) => setIdentity({ nationality: v })} />
          <Combo label="Domisili saat ini" value={c.identity.domicile} onChange={(v) => setIdentity({ domicile: v })} options={[GAME_CITY, ...citiesFor('')]} hint="Tempat tinggal sekarang; terpisah dari daerah asal" />
        </div>
      )
      break
    case 'penampilan': {
      const O = APPEARANCE_OPTIONS
      // Both hair catalogs are open; the character's own is listed first.
      const hairGroups = c.identity.gender === 'perempuan' ? [...GENDERS].reverse() : GENDERS
      body = (
        <div className="space-y-5">
          <p className="text-sm text-ink-soft">Penampilan tidak memberi keuntungan profesional apa pun. Semua pilihan terbuka untuk setiap karakter.</p>
          <Choice legend="Tinggi" value={c.appearance.height} onChange={(v) => setLook({ height: v })} options={O.height} />
          <Choice legend="Tipe tubuh" value={c.appearance.bodyType} onChange={(v) => setLook({ bodyType: v })} options={O.bodyType} />
          <Choice legend="Proporsi" value={c.appearance.proportion} onChange={(v) => setLook({ proportion: v })} options={O.proportion} />
          <Choice legend="Warna kulit" cols={4} value={c.appearance.skin} onChange={(v) => setLook({ skin: v })} options={O.skin} />
          <Choice legend="Bentuk wajah" value={c.appearance.face} onChange={(v) => setLook({ face: v })} options={O.face} />
          <Choice legend="Pipi" value={c.appearance.cheeks} onChange={(v) => setLook({ cheeks: v })} options={O.cheeks} />
          <Choice legend="Bentuk mata" value={c.appearance.eyes} onChange={(v) => setLook({ eyes: v })} options={O.eyes} />
          <Choice legend="Warna mata" cols={4} value={c.appearance.eyeColor} onChange={(v) => setLook({ eyeColor: v })} options={O.eyeColor} />
          <Choice legend="Alis" value={c.appearance.brows} onChange={(v) => setLook({ brows: v })} options={O.brows} />
          <Choice legend="Hidung" value={c.appearance.nose} onChange={(v) => setLook({ nose: v })} options={O.nose} />
          <Choice legend="Bibir" value={c.appearance.lips} onChange={(v) => setLook({ lips: v })} options={O.lips} />
          {hairGroups.map((g) => (
            <Choice key={g.id} legend={`Gaya rambut — katalog ${g.label.toLowerCase()}`} value={c.appearance.hair} onChange={(v) => setLook({ hair: v })} options={HAIR_STYLES.filter((h) => h.catalog === g.id)} />
          ))}
          <Choice legend="Warna rambut" cols={4} value={c.appearance.hairColor} onChange={(v) => setLook({ hairColor: v })} options={O.hairColor} />
          <Choice legend="Rambut wajah" value={c.appearance.facialHair} onChange={(v) => setLook({ facialHair: v })} options={O.facialHair} />
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-ink">Tambahan</legend>
            <div className="flex flex-wrap gap-2">{EXTRAS.map((x) => <Toggle key={x.id} label={x.label} checked={c.appearance[x.id]} onChange={(v) => setLook({ [x.id]: v })} />)}</div>
          </fieldset>
        </div>
      )
      break
    }
    case 'pakaian':
      body = (
        <div className="space-y-5">
          <p className="text-sm text-ink-soft">Pilih satu desain untuk setiap kategori. Pilihan awal mengikuti katalog {label(GENDERS, c.identity.gender).toLowerCase()}; pilihan yang lebih luas dapat terbuka lewat perkembangan karakter. Pratinjau berubah setelah Anda mengeklik desain.</p>
          {OUTFIT_CATEGORIES.map((cat) => (
            <Choice key={cat.id} legend={cat.label} value={c.clothing[cat.id]} onChange={(v) => { setC({ ...c, clothing: { ...c.clothing, [cat.id]: v } }); setPreviewCat(cat.id) }}
              options={outfitsFor(c.identity.gender, cat.id).map((o) => ({ id: o.id, label: o.label, color: o.top.color, disabled: o.unlock }))} />
          ))}
        </div>
      )
      break
    case 'kepribadian':
      body = (
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-ink">Pilih {MIN_TRAITS}–{MAX_TRAITS} sifat utama <span className="font-normal text-ink-soft">({c.personality.length} dipilih)</span></legend>
          <div className="flex flex-wrap gap-2">
            {TRAITS.map((t) => {
              const on = c.personality.includes(t)
              return <Toggle key={t} label={t} checked={on} disabled={!on && c.personality.length >= MAX_TRAITS} onChange={(v) => setC({ ...c, personality: v ? [...c.personality, t] : c.personality.filter((x) => x !== t) })} />
            })}
          </div>
          <p className="mt-3 text-sm text-ink-soft">Kepribadian memengaruhi variasi dialog dan reaksi tokoh. Kepribadian tidak menentukan kompetensi hukum atau hasil perkara.</p>
        </fieldset>
      )
      break
    case 'daerah':
      body = (
        <div className="grid gap-4 sm:grid-cols-2">
          <Combo label="Provinsi asal" value={c.region.province} onChange={(v) => setRegion({ province: v })} options={PROVINCES} hint="Pilih dari daftar 38 provinsi" />
          <Combo label="Kota kelahiran" value={c.region.birthCity} onChange={(v) => setRegion({ birthCity: v })} options={citiesFor(c.region.province)} hint="Kota di provinsi asal tampil lebih dulu; kabupaten dapat diketik" />
          <Combo label="Kota tempat tumbuh" value={c.region.grewUpCity} onChange={(v) => setRegion({ grewUpCity: v })} options={citiesFor(c.region.province)} />
          <Text label="Bahasa daerah yang dikuasai" value={c.region.languages} onChange={(v) => setRegion({ languages: v })} placeholder="Opsional" />
          <Text label="Latar keluarga" value={c.region.familyBackground} onChange={(v) => setRegion({ familyBackground: v })} placeholder="Opsional" />
          <Text label="Tradisi keluarga" value={c.region.traditions} onChange={(v) => setRegion({ traditions: v })} placeholder="Opsional" />
          <p className="text-sm text-ink-soft sm:col-span-2">Latar daerah dapat memunculkan dialog dan peristiwa tertentu, tanpa keuntungan atau kerugian permainan.</p>
        </div>
      )
      break
    case 'pendidikan': {
      const E = EDUCATION_OPTIONS
      const degrees = DEGREES_BY_LEVEL[c.education.level] ?? []
      body = (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Jenjang pendidikan">
            <select className={inputCls} value={c.education.level} onChange={(e) => {
              const level = e.target.value
              const known = Object.values(DEGREES_BY_LEVEL).flat().includes(c.education.degree)
              setEdu({ level, degree: known || !c.education.degree ? DEGREES_BY_LEVEL[level][0] : c.education.degree })
            }}>
              {EDUCATION_LEVELS.map((l) => <option key={l}>{l}</option>)}
            </select>
          </Field>
          <SelectOther key={`gelar-${c.education.level}`} label="Gelar" value={c.education.degree} options={degrees} onChange={(v) => setEdu({ degree: v })} />
          <SelectOther label="Universitas" value={c.education.university} options={E.university} onChange={(v) => setEdu({ university: v })} />
          <SelectOther label="Prestasi akademik" value={c.education.achievements} options={E.achievements} onChange={(v) => setEdu({ achievements: v })} />
          <SelectOther label="Organisasi mahasiswa" value={c.education.organizations} options={E.organizations} onChange={(v) => setEdu({ organizations: v })} />
          <SelectOther label="Pengalaman magang" value={c.education.internship} options={E.internship} onChange={(v) => setEdu({ internship: v })} />
          <SelectOther label="Pekerjaan sebelumnya" value={c.education.previousJob} options={E.previousJob} onChange={(v) => setEdu({ previousJob: v })} />
          <SelectOther label="Motivasi memilih karier hukum" value={c.education.motivation} options={E.motivation} onChange={(v) => setEdu({ motivation: v })} />
          <p className="text-sm text-ink-soft sm:col-span-2">Semua isian kecuali jenjang bersifat opsional. Nama universitas dalam daftar adalah fiktif; pilih "Lainnya" untuk menulis sendiri.</p>
        </div>
      )
      break
    }
    case 'tinjauan': {
      const rows: [string, ReactNode, CreatorStep][] = [
        ['Nama', name, 'identitas'],
        ['Usia', age !== null ? `${age} tahun` : '—', 'identitas'],
        ['Kewarganegaraan', c.identity.nationality || '—', 'identitas'],
        ['Domisili saat ini', c.identity.domicile || '—', 'identitas'],
        ['Profesi', professionLabel(c.profession), 'profesi'],
        ['Identitas gender', label(GENDERS, c.identity.gender), 'gender'],
        ['Gaya rambut', label(HAIR_STYLES, c.appearance.hair), 'penampilan'],
        ['Pakaian kantor', label(OUTFITS, c.clothing.kantor), 'pakaian'],
        ['Kepribadian', c.personality.join(', ') || '—', 'kepribadian'],
        ['Latar daerah', [c.region.province, c.region.birthCity && `lahir di ${c.region.birthCity}`, c.region.grewUpCity && `tumbuh di ${c.region.grewUpCity}`].filter(Boolean).join(' · ') || '—', 'daerah'],
        ['Pendidikan', [c.education.level, c.education.degree, c.education.university].filter(Boolean).join(', ') || '—', 'pendidikan'],
      ]
      body = (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar base={c.identity.gender} appearance={c.appearance} outfit={OUTFITS.find((o) => o.id === c.clothing.kantor)!} view="portrait" label={`Potret ${name}`} className="h-28 w-28 rounded-full border-2 border-brass-dark bg-beige" />
            <div>
              <p className="font-serif text-2xl text-ink">{name}</p>
              <p className="text-sm text-ink-soft">{professionLabel(c.profession)} · {label(GENDERS, c.identity.gender)}</p>
            </div>
          </div>
          <dl className="divide-y divide-line rounded border border-line bg-paper">
            {rows.map(([k, v, s]) => (
              <div key={k} className="flex items-center gap-3 px-4 py-2 text-sm">
                <dt className="w-44 shrink-0 text-ink-soft">{k}</dt>
                <dd className="min-w-0 flex-1 text-ink">{v}</dd>
                <Button variant="ghost" size="sm" onClick={() => go(s, false)}>Ubah</Button>
              </div>
            ))}
          </dl>
          <ThemePicker value={prefs.theme} onChange={(t) => setPrefs({ theme: t, themeChosen: true })} />
          {remaining.length > 0 && (
            <div role="alert" className="rounded border border-burgundy/40 bg-paper px-4 py-3 text-sm text-burgundy">
              <p className="font-semibold">Lengkapi dahulu:</p>
              <ul className="mt-1 list-disc pl-5">{remaining.map((e) => <li key={e}>{e}</li>)}</ul>
            </div>
          )}
        </div>
      )
      break
    }
  }

  return (
    <div className="ingame min-h-screen bg-beige text-ink">
      <header className="chrome sticky top-0 z-30 flex h-16 items-center gap-3 bg-charcoal px-4 text-bone sm:px-6">
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-xs uppercase tracking-[0.25em] text-bone-muted">Pembuatan karakter</p>
          <p className="truncate font-serif text-lg">{name}</p>
        </div>
        <Button variant="chrome" size="sm" onClick={exit}>Simpan draf & keluar</Button>
      </header>

      <nav aria-label="Langkah pembuatan karakter" className="border-b border-line bg-paper/70">
        <ol className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 py-2 text-sm sm:px-6">
          {CREATOR_STEPS.map((s, i) => (
            <li key={s.id}>
              <button type="button" onClick={() => go(s.id, false)} aria-current={s.id === step ? 'step' : undefined}
                className={`whitespace-nowrap rounded px-2.5 py-1 ${s.id === step ? 'bg-brass-deep font-semibold text-on-accent' : 'text-ink-soft hover:bg-beige-dark'}`}>
                {i + 1}. {s.label}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <Card title={`${idx + 1}. ${CREATOR_STEPS[idx].label}`}>
          {body}
          {shownErrors.length > 0 && (
            <ul role="alert" className="mt-5 list-disc rounded border border-burgundy/40 bg-paper py-2 pr-3 pl-8 text-sm text-burgundy">
              {shownErrors.map((e) => <li key={e}>{e}</li>)}
            </ul>
          )}
          <div className="mt-6 flex flex-wrap justify-between gap-2 border-t border-line pt-4">
            <Button variant="ghost" disabled={idx === 0} onClick={() => go(CREATOR_STEPS[idx - 1].id, false)}>← Kembali</Button>
            {step === 'tinjauan'
              ? <Button variant="primary" disabled={remaining.length > 0} onClick={() => setConfirming(true)}>Konfirmasi Karakter</Button>
              : <Button variant="primary" onClick={() => go(CREATOR_STEPS[idx + 1].id, true)}>Lanjut →</Button>}
          </div>
        </Card>

        <aside className="lg:sticky lg:top-20 lg:self-start">
          <Card title="Pratinjau">
            <Avatar base={c.identity.gender} appearance={c.appearance} outfit={outfit} expression={expression} label={`Avatar ${name}, pakaian ${outfit.label}, ekspresi ${label(EXPRESSIONS, expression)}`} className="mx-auto h-80 w-auto" />
            {(() => {
              const pieces = avatarPieces(c.identity.gender, c.appearance, outfit, expression), missing = standIns(pieces)
              const note = (text: string) => <p role="status" className="mt-2 rounded border border-burgundy/40 bg-paper px-2 py-1 text-xs text-burgundy">{text}</p>
              return (
                <>
                  <p className="mt-2 text-center text-xs text-ink-soft">Pakaian {label(OUTFIT_CATEGORIES, previewCat).toLowerCase()}{pieces.length > 0 && ' · ilustrasi (set pilot AI)'}</p>
                  {!pieces.length && note(c.identity.gender ? `Aset ilustrasi untuk karakter ${label(GENDERS, c.identity.gender).toLowerCase()} belum tersedia. Semua pilihan tetap tersimpan.` : 'Pilih identitas gender untuk menampilkan ilustrasi avatar.')}
                  {missing.length > 0 && (
                    <div role="status" className="mt-2 rounded border border-burgundy/40 bg-paper px-2 py-1 text-xs text-burgundy">
                      <p>Ilustrasi sementara, aset pilihan ini belum tersedia. Pilihan Anda tetap tersimpan.</p>
                      <ul className="mt-1 list-disc pl-4">{missing.map((m) => <li key={m}>{m}</li>)}</ul>
                    </div>
                  )}
                </>
              )
            })()}
            <label className="mt-3 block text-sm">
              <span className="mb-1 block text-ink-soft">Ekspresi</span>
              <select className={inputCls} value={expression} onChange={(e) => setExpression(e.target.value as Expression)}>
                {EXPRESSIONS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
              </select>
            </label>
            {step !== 'pakaian' && (
              <label className="mt-3 block text-sm">
                <span className="mb-1 block text-ink-soft">Kategori pakaian</span>
                <select className={inputCls} value={previewCat} onChange={(e) => setPreviewCat(e.target.value as OutfitCategory)}>
                  {OUTFIT_CATEGORIES.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
                </select>
              </label>
            )}
          </Card>
        </aside>
      </main>

      <Modal open={confirming} onClose={() => setConfirming(false)} title="Konfirmasi karakter"
        footer={<><Button variant="ghost" onClick={() => setConfirming(false)}>Periksa lagi</Button><Button variant="primary" onClick={() => { setConfirming(false); onConfirm({ character: c, preferences: prefs }) }}>Konfirmasi dan mulai</Button></>}>
        <p className="text-sm text-ink">Konfirmasi {name} sebagai {professionLabel(c.profession)} dan mulai permainan dari Bab 1?</p>
      </Modal>
    </div>
  )
}
