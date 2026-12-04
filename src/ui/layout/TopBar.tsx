import { useEffect, useRef, useState, type ReactNode } from 'react'
import { MOCK_NOTIFICATIONS } from '../../data/mock/notifications'
import { formatRupiah } from '../../data/mock/player'
import type { Resources } from '../../types/game'
import { Button } from '../components/Button'
import { Icon, type IconName } from '../components/Icon'
import { Link } from '../components/Link'
import { PrototypeTag } from '../components/PrototypeTag'
import { StatTile } from '../components/StatTile'

const RESOURCE_NOTE = 'Nilai sumber daya masih contoh. Sistem sumber daya dibangun pada Batch 9.'

function resourceList(r: Resources): { icon: IconName; label: string; value: string }[] {
  return [
    { icon: 'energy', label: 'Energi', value: `${r.energy}/${r.energyMax}` },
    { icon: 'budget', label: 'Anggaran', value: formatRupiah(r.budget) },
    { icon: 'time', label: 'Waktu', value: `Hari ${r.day}/${r.dayMax}` },
    { icon: 'reputation', label: 'Reputasi', value: String(r.reputation) },
    { icon: 'integrity', label: 'Integritas', value: String(r.integrity) },
  ]
}

// Mobile: resources live in a disclosure panel instead of crowding the bar.
function ResourcePopover({ items }: { items: ReturnType<typeof resourceList> }) {
  const [open, setOpen] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    const onClick = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick) }
  }, [open])

  return (
    <div ref={wrap} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="resource-panel"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 whitespace-nowrap rounded border border-bone-muted/40 px-2.5 py-1.5 text-sm text-bone"
      >
        <Icon name="energy" className="h-4 w-4 text-brass-light" />
        Sumber Daya
      </button>
      {open && (
        <div id="resource-panel" className="chrome absolute right-0 z-40 mt-2 w-64 rounded-sm border border-white/10 bg-charcoal p-4 shadow-lift">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-serif text-bone">Sumber Daya</p>
            <PrototypeTag note={RESOURCE_NOTE} onDark />
          </div>
          <div className="space-y-3">
            {items.map((it) => <StatTile key={it.label} {...it} />)}
          </div>
        </div>
      )}
    </div>
  )
}

/** `title` is profession + name ("Jaksa Raka Pradipta"); `portrait` is the character's avatar portrait. */
export function TopBar({ title, portrait, rank, chapter, resources, onOpenMenu, onSave }: { title: string; portrait?: ReactNode; rank: string; chapter: number; resources: Resources; onOpenMenu: () => void; onSave: () => void }) {
  const items = resourceList(resources)
  const unread = MOCK_NOTIFICATIONS.filter((n) => !n.read).length

  return (
    <header className="chrome sticky top-0 z-30 flex h-16 items-center gap-3 bg-charcoal px-3 text-bone shadow-[0_1px_0_rgb(255_255_255_/_0.04)] sm:px-5">
      <button type="button" onClick={onOpenMenu} aria-label="Buka menu navigasi" className="rounded p-2 text-bone hover:bg-white/10 md:hidden">
        <Icon name="menu" />
      </button>

      {portrait && <span className="hidden h-10 w-10 shrink-0 overflow-hidden rounded-full border border-bone-muted/40 bg-olive sm:block">{portrait}</span>}
      <div className="min-w-0 leading-tight">
        <p className="truncate font-serif text-bone">{title}</p>
        <p className="truncate text-xs text-bone-muted">{rank}, Bab {chapter}</p>
      </div>

      <div className="ml-auto flex items-center gap-3 sm:gap-4">
        {/* Desktop: full tiles. Tablet: compact values. Mobile: popover. */}
        <div className="hidden items-center gap-5 xl:flex">
          {items.map((it) => <StatTile key={it.label} {...it} />)}
          <PrototypeTag note={RESOURCE_NOTE} onDark />
        </div>
        <div className="hidden items-center gap-3 md:flex xl:hidden" aria-label="Sumber daya">
          {items.map((it) => <StatTile key={it.label} {...it} compact />)}
          <PrototypeTag note={RESOURCE_NOTE} onDark />
        </div>
        <div className="md:hidden">
          <ResourcePopover items={items} />
        </div>

        <Link to="/notifications" className="relative rounded p-2 text-bone hover:bg-white/10" aria-label={`Notifikasi, ${unread} belum dibaca`}>
          <Icon name="bell" />
          {unread > 0 && <span aria-hidden="true" className="absolute top-0.5 right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-burgundy px-1 text-[10px] font-bold text-paper">{unread}</span>}
        </Link>

        <Button variant="primary" size="sm" icon="save" onClick={onSave} aria-label="Simpan permainan">
          <span className="hidden sm:inline">Simpan</span>
        </Button>
      </div>
    </header>
  )
}
