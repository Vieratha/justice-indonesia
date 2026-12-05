// Asset coverage manifest: which creator options have illustrated art, per base character.
// Run after the pipeline: node scripts/avatar-pipeline/coverage.ts  → writes src/ui/avatar/art/COVERAGE.md
import { readdirSync, writeFileSync } from 'node:fs'
import { GENDERS } from '../../src/state/character.ts'
import { assetTable, coverage } from '../../src/ui/avatar/layers.ts'

const root = 'src/ui/avatar/art'
const paths = readdirSync(root, { recursive: true, withFileTypes: true }).filter((e) => e.isFile())
  .map((e) => `./art/${(e.parentPath.slice(root.length + 1) + '/' + e.name).replace(/\\/g, '/').replace(/^\//, '')}`)
const assets = assetTable(Object.fromEntries(paths.map((p) => [p, p])))

let md = '# Cakupan aset avatar ilustrasi\n\nDibuat oleh `scripts/avatar-pipeline/coverage.ts` dari isi folder ini; jangan disunting manual.\n' +
  'Opsi tanpa aset tetap bisa dipilih: avatar memakai ilustrasi yang paling mirip dari base yang sama (rambut menurut panjang, ikatan, poni dan tekstur; pakaian menurut bawahan, atasan dan kategori), dan Character Creator menyebut ilustrasi pengganti yang ditampilkan.\n'
for (const g of GENDERS) {
  const cov = coverage(assets, g.id), all = cov.flatMap((d) => d.values), n = all.filter((v) => v.covered).length
  md += `\n## Base ${g.label.toLowerCase()} (\`art/${g.id}/\`): ${n} dari ${all.length} opsi\n\n| Opsi | Tersedia | Belum tersedia |\n|---|---|---|\n`
  for (const d of cov) {
    const yes = d.values.filter((v) => v.covered).map((v) => v.label), no = d.values.filter((v) => !v.covered).map((v) => v.label)
    md += `| ${d.label}${d.note ? ` (${d.note})` : ''} | ${yes.join(', ') || '—'} | ${no.join(', ') || '—'} |\n`
  }
}
writeFileSync(`${root}/COVERAGE.md`, md)
console.log(md)
