import type { ReactNode } from 'react'

// Original fictional emblem: a monogram in a double ring. Deliberately not based on any real government seal.
function Emblem() {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 shrink-0 text-brass-dark" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="32" cy="32" r="25" fill="none" stroke="currentColor" strokeWidth="1" />
      <text x="32" y="38" textAnchor="middle" fontFamily="Georgia, serif" fontSize="17" fontWeight="bold" fill="currentColor">KNA</text>
      <path d="M18 46h28" stroke="currentColor" strokeWidth="1" />
    </svg>
  )
}

export type DocumentSheetProps = {
  /** e.g. "NOTA DINAS", "BERITA ACARA PEMERIKSAAN" */
  docType: string
  number: string
  date: string
  subject?: string
  caseRef?: string
  /** Extra header rows, e.g. Kepada / Dari */
  fields?: { label: string; value: ReactNode }[]
  signer?: { name: string; title: string }
  stamp?: ReactNode
  children: ReactNode
  className?: string
}

export function DocumentSheet({ docType, number, date, subject, caseRef, fields = [], signer, stamp, children, className = '' }: DocumentSheetProps) {
  const rows = [...fields, ...(subject ? [{ label: 'Perihal', value: subject }] : []), ...(caseRef ? [{ label: 'Perkara', value: caseRef }] : [])]
  return (
    <article className={`institutional paper-texture relative mx-auto max-w-3xl bg-paper px-6 py-8 text-ink shadow-paper sm:px-12 sm:py-10 ${className}`}>
      <header className="flex items-center gap-4 border-b-4 border-double border-ink pb-3">
        <Emblem />
        <div className="flex-1 text-center">
          <p className="font-serif text-xs tracking-[0.3em] text-ink-soft">PEMERINTAHAN FIKTIF KOTA ADIKARA</p>
          <p className="font-serif text-xl font-bold tracking-widest sm:text-2xl">KEJAKSAAN NEGERI ADIKARA</p>
          <p className="text-xs text-ink-soft">Jl. Cendana Raya No. 17, Kota Adikara · Telp. (0000) 412-017</p>
        </div>
      </header>

      <div className="mt-6 text-center">
        <h1 className="font-serif text-lg font-bold tracking-wide underline underline-offset-4">{docType}</h1>
        <p className="mt-1 text-sm">Nomor: {number}</p>
      </div>

      {rows.length > 0 && (
        <dl className="mt-6 grid grid-cols-[7rem_1fr] gap-x-2 gap-y-1 text-sm">
          {rows.map((r) => (
            <div key={r.label} className="contents">
              <dt className="text-ink-soft">{r.label}</dt>
              <dd>: {r.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-6 space-y-3 font-serif leading-relaxed">{children}</div>

      <footer className="mt-10 flex flex-wrap items-end justify-between gap-6">
        <div className="relative">{stamp}</div>
        {signer && (
          <div className="ml-auto text-center text-sm">
            <p>Kota Adikara, {date}</p>
            <p className="font-semibold">{signer.title}</p>
            <div className="h-14" aria-hidden="true" />
            <p className="font-semibold underline underline-offset-2">{signer.name}</p>
          </div>
        )}
      </footer>

      <p className="mt-8 border-t border-ink/20 pt-2 text-center text-[11px] text-ink-soft">
        Dokumen fiktif dalam permainan JUSTICE: INDONESIA. Bukan dokumen resmi instansi mana pun.
      </p>
    </article>
  )
}
