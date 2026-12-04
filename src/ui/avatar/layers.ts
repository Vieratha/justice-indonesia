// Avatar layer contract (addendum 01 §12). Every layer shares one 200×360 frame and anchor, so any single part can be
// swapped without touching the rest, and no image exists per combination. Original art drops in through AVATAR_ASSETS.

export const EXPRESSIONS = [
  { id: 'netral', label: 'Netral' }, { id: 'senang', label: 'Senang' }, { id: 'sedih', label: 'Sedih' }, { id: 'marah', label: 'Marah' },
  { id: 'terkejut', label: 'Terkejut' }, { id: 'percaya-diri', label: 'Percaya diri' }, { id: 'gugup', label: 'Gugup' }, { id: 'serius', label: 'Serius' },
] as const
export type Expression = (typeof EXPRESSIONS)[number]['id']

/** Back to front. Expression is not a layer of its own: it selects the eyes, brows and mouth variants. */
export const LAYERS = ['hair-back', 'body', 'clothing', 'head', 'marks', 'eyes', 'brows', 'nose', 'mouth', 'facial-hair', 'hair-front', 'accessories'] as const
export type Layer = (typeof LAYERS)[number]

export const FRAME = { width: 200, height: 360 }
export const PORTRAIT_VIEWBOX = '52 16 96 104'

// Original art (see ./art/README.md): a file at art/<variant key>.png|webp|svg replaces that layer's placeholder.
// No files yet, so every layer uses its placeholder drawing.
const files = import.meta.glob('./art/**/*.{png,webp,svg}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
export const AVATAR_ASSETS: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.slice('./art/'.length).replace(/\.(png|webp|svg)$/, ''), url]),
)

/** Most specific art for a variant key: "mouth/penuh/senang", then "mouth/penuh", then "mouth". */
export function assetFor(key: string): string | undefined {
  for (let k = key; k; k = k.slice(0, Math.max(0, k.lastIndexOf('/')))) if (AVATAR_ASSETS[k]) return AVATAR_ASSETS[k]
}
