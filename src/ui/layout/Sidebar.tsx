import { CASE_INDEX } from '../../data/mock/cases'
import { Icon, type IconName } from '../components/Icon'
import { Link } from '../components/Link'
import type { Route } from '../router'
import { NAV_SECTIONS } from './navItems'

// `rail` = icon-only (tablet). Labels stay available to screen readers and as tooltips.
function Item({ to, label, icon, active, rail, onNavigate, sub }: { to: string; label: string; icon: IconName; active: boolean; rail: boolean; onNavigate?: () => void; sub?: string }) {
  return (
    <Link
      to={to}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      title={rail ? label : undefined}
      className={`flex items-center gap-3 rounded px-3 py-2 text-sm transition-colors ${rail ? 'justify-center' : ''} ${active ? 'bg-sage text-ink shadow-[inset_3px_0_0_var(--color-charcoal)]' : 'text-ink hover:bg-sidebar-hover'}`}
    >
      <Icon name={icon} />
      {rail ? <span className="sr-only">{label}</span> : (
        <span className="min-w-0 leading-tight">
          <span className="block truncate">{label}</span>
          {sub && <span className="block truncate text-xs text-sidebar-text-soft">{sub}</span>}
        </span>
      )}
    </Link>
  )
}

/** `office` is the character's workplace (Kejaksaan for Jaksa, the firm for Advokat; addendum 01 §1). */
export function Sidebar({ route, office, rail = false, onNavigate }: { route: Route; office: string; rail?: boolean; onNavigate?: () => void }) {
  const heading = (t: string) => rail ? <hr className="my-2 border-ink/15" /> : <p className="mt-5 mb-1 px-3 font-serif text-[13px] italic text-sidebar-text-soft">{t}</p>

  return (
    <nav aria-label="Navigasi utama" className="flex h-full flex-col gap-0.5 overflow-y-auto p-3">
      <Link to="/office" onClick={onNavigate} className={`mb-2 block border-b border-ink/15 px-3 pt-2 pb-4 font-serif text-ink ${rail ? 'text-center text-sm' : 'text-lg'}`}>
        {rail ? <span aria-label="JUSTICE: INDONESIA">J:I</span> : <><span className="block whitespace-nowrap font-sans text-xs text-sidebar-text-soft">{office}</span>JUSTICE: INDONESIA</>}
      </Link>

      {NAV_SECTIONS.slice(0, 1).map((s) => (
        <div key={s.title}>
          {heading(s.title)}
          {s.items.map((it) => <Item key={it.path} to={it.path} label={it.label} icon={it.icon} active={route.name === it.match} rail={rail} onNavigate={onNavigate} />)}
        </div>
      ))}

      {heading('Perkara aktif')}
      {CASE_INDEX.map((c) => (
        <Item
          key={c.id}
          to={`/case/${c.id}/berkas`}
          label={c.title}
          sub={c.isMainCase ? 'Perkara utama' : 'Perkara sampingan'}
          icon="folder"
          active={route.name === 'case' && route.id === c.id}
          rail={rail}
          onNavigate={onNavigate}
        />
      ))}

      {NAV_SECTIONS.slice(1).map((s) => (
        <div key={s.title}>
          {heading(s.title)}
          {s.items.map((it) => <Item key={it.path} to={it.path} label={it.label} icon={it.icon} active={route.name === it.match} rail={rail} onNavigate={onNavigate} />)}
        </div>
      ))}

      <div className="mt-auto pt-4">
        <Item to="/" label="Menu Utama" icon="exit" active={false} rail={rail} onNavigate={onNavigate} />
      </div>
    </nav>
  )
}
