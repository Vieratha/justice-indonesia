import type { ReactNode } from 'react'

// Flat paper panel for interface information. Only in-world documents (DocumentSheet, Table) carry a shadow.
export function Card({ title, actions, children, className = '' }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded border border-line bg-paper p-5 ${className}`}>
      {(title || actions) && (
        <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {title && <h2 className="font-serif text-lg text-ink">{title}</h2>}
          {actions}
        </header>
      )}
      {children}
    </section>
  )
}
