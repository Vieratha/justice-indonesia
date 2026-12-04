import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Icon } from './Icon'

// Native <dialog>: Esc to close, focus kept inside and returned to the opener by the browser.
export function Modal({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose() }}
      className="m-auto w-[min(36rem,calc(100vw-2rem))] [--focus:var(--color-brass-dark)] paper-texture rounded-sm border border-line bg-paper p-0 text-ink shadow-lift"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <h2 id={titleId} className="font-serif text-lg text-ink">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Tutup" className="rounded p-1 text-ink-soft hover:text-ink">
          <Icon name="close" />
        </button>
      </div>
      <div className="px-5 py-4">{children}</div>
      {footer && <div className="flex justify-end gap-2 border-t border-line bg-beige/40 px-5 py-3">{footer}</div>}
    </dialog>
  )
}
