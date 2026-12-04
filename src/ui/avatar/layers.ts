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

/** Original art per variant key. Empty: every layer uses its placeholder drawing. */
export const AVATAR_ASSETS: Record<string, string> = {}
