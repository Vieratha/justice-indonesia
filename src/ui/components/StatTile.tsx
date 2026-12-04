import { Icon, type IconName } from './Icon'

// `compact` hides the visible label (tablet top bar) but keeps it for screen readers and as a tooltip.
export function StatTile({ icon, label, value, compact = false }: { icon: IconName; label: string; value: string; compact?: boolean }) {
  return (
    <div className="flex items-center gap-2" title={compact ? `${label}: ${value}` : undefined}>
      <Icon name={icon} className="h-4 w-4 text-brass-light" />
      <div className="leading-tight">
        <span className={compact ? 'sr-only' : 'block text-[11px] text-bone-muted'}>{label}</span>
        <span className="text-sm font-semibold text-bone">{value}</span>
      </div>
    </div>
  )
}
