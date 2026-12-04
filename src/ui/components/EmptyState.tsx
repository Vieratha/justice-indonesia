import type { ReactNode } from 'react'
import { Icon, type IconName } from './Icon'

export function EmptyState({ icon = 'folder', title, message, action }: { icon?: IconName; title: string; message: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-md border border-dashed border-taupe/40 px-6 py-10 text-center">
      <Icon name={icon} className="h-8 w-8 text-brass-dark" />
      <p className="font-serif text-lg text-ink">{title}</p>
      <p className="max-w-md text-sm text-ink-soft">{message}</p>
      {action}
    </div>
  )
}
