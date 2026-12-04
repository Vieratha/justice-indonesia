// Loading placeholder. Announced once to screen readers via the label.
export function Skeleton({ lines = 3, label = 'Memuat…' }: { lines?: number; label?: string }) {
  return (
    <div role="status" aria-label={label} className="space-y-2">
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className="h-4 animate-pulse rounded bg-beige-dark motion-reduce:animate-none" style={{ width: `${100 - i * 12}%` }} />
      ))}
    </div>
  )
}
