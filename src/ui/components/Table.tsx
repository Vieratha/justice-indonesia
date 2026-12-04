import type { ReactNode } from 'react'
import { EmptyState } from './EmptyState'

export type Column<T> = { key: string; header: string; render: (row: T) => ReactNode; className?: string }

export function Table<T>({ columns, rows, rowKey, caption, empty }: {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string
  caption: string
  empty?: { title: string; message: string }
}) {
  if (rows.length === 0) {
    return <EmptyState icon="archive" title={empty?.title ?? 'Belum ada data'} message={empty?.message ?? 'Data akan muncul di sini setelah tersedia.'} />
  }
  return (
    <div className="overflow-x-auto rounded-sm border border-line bg-paper shadow-paper">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-line bg-beige-dark/60 text-xs text-ink-soft">
          <tr>
            {columns.map((c) => <th key={c.key} scope="col" className={`px-4 py-3 font-semibold ${c.className ?? ''}`}>{c.header}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-line/70">
          {rows.map((r) => (
            <tr key={rowKey(r)} className="hover:bg-beige/50">
              {columns.map((c) => <td key={c.key} className={`px-4 py-3 align-top ${c.className ?? ''}`}>{c.render(r)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
