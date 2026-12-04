// Visible marker for anything that is not real gameplay yet. The tooltip only adds detail; the text is always shown.
// `onDark` for use inside the charcoal/olive chrome.
export function PrototypeTag({ note, onDark = false, className = '' }: { note?: string; onDark?: boolean; className?: string }) {
  return (
    <span
      title={note ?? 'Fitur ini masih prototipe dan belum terhubung ke sistem permainan.'}
      className={`inline-flex items-center rounded-sm border border-dashed px-1.5 py-px font-sans text-[10px] font-semibold uppercase tracking-widest ${onDark ? 'border-brass-light/70 text-brass-light' : 'border-burgundy/60 bg-burgundy/5 text-burgundy'} ${className}`}
    >
      Prototipe
    </span>
  )
}
