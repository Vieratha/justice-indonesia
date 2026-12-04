// Rubber-stamp mark for documents (on paper surfaces only).
const TONES = { danger: 'text-burgundy border-burgundy', info: 'text-info border-info', success: 'text-success border-success', brass: 'text-brass-dark border-brass-dark' }

export function Stamp({ children, tone = 'danger', className = '' }: { children: string; tone?: keyof typeof TONES; className?: string }) {
  return (
    <span className={`inline-block -rotate-6 rounded-sm border-[3px] border-double px-3 py-1 font-serif text-sm font-bold uppercase tracking-[0.2em] opacity-90 ${TONES[tone]} ${className}`}>
      {children}
    </span>
  )
}
