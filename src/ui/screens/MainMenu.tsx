import { useState } from 'react'
import { professionLabel } from '../../state/character'
import { listProfiles, profileName, validSaves } from '../../state/save'
import { Button } from '../components/Button'
import { Modal } from '../components/Modal'
import { PrototypeTag } from '../components/PrototypeTag'
import { Stamp } from '../components/Stamp'

// Decorative desk: layered fictional case folders and a document. Pure CSS, hidden from screen readers.
function CaseDesk() {
  return (
    <div aria-hidden="true" className="relative h-[30rem] w-[26rem] max-w-full shrink-0 select-none xl:scale-[1.18] 2xl:scale-[1.3]">
      {/* Back folder */}
      <div className="absolute top-2 left-10 h-[24rem] w-[19rem] rotate-[7deg] rounded-sm bg-[#b9a47e] shadow-lift">
        <div className="absolute -top-5 right-8 rounded-t-sm bg-[#b9a47e] px-4 py-1 font-sans text-[11px] font-semibold tracking-widest text-ink">PRK-016</div>
      </div>
      {/* Middle folder */}
      <div className="absolute top-8 left-2 h-[24rem] w-[19rem] -rotate-[4deg] rounded-sm bg-[#cdb993] shadow-lift">
        <div className="absolute -top-5 left-6 rounded-t-sm bg-[#cdb993] px-4 py-1 font-sans text-[11px] font-semibold tracking-widest text-ink">PRK-015</div>
        <div className="absolute right-0 bottom-6 left-0 border-t border-dashed border-ink/25" />
      </div>
      {/* Top document */}
      <div className="paper-texture absolute top-14 left-14 h-[24rem] w-[19rem] rotate-[1.5deg] bg-paper px-6 py-5 font-serif text-ink shadow-lift">
        <div className="absolute -top-3 left-10 h-9 w-3 rounded-full border-2 border-[#8d8a80]" />
        <p className="whitespace-nowrap text-center text-[8px] tracking-[0.25em] text-ink-soft">PEMERINTAHAN FIKTIF KOTA ADIKARA</p>
        <p className="whitespace-nowrap text-center text-[13px] font-bold tracking-wider">KEJAKSAAN NEGERI ADIKARA</p>
        <div className="mt-1.5 border-b-[3px] border-double border-ink" />
        <p className="mt-4 text-center text-xs font-bold underline underline-offset-2">BERITA ACARA PENELITIAN BERKAS</p>
        <p className="mt-0.5 text-center text-[10px]">Nomor: PRK-014/ADK/XII/2026</p>
        <dl className="mt-4 grid grid-cols-[4.5rem_1fr] gap-y-1 text-[10px]">
          <dt className="text-ink-soft">Perkara</dt><dd>: Investasi Kebun Kopi Lereng Sindara</dd>
          <dt className="text-ink-soft">Pasal</dt><dd>: Penipuan (dalam penelitian)</dd>
          <dt className="text-ink-soft">Penyidik</dt><dd>: Polres Adikara</dd>
        </dl>
        <div className="mt-4 space-y-2">
          {[100, 94, 97, 70, 0, 98, 91, 60].map((w, i) => w ? <div key={i} className="h-1.5 rounded-full bg-ink/15" style={{ width: `${w}%` }} /> : <div key={i} className="h-1" />)}
        </div>
        <div className="absolute bottom-14 left-6">
          <Stamp tone="danger" className="-rotate-[14deg] text-base">Rahasia</Stamp>
        </div>
        <p className="absolute bottom-5 left-6 text-[9px] text-ink-soft">Hal. 1 dari 14</p>
      </div>
      {/* Evidence photo */}
      <div className="absolute -right-2 bottom-2 w-36 rotate-[9deg] bg-paper p-2 pb-6 shadow-lift">
        <div className="h-24 bg-[radial-gradient(circle_at_35%_40%,#6d6a55,#2f3029)]" />
        <p className="absolute bottom-1.5 left-2 font-sans text-[10px] font-semibold tracking-wider text-ink">BB-03 · Kebun Sindara</p>
      </div>
    </div>
  )
}

// Tahap 1 (D3): Permainan Baru always creates a new profile (no overwrite) and opens the Character Creator; Lanjutkan only loads.
export function MainMenu({ onNewGame, onContinue }: { onNewGame: (name: string) => void; onContinue: () => void }) {
  const [name, setName] = useState('')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const profiles = listProfiles()
  // Most recent valid save across profiles (listProfiles is sorted by last played).
  const latest = profiles.flatMap((e) => (e.profile ? validSaves(e).map((s) => ({ profile: e.profile!, save: s })) : [])).sort((a, b) => b.save.savedAt.localeCompare(a.save.savedAt))[0]

  return (
    <main className="chrome grid min-h-screen bg-charcoal text-bone lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <section className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
        <div className="mx-auto w-full max-w-md lg:mx-0">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brass-light">Kejaksaan Negeri Adikara</p>
          <h1 className="mt-4 font-serif text-5xl leading-[1.05] tracking-wide text-bone sm:text-6xl">
            JUSTICE:<br />INDONESIA
          </h1>
          <div className="mt-5 h-px w-24 bg-brass" />
          <p className="mt-5 font-serif text-lg italic text-bone-muted">Di balik setiap perkara, ada fakta yang harus dibuktikan.</p>

          <form
            className="mt-10 space-y-3"
            onSubmit={(e) => {
              e.preventDefault()
              if (!name.trim()) return
              onNewGame(name.trim())
            }}
          >
            <label htmlFor="player-name" className="block text-xs font-semibold uppercase tracking-widest text-bone-muted">Nama Karakter</label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="player-name"
                className="min-w-0 flex-1 rounded-sm border border-bone-muted/40 bg-paper px-4 py-2.5 text-ink placeholder:text-ink-soft"
                placeholder="Contoh: Raka Pradipta"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="off"
              />
              <Button variant="primary" type="submit" className="py-2.5">Permainan Baru</Button>
            </div>
          </form>

          {profiles.length > 0 && (
            <button
              type="button"
              onClick={onContinue}
              className="group mt-4 flex w-full items-center justify-between gap-4 rounded-sm border border-bone-muted/30 bg-olive px-4 py-3 text-left transition-colors hover:bg-olive-light"
            >
              <span>
                <span className="block font-serif text-lg text-bone">Lanjutkan</span>
                <span className="block text-sm text-bone-muted">
                  {latest
                    ? `${professionLabel(latest.profile.character.profession)} ${profileName(latest.profile)} · Chapter ${latest.save.chapter} · ${new Date(latest.save.savedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`
                    : 'Belum ada simpanan yang dapat dimuat'}
                </span>
              </span>
              <span aria-hidden="true" className="text-brass-light transition-transform group-hover:translate-x-1">→</span>
            </button>
          )}

          <div className="mt-8 flex items-center gap-4 border-t border-bone-muted/20 pt-5">
            <Button variant="chrome" size="sm" icon="settings" onClick={() => setSettingsOpen(true)}>Pengaturan</Button>
          </div>
          <p className="mt-10 text-xs text-bone-muted">Seluruh tokoh, instansi, tempat, dan perkara dalam permainan ini adalah fiktif.</p>
        </div>
      </section>

      <section className="hidden items-center justify-center overflow-hidden bg-olive bg-[radial-gradient(ellipse_at_30%_20%,rgb(237_230_216_/_0.10),transparent_60%)] p-10 md:flex">
        <CaseDesk />
      </section>

      <Modal open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Pengaturan" footer={<Button onClick={() => setSettingsOpen(false)}>Tutup</Button>}>
        <div className="space-y-3 text-sm text-ink">
          <PrototypeTag />
          <p>Pengaturan permainan (ukuran teks, kecepatan teks, tingkat bantuan investigasi, dan pengelolaan data simpanan) dibangun pada Fase 5 Batch 2.</p>
          <p className="text-ink-soft">Belum ada pengaturan yang dapat diubah saat ini.</p>
        </div>
      </Modal>
    </main>
  )
}
