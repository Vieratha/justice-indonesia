import { useRef, type KeyboardEvent } from 'react'

type Tab = { id: string; label: string }

// Accessible tablist: roving tabindex, ←/→/Home/End move and activate. The caller renders the panel
// with id `${idPrefix}-panel` and aria-labelledby `${idPrefix}-${active}`.
export function Tabs({ tabs, active, onChange, label, idPrefix }: { tabs: readonly Tab[]; active: string; onChange: (id: string) => void; label: string; idPrefix: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const last = tabs.length - 1
    const next = e.key === 'ArrowRight' ? (i === last ? 0 : i + 1)
      : e.key === 'ArrowLeft' ? (i === 0 ? last : i - 1)
      : e.key === 'Home' ? 0 : e.key === 'End' ? last : null
    if (next === null) return
    e.preventDefault()
    refs.current[next]?.focus()
    onChange(tabs[next].id)
  }

  return (
    <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto overflow-y-hidden border-b border-line [scrollbar-color:var(--color-line)_transparent] [scrollbar-width:thin]">
      {tabs.map((t, i) => {
        const selected = t.id === active
        return (
          <button
            key={t.id}
            ref={(el) => { refs.current[i] = el }}
            id={`${idPrefix}-${t.id}`}
            role="tab"
            type="button"
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(t.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm transition-colors ${selected ? 'border-brass-dark font-semibold text-ink' : 'border-transparent text-ink-soft hover:border-line hover:text-ink'}`}
          >
            {t.label}
          </button>
        )
      })}
    </div>
  )
}
