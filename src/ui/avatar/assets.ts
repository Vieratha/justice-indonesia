// The illustrated art in ./art (see ./art/README.md), as an asset table for layers.ts: "<base>/<variant key>" → files.
import type { Appearance, Outfit } from '../../state/character'
import { assetTable, resolveAvatar, type AvatarBase, type Expression } from './layers'

const files = import.meta.glob('./art/**/*.{png,webp,svg}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
export const AVATAR_ASSETS = assetTable(files)

/** Pieces a configuration is drawn with (also for status messages: layers.ts missingLayers). */
export const avatarPieces = (base: AvatarBase | null, a: Appearance, outfit: Outfit, expression: Expression) => resolveAvatar(AVATAR_ASSETS, base, a, outfit, expression)
