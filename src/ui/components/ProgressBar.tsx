// Determinate bar with an optional threshold marker, given as a percent (e.g. the 80% chapter rule).
export function ProgressBar({ value, max = 100, label, threshold }: { value: number; max?: number; label: string; threshold?: number }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs text-ink-soft">
        <span>{label}</span>
        <span>{Math.round(pct)}%</span>
      </div>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className="relative h-2.5 rounded-full bg-beige-dark">
        <div className="h-full rounded-full bg-taupe" style={{ width: `${pct}%` }} />
        {threshold !== undefined && (
          <div className="absolute -top-1 h-4.5 w-0.5 bg-ink" style={{ left: `${threshold}%` }} title={`Ambang ${threshold}%`} />
        )}
      </div>
    </div>
  )
}
