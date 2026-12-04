import type { ReactNode } from 'react'
import { Link } from '../components/Link'

export function PageHeader({ title, subtitle, breadcrumb = [], actions }: { title: string; subtitle?: ReactNode; breadcrumb?: { label: string; to?: string }[]; actions?: ReactNode }) {
  return (
    <div className="mb-6">
      {breadcrumb.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-2 text-xs text-ink-soft">
          <ol className="flex flex-wrap items-center gap-1.5">
            {breadcrumb.map((b, i) => (
              <li key={b.label} className="flex items-center gap-1.5">
                {i > 0 && <span aria-hidden="true">/</span>}
                {b.to ? <Link to={b.to} className="hover:text-ink hover:underline">{b.label}</Link> : <span aria-current="page">{b.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl text-ink sm:text-3xl">{title}</h1>
          {subtitle && <div className="mt-1 text-sm text-ink-soft">{subtitle}</div>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  )
}
