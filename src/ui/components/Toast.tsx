import { useCallback, useState, type ReactNode } from 'react'
import { Icon } from './Icon'
import { ToastContext, type ToastInput, type ToastTone } from './toastContext'

const TONES: Record<ToastTone, string> = {
  info: 'border-l-bone-muted',
  success: 'border-l-[#7f9a73]',
  warning: 'border-l-brass',
  danger: 'border-l-burgundy',
}

type Item = ToastInput & { id: number }
let nextId = 1

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([])
  const dismiss = (id: number) => setItems((xs) => xs.filter((x) => x.id !== id))

  const push = useCallback((t: ToastInput) => {
    const id = nextId++
    setItems((xs) => [...xs.slice(-3), { ...t, id }])
    setTimeout(() => dismiss(id), 5000)
  }, [])

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div aria-live="polite" className="ingame pointer-events-none fixed right-4 bottom-4 z-50 flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2">
        {items.map((t) => (
          <div key={t.id} className={`pointer-events-auto flex items-start gap-3 chrome rounded-sm border border-white/10 border-l-4 bg-charcoal p-3 shadow-lift ${TONES[t.tone ?? 'info']}`}>
            <div className="flex-1">
              <p className="text-sm font-semibold text-bone">{t.title}</p>
              {t.message && <p className="mt-0.5 text-sm text-bone-muted">{t.message}</p>}
            </div>
            <button type="button" onClick={() => dismiss(t.id)} aria-label="Tutup notifikasi" className="text-bone-muted hover:text-bone">
              <Icon name="close" className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
