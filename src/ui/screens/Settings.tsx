import { Card } from '../components/Card'
import { PrototypeTag } from '../components/PrototypeTag'
import { PageHeader } from '../layout/PageHeader'
import { THEMES, type ThemeId } from '../theme'

// In-game settings. Only the theme works so far (stored in the character profile); the rest of the screen is built in Batch 2 Phase 5.
export function Settings({ theme, onThemeChange: setTheme }: { theme: ThemeId; onThemeChange: (t: ThemeId) => void }) {
  return (
    <>
      <PageHeader title="Pengaturan" breadcrumb={[{ label: 'Ruang Kerja', to: '/office' }, { label: 'Pengaturan' }]} />
      <div className="space-y-6">
        <Card title="Tema tampilan">
          <fieldset>
            <legend className="mb-3 text-sm text-ink-soft">Pilih tema dasar untuk ruang kerja. Tema dapat diganti kapan saja dan tidak pernah dikunci.</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {THEMES.map((t) => (
                <label key={t.id} className={`flex cursor-pointer items-center gap-3 rounded border p-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brass-dark ${theme === t.id ? 'border-brass-dark bg-beige' : 'border-line hover:bg-beige/50'}`}>
                  <input type="radio" name="theme" value={t.id} checked={theme === t.id} onChange={() => setTheme(t.id)} className="sr-only" />
                  <span aria-hidden="true" className="flex overflow-hidden rounded-sm border border-ink/15">
                    {t.swatches.map((c) => <span key={c} className="h-8 w-5" style={{ background: c }} />)}
                  </span>
                  <span className="flex-1">
                    <span className="block font-medium text-ink">{t.label}</span>
                    {t.id === 'biru-arsip' && <span className="block text-xs text-ink-soft">Bawaan</span>}
                  </span>
                  <span aria-hidden="true" className={`grid h-4 w-4 place-items-center rounded-full border-2 ${theme === t.id ? 'border-brass-dark' : 'border-ink-soft/60'}`}>
                    {theme === t.id && <span className="h-2 w-2 rounded-full bg-brass-dark" />}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </Card>
        <Card title="Pengaturan lain" actions={<PrototypeTag />}>
          <p className="text-sm text-ink-soft">Audio, teks, dan bantuan investigasi dibangun pada Fase 5 Batch 2.</p>
        </Card>
      </div>
    </>
  )
}
