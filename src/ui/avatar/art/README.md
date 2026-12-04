# Avatar art

This folder is for original avatar artwork: a modern anime / visual-novel style, drawn for this game. No copyrighted
character art and no art traced from other games. Until a file exists, the avatar draws its SVG placeholder for that layer.

## Contract

- Every file is drawn on the same 200 × 360 frame, with the same anchor, as a transparent PNG, WebP or SVG.
  The portrait view is the crop `52 16 96 104` of that frame, so portrait and full body always show the same character.
- The file path is the layer's variant key. For example:
  - `hair-front/panjang-lurus/hitam.png`
  - `mouth/penuh/senang.png`
  - `clothing/kantor-blazer/seimbang/sedang.png`
- Lookup falls back from the most specific key to shorter ones. `mouth/penuh.png` is used for every expression, and
  `hair-front/panjang-lurus.png` for every hair colour, unless a more specific file exists.
- The layers, back to front: `hair-back`, `body`, `clothing`, `head`, `marks`, `eyes`, `brows`, `nose`, `mouth`,
  `facial-hair`, `hair-front`, `accessories`.
- The key segments per layer are defined in `variantKey()` in `../Avatar.tsx`. Option ids come from
  `src/state/character.ts`. For hair, these are the ids in `HAIR_STYLES`.

New files are picked up at build time; no code change is needed.
