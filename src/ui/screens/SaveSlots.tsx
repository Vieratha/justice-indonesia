import { useState, type ReactNode } from 'react'
import { professionLabel } from '../../state/character'
import type { Casework } from '../../state/casework'
import { listProfiles, profileName, readSlot, SLOTS, validSaves, writeSave, deleteProfile, deleteSave, type CharacterProfile, type ProfileEntry, type SaveGame, type SlotId, type SlotState } from '../../state/save'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { EmptyState } from '../components/EmptyState'
import { Icon } from '../components/Icon'
import { Modal } from '../components/Modal'
import { useToast } from '../components/toastContext'
import { PageHeader } from '../layout/PageHeader'

// Tahap 1 slot screens: the pre-game "Lanjutkan" picker (Legal Noir) and the in-game save screen (/saves).

const fmt = (iso: string) => new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const slotLabel = (s: SlotId) => (s === 'auto' ? 'Autosave' : `Slot ${s}`)
const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e))

function slotDetail(s: SlotState) {
  if (s.status === 'ok') return `Bab ${s.save.chapter} · ${fmt(s.save.savedAt)}`
  if (s.status === 'broken') return 'Data rusak atau dari versi lain; tidak dapat dimuat.'
  return 'Kosong'
}

type Confirm = { title: string; message: string; action: string; danger?: boolean; run: () => void }

function ConfirmModal({ confirm, onClose }: { confirm: Confirm | null; onClose: () => void }) {
  return (
    <Modal
      open={confirm !== null}
      onClose={onClose}
      title={confirm?.title ?? ''}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Batal</Button>
        <Button variant={confirm?.danger ? 'danger' : 'primary'} onClick={() => { confirm?.run(); onClose() }}>{confirm?.action}</Button>
      </>}
    >
      <p className="text-sm text-ink">{confirm?.message}</p>
    </Modal>
  )
}

function Row({ title, detail, tone, children }: { title: string; detail: string; tone?: 'muted' | 'danger'; children?: ReactNode }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3">
      <span className="min-w-0">
        <span className="block font-serif text-ink">{title}</span>
        <span className={`block text-sm ${tone === 'danger' ? 'text-burgundy' : 'text-ink-soft'}`}>{detail}</span>
      </span>
      <span className="flex gap-2">{children}</span>
    </li>
  )
}

/** Lanjutkan (addendum 01 §3): choose a profile, then a slot. Only loads; never writes progress. */
export function ContinueScreen({ initialProfileId, onLoad, onEditDraft, onBack }: { initialProfileId: string | null; onLoad: (p: CharacterProfile, s: SaveGame) => void; onEditDraft: (p: CharacterProfile) => void; onBack: () => void }) {
  const [entries, setEntries] = useState(listProfiles)
  const [selected, setSelected] = useState(initialProfileId)
  const [confirm, setConfirm] = useState<Confirm | null>(null)
  const refresh = () => setEntries(listProfiles())
  const entry = entries.find((e) => e.id === selected)

  const pick = (e: ProfileEntry) => {
    const saves = validSaves(e)
    if (e.profile?.status === 'draft') onEditDraft(e.profile)
    else if (e.profile && saves.length === 1) onLoad(e.profile, saves[0])
    else setSelected(e.id)
  }
  const askDeleteProfile = (e: ProfileEntry) => {
    const n = e.slots.filter((s) => s.status !== 'empty').length
    setConfirm({
      title: 'Hapus profil',
      message: `Profil "${e.profile ? profileName(e.profile) : e.id}" akan dihapus permanen bersama seluruh simpanannya (${n} slot terisi, autosave ikut terhapus). Tindakan ini tidak dapat dibatalkan.`,
      action: 'Hapus profil', danger: true,
      run: () => { deleteProfile(e.id); if (selected === e.id) setSelected(null); refresh() },
    })
  }
  const askDeleteSlot = (id: string, s: SlotState) => setConfirm({
    title: `Hapus ${slotLabel(s.slot)}`,
    message: `${slotLabel(s.slot)} akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`,
    action: 'Hapus', danger: true,
    run: () => { deleteSave(id, s.slot); refresh() },
  })

  let body: ReactNode
  if (entries.length === 0) {
    body = <EmptyState title="Belum ada profil" message="Mulai Permainan Baru dari menu utama untuk membuat karakter." />
  } else if (!entry) {
    body = (
      <ul className="divide-y divide-line">
        {entries.map((e) => {
          const n = validSaves(e).length
          return (
            <Row key={e.id} title={e.profile ? profileName(e.profile) : 'Profil tidak dapat dibaca'} tone={e.profile ? undefined : 'danger'}
              detail={!e.profile ? 'Data profil rusak; simpanannya tidak dapat dimuat.'
                : e.profile.status === 'draft' ? 'Draf karakter · pembuatan belum selesai'
                : `${professionLabel(e.profile.character.profession)} · ${n} simpanan dapat dimuat${e.lastPlayed ? ` · terakhir ${fmt(e.lastPlayed)}` : ''}`}>
              {e.profile && <Button variant="primary" size="sm" onClick={() => pick(e)}>{e.profile.status === 'draft' ? 'Lanjutkan pembuatan' : 'Pilih'}</Button>}
              <Button variant="ghost" size="sm" onClick={() => askDeleteProfile(e)}>Hapus</Button>
            </Row>
          )
        })}
      </ul>
    )
  } else {
    const filled = entry.slots.filter((s) => s.status !== 'empty')
    const draft = entry.profile?.status === 'draft' ? entry.profile : null
    body = (
      <>
        {draft && <EmptyState title="Draf karakter" message="Pembuatan karakter ini belum selesai, sehingga belum ada simpanan." action={<Button variant="primary" size="sm" onClick={() => onEditDraft(draft)}>Lanjutkan pembuatan</Button>} />}
        {!draft && validSaves(entry).length === 0 && <EmptyState title="Belum ada simpanan yang dapat dimuat" message="Profil ini tidak memiliki simpanan yang valid. Lanjutkan tidak membuat progres baru." />}
        {filled.length > 0 && (
          <ul className="divide-y divide-line">
            {filled.map((s) => (
              <Row key={s.slot} title={slotLabel(s.slot)} detail={slotDetail(s)} tone={s.status === 'broken' ? 'danger' : undefined}>
                {s.status === 'ok' && entry.profile?.status === 'confirmed' && <Button variant="primary" size="sm" onClick={() => onLoad(entry.profile!, s.save)}>Muat</Button>}
                <Button variant="ghost" size="sm" onClick={() => askDeleteSlot(entry.id, s)}>Hapus</Button>
              </Row>
            ))}
          </ul>
        )}
      </>
    )
  }

  return (
    <main className="chrome min-h-screen bg-charcoal px-6 py-12 text-bone sm:px-12">
      <div className="mx-auto w-full max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brass-light">Lanjutkan</p>
        <h1 className="mt-3 font-serif text-3xl text-bone">{entry ? (entry.profile ? profileName(entry.profile) : 'Profil tidak dapat dibaca') : 'Pilih profil'}</h1>
        <p className="mt-2 text-sm text-bone-muted">{entry ? 'Pilih simpanan yang akan dimuat.' : 'Setiap profil adalah satu karakter beserta simpanannya.'}</p>
        <div className="paper-texture mt-6 rounded-sm bg-paper px-5 py-2 text-ink shadow-lift">{body}</div>
        <div className="mt-6 flex flex-wrap gap-3">
          {entry && <Button variant="chrome" size="sm" onClick={() => { setSelected(null); refresh() }}>← Pilih profil lain</Button>}
          <Button variant="chrome" size="sm" onClick={onBack}>← Menu utama</Button>
        </div>
      </div>
      <ConfirmModal confirm={confirm} onClose={() => setConfirm(null)} />
    </main>
  )
}

/**
 * In-game "Simpan & Muat" (/saves). Tahap 1 scope: saving to a manual slot only; loading lives in Main Menu › Lanjutkan.
 * Autosave is shown read-only.
 */
export function SaveScreen({ profile, chapter, casework }: { profile: CharacterProfile; chapter: number; casework: Casework }) {
  const toast = useToast()
  const read = () => SLOTS.map((s) => readSlot(profile.id, s))
  const [slots, setSlots] = useState(read)
  const [confirm, setConfirm] = useState<Confirm | null>(null)

  const save = (slot: SlotId) => {
    try {
      writeSave(profile.id, slot, { chapter, casework })
      toast({ title: 'Permainan tersimpan', message: `${slotLabel(slot)} · ${fmt(new Date().toISOString())}`, tone: 'success' })
    } catch (e) {
      toast({ title: 'Gagal menyimpan', message: `${errorText(e)} Simpanan sebelumnya tidak berubah.`, tone: 'danger' })
    }
    setSlots(read())
  }
  const ask = (s: SlotState) => {
    if (s.status === 'empty') return save(s.slot)
    setConfirm({
      title: `Timpa ${slotLabel(s.slot)}?`,
      message: s.status === 'ok' ? `Isi ${slotLabel(s.slot)} (${slotDetail(s)}) akan diganti dengan progres saat ini.` : `${slotLabel(s.slot)} berisi data rusak. Data itu akan diganti dengan progres saat ini.`,
      action: 'Timpa',
      run: () => save(s.slot),
    })
  }

  return (
    <>
      <PageHeader title="Simpan & Muat" subtitle={`Profil ${profileName(profile)}`} breadcrumb={[{ label: 'Ruang Kerja', to: '/office' }, { label: 'Simpan & Muat' }]} />
      <div role="note" className="mb-6 flex gap-3 rounded border border-line bg-paper px-4 py-3 text-sm text-ink">
        <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-brass-dark" />
        <p>Layar ini menyimpan progres saat ini ke salah satu dari lima slot manual. Untuk <strong>memuat</strong> simpanan, kembali ke Menu Utama lalu pilih <strong>Lanjutkan</strong>. Autosave diisi otomatis saat Permainan Baru dimulai dan setiap kali kembali ke Menu Utama.</p>
      </div>
      <Card title="Slot simpanan">
        <ul className="divide-y divide-line">
          {slots.map((s) => (
            <Row key={s.slot} title={slotLabel(s.slot)} detail={s.slot === 'auto' ? `${slotDetail(s)} · diisi otomatis` : slotDetail(s)} tone={s.status === 'broken' ? 'danger' : undefined}>
              {s.slot !== 'auto' && <Button variant={s.status === 'empty' ? 'primary' : 'secondary'} size="sm" icon="save" onClick={() => ask(s)}>Simpan di sini</Button>}
            </Row>
          ))}
        </ul>
      </Card>
      <ConfirmModal confirm={confirm} onClose={() => setConfirm(null)} />
    </>
  )
}
