import { useId, useState } from 'react'
import { MOCK_PLAYER } from '../../data/mock/player'
import { ageOn, GENDERS, OUTFITS, professionLabel, type Gender } from '../../state/character'
import { profileName, type CharacterProfile } from '../../state/save'
import type { Competencies, SocialStats } from '../../types/game'
import { Avatar } from '../avatar/Avatar'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { EmptyState } from '../components/EmptyState'
import { ProgressBar } from '../components/ProgressBar'
import { PrototypeTag } from '../components/PrototypeTag'
import { PageHeader } from '../layout/PageHeader'

// Career Profile (Batch 2 Phase 2). Social stats (GDD §21) and legal competencies (GDD §12) are shown apart.
const SOCIAL: { key: keyof SocialStats; label: string }[] = [
  { key: 'reputasiProfesional', label: 'Reputasi Profesional' }, { key: 'kepercayaanPublik', label: 'Kepercayaan Publik' },
  { key: 'pengaruhSosial', label: 'Pengaruh Sosial' }, { key: 'integritas', label: 'Integritas' },
]
const COMPETENCIES: { key: keyof Competencies; label: string }[] = [
  { key: 'legalKnowledge', label: 'Pengetahuan Hukum' }, { key: 'investigation', label: 'Kemampuan Investigasi' }, { key: 'analytical', label: 'Penalaran Analitis' },
  { key: 'advocacy', label: 'Advokasi Persidangan' }, { key: 'caseManagement', label: 'Manajemen Perkara' },
]
// shortcut: 1–5 levels is a display placeholder, not a GDD scale; set when the progression system is built (Tahap 8).
const LEVELS = 5

/**
 * Tahap 1 profiles have no gender identity. They stay playable with the neutral placeholder avatar; the player may fill
 * it in here (never asked on load, never guessed). Once set it picks the illustrated base and is not changed here.
 */
function CompleteGender({ onSave }: { onSave: (g: Gender) => void }) {
  const [pick, setPick] = useState<Gender | null>(null)
  const name = useId()
  return (
    <fieldset className="mt-4 rounded border border-line bg-beige/40 p-3 text-sm">
      <legend className="px-1 font-medium text-ink">Lengkapi identitas gender</legend>
      <p className="text-xs text-ink-soft">Profil ini dibuat sebelum ada pilihan gender, jadi avatar memakai siluet netral. Pilihan ini opsional dan hanya mengisi identitas gender; profesi, penampilan, pakaian, progres, dan simpanan tidak berubah.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {GENDERS.map((g) => (
          <label key={g.id} className={`flex cursor-pointer items-center gap-2 rounded border px-3 py-1.5 has-focus-visible:outline-2 has-focus-visible:outline-brass-dark ${pick === g.id ? 'border-2 border-brass-dark bg-beige-dark font-semibold' : 'border-line bg-paper'}`}>
            <input type="radio" name={name} className="sr-only" checked={pick === g.id} onChange={() => setPick(g.id)} />
            {g.label}
          </label>
        ))}
      </div>
      <Button size="sm" variant="primary" className="mt-3" disabled={!pick} onClick={() => pick && onSave(pick)}>Simpan identitas gender</Button>
    </fieldset>
  )
}

export function CareerProfile({ profile, rank, office, onCompleteGender }: { profile: CharacterProfile; rank: string; office: string; onCompleteGender: (g: Gender) => void }) {
  const c = profile.character
  const name = profileName(profile)
  const age = ageOn(c.identity.birthDate)
  const facts: [string, string][] = [
    ['Profesi', professionLabel(c.profession)],
    ['Jabatan', rank],
    ['Tempat kerja', office],
    ['Usia', age !== null ? `${age} tahun` : '—'],
    ['Gender', GENDERS.find((g) => g.id === c.identity.gender)?.label ?? '—'],
    ['Asal daerah', c.region.province || '—'],
    ['Pendidikan', [c.education.level, c.education.degree, c.education.university].filter(Boolean).join(', ') || '—'],
    ['Kepribadian', c.personality.join(', ') || '—'],
  ]

  return (
    <>
      <PageHeader title="Profil Karier" breadcrumb={[{ label: 'Ruang Kerja', to: '/office' }, { label: 'Profil Karier' }]} actions={<PrototypeTag note="Angka statistik masih data contoh" />} />
      <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <Card>
          <Avatar base={c.identity.gender} appearance={c.appearance} outfit={OUTFITS.find((o) => o.id === c.clothing.kantor)!} label={`Avatar ${name}`} className="mx-auto h-72 w-auto" />
          <p className="mt-3 text-center font-serif text-xl text-ink">{name}</p>
          <dl className="mt-4 divide-y divide-line text-sm">
            {facts.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 py-1.5">
                <dt className="text-ink-soft">{k}</dt>
                <dd className="text-right text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          {!c.identity.gender && <CompleteGender onSave={onCompleteGender} />}
        </Card>

        <div className="space-y-6">
          <Card title="Pengalaman">
            <ProgressBar value={MOCK_PLAYER.xp} max={MOCK_PLAYER.xpNext} label={`${MOCK_PLAYER.xp} / ${MOCK_PLAYER.xpNext} XP menuju jenjang berikutnya`} />
          </Card>

          <div className="grid gap-6 xl:grid-cols-2">
            <Card title="Statistik sosial">
              <div className="space-y-3">
                {SOCIAL.map((s) => <ProgressBar key={s.key} value={MOCK_PLAYER.social[s.key]} label={s.label} />)}
              </div>
              <p className="mt-4 text-xs text-ink-soft">Memengaruhi akses, sikap tokoh, dan peluang. Tidak pernah menentukan keabsahan bukti atau hasil perkara.</p>
            </Card>
            <Card title="Kompetensi hukum">
              <ul className="space-y-2.5 text-sm">
                {COMPETENCIES.map((k) => {
                  const v = MOCK_PLAYER.competencies[k.key]
                  return (
                    <li key={k.key} className="flex items-center justify-between gap-3">
                      <span className="text-ink">{k.label}</span>
                      <span role="img" aria-label={`Tingkat ${v} dari ${LEVELS}`} className="flex gap-1">
                        {Array.from({ length: LEVELS }, (_, i) => <span key={i} className={`h-2.5 w-5 rounded-sm ${i < v ? 'bg-brass-dark' : 'bg-beige-dark'}`} />)}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </Card>
          </div>

          <Card title="Jalur progresi">
            <ol className="grid gap-3 text-sm sm:grid-cols-3">
              {[
                ['Progresi profesional', 'Kenaikan jenjang melalui pengalaman dan penanganan perkara.'],
                ['Pimpinan institusi', 'Pengangkatan terpisah, bukan kenaikan otomatis.'],
                ['Peluang politik nasional', 'Peluang lanjutan setelah karier hukum berkembang.'],
              ].map(([t, d], i) => (
                <li key={t} className="rounded border border-line bg-beige/40 p-3">
                  <p className="text-xs text-ink-soft">Tingkat {i + 1}</p>
                  <p className="font-medium text-ink">{t}</p>
                  <p className="mt-1 text-ink-soft">{d}</p>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-xs text-ink-soft">Jenjang dalam game adalah representasi fiktif perkembangan karier, bukan pemetaan resmi jabatan.</p>
          </Card>

          <Card title="Riwayat perkara">
            <EmptyState icon="archive" title="Belum ada perkara selesai" message="Perkara yang selesai di Bab 1 akan tercatat di sini beserta hasil dan evaluasinya." />
          </Card>
        </div>
      </div>
    </>
  )
}
