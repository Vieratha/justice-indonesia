import { casesNeeded, CHAPTER_1, COMPLETION_THRESHOLD, isResolved, OFFICE_AGENDA } from '../../data/mock/chapter'
import { CATEGORY_LABEL, findCase } from '../../data/mock/cases'
import { useLiveCases } from '../caseworkContext'
import { MOCK_NOTIFICATIONS } from '../../data/mock/notifications'
import { MOCK_PLAYER } from '../../data/mock/player'
import { profileName, type CharacterProfile } from '../../state/save'
import { Badge, CaseStatusBadge } from '../components/Badge'
import { Card } from '../components/Card'
import { Link } from '../components/Link'
import { LINK_CLASS as linkCls } from '../components/linkStyle'
import { ProgressBar } from '../components/ProgressBar'
import { PrototypeTag } from '../components/PrototypeTag'
import { PageHeader } from '../layout/PageHeader'

// Office Dashboard (Batch 2 Phase 2): briefing view of the day. Mock data; the chapter engine arrives in Tahap 5.

export function Office({ profile }: { profile: CharacterProfile }) {
  const CASE_INDEX = useLiveCases()
  const r = MOCK_PLAYER.resources
  const resolved = CASE_INDEX.filter((c) => isResolved(c.status)).length
  const unread = MOCK_NOTIFICATIONS.filter((n) => !n.read)

  return (
    <>
      <PageHeader title="Ruang Kerja" subtitle={`Selamat bekerja, ${profileName(profile)}. Bab ${CHAPTER_1.number} · Hari ${r.day} dari ${r.dayMax}.`} actions={<PrototypeTag />} />

      {profile.character.profession === 'advokat' && (
        <div role="note" className="mb-6 rounded border border-line bg-paper px-4 py-3 text-sm text-ink">
          Perkara contoh di bawah berasal dari jalur Jaksa. Ruang kerja dan perkara Advokat dibangun pada Tahap 6.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card title="Perkara aktif" actions={<Link to="/chapter" className={`text-sm ${linkCls}`}>Lihat semua</Link>}>
            <ul className="space-y-3">
              {CASE_INDEX.map((c) => (
                <li key={c.id} className="rounded border border-line bg-beige/40 p-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
                    <span className="tabular-nums">{c.number}</span>
                    <Badge tone={c.isMainCase ? 'brass' : 'neutral'}>{c.isMainCase ? 'Perkara utama' : 'Perkara sampingan'}</Badge>
                    <CaseStatusBadge status={c.status} />
                  </div>
                  <h3 className="mt-2 font-serif text-lg text-ink">{c.title}</h3>
                  <p className="mt-1 text-sm text-ink-soft">{c.summary}</p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-ink-soft">{CATEGORY_LABEL[c.category]} · Tenggat {c.deadline}</span>
                    <Link to={`/case/${c.id}/berkas`} className={linkCls}>Buka berkas →</Link>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Agenda hari ini">
            <ol className="divide-y divide-line">
              {OFFICE_AGENDA.map((a) => (
                <li key={a.id} className="flex gap-4 py-3 text-sm">
                  <span className="w-12 shrink-0 font-semibold tabular-nums text-ink">{a.time}</span>
                  <span className="min-w-0">
                    <span className="block font-medium text-ink">{a.title}</span>
                    <span className="block text-ink-soft">{a.detail}</span>
                    {a.caseId && <Link to={`/case/${a.caseId}/berkas`} className={`text-xs ${linkCls}`}>{findCase(a.caseId)?.number}</Link>}
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title={`Kemajuan Bab ${CHAPTER_1.number}`}>
            <ProgressBar value={resolved} max={CASE_INDEX.length} label="Perkara selesai" threshold={COMPLETION_THRESHOLD} />
            <p className="mt-3 text-sm text-ink-soft">
              {resolved} dari {CASE_INDEX.length} perkara selesai. Bab berikutnya terbuka bila perkara utama selesai, atau bila {casesNeeded(CASE_INDEX.length)} perkara selesai (aturan 80%).
            </p>
            <Link to="/chapter" className={`mt-3 inline-block text-sm ${linkCls}`}>Buka ringkasan bab</Link>
          </Card>

          <Card title="Kabar terbaru" actions={<Badge tone="info">{unread.length} baru</Badge>}>
            <ul className="space-y-3 text-sm">
              {MOCK_NOTIFICATIONS.slice(0, 3).map((n) => (
                <li key={n.id}>
                  <p className="font-medium text-ink">{n.title}</p>
                  <p className="text-ink-soft">{n.source} · {n.date}</p>
                </li>
              ))}
            </ul>
            <Link to="/notifications" className={`mt-3 inline-block text-sm ${linkCls}`}>Semua notifikasi</Link>
          </Card>
        </div>
      </div>
    </>
  )
}
