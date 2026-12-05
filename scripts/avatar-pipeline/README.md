# Avatar layer pipeline

Turns AI-generated images of one character into the layer files described in `src/ui/avatar/art/README.md`.
No dependencies: Node's zlib for PNG, nothing else.

```
node scripts/avatar-pipeline/pipeline.mjs scripts/avatar-pipeline/female-v2.json src/ui/avatar/art [--debug]
```

`female-v2.json` is the current female base (ComfyUI regeneration, 2026-12-04); `female.json` and `sources/female/`
are the earlier Canva set, kept for reference.

## Making sources with ComfyUI (`comfy.mjs`)

Local ComfyUI (outside the repo, see `docs/comfyui-rencana-instalasi.md`) must be running on 127.0.0.1:8188.

    node scripts/avatar-pipeline/comfy.mjs job.json

A job is img2img or masked inpainting of a source on the shared 944 × 1680 canvas (fields at the top of
`comfy.mjs`). With `mask` and/or `crop` the result is pasted back into the source through the mask, so every
pixel outside the edit is the base pixel and the layers line up. Large shape changes (a skirt instead of trousers)
work better from a rough guide painted into the source first, with one seamless mask and denoise about 0.7.

## Method

1. **One canvas.** Every source image is an edit of one generated base (same pose, same framing). Canva's
   reference-image edits keep the body within ~1 px outside the edited region, so layers cut from different edits
   still line up.
2. **Base without loose hair.** The cut uses the "cepol" edit as the base: forehead, ears, neck and shoulders are
   visible, so body, clothing and head come from it, and every other hair style only adds hair.
3. **Masks.** Background: flood fill of the white background, with soft edge alpha estimated against the nearby
   object colour (and the white blend removed from edge colours). Hair: an AI colour-key edit (hair painted
   #00FF00), or, without one, the difference from the base connected to the base's hair. Skin: colour tests inside
   the head zone and the skin zones of the manifest. Earrings: gold seeds grown into connected metal pixels, then
   painted out of the other layers.
4. **Layers.** Head (face features painted out), body (neck, hands, ankles), clothing (the rest), face features from
   boxes in the manifest, hair front (over the base figure) and back (the whole style, drawn behind the body).
   Lower layers reach a few pixels under the ones above, so resampling never opens a seam.
5. **Colouring.** Skin and hair become `.tint` files: a per-channel ratio to the art's own reference colour, so the
   Creator's colour ramp applies at render time (see `src/ui/avatar/art/README.md`). Hair is luminance only.
6. **Frame.** The base figure's hair top and shoe bottom map to the frame's `hairTopY` and `feetY`; legs centre on
   `centerX`. Output is 5 px per frame unit.

## Manifest (`female.json`)

`sourceDir` holds the source PNGs (exported 1:1 from Canva, 944 × 1680). Boxes are `[x0, y0, x1, y1]` in source
pixels: feature boxes, earring boxes, head zone, skin zones, and blouse zones (where skin must be clearly redder
than the pinkish blouse). `keys` and `hair` name the variant keys the files are written under.

`variants` (optional) are masked edits of the base, one image each:
- `features`: feature name → key (e.g. `{"eyes": "eyes/bulat/senang"}`), cut from the variant image with the base
  boxes (or `boxes` / `irises` per feature);
- `accessory` + `box`: what the edit changed inside the box, drawn as is (glasses);
- `clothing` + `skinBox`: the outfit layer; bare skin inside `skinBox` (legs) joins the shared body layer.

## Known limits

- Sources are 944 × 1680 (the canvas of the first Canva base, kept so boxes and anchors stay valid).
- A hair style with `"mask": "diff"` is the difference from the base inside `region` (default `[301, 0, 650, 430]`),
  connected to the base hair, softened by one pixel. Below the neck only warm (brown) pixels count as hair, so dark
  hair lying over the dark blazer cannot be cut cleanly: long styles are generated with the hair behind the shoulders.
- Masks made of several boxes must overlap, or the soft edges leave a seam where two boxes meet.
- Painting out an earring leaves a smooth patch where it hung over hair.
- Expressions, other face, eye, brow, nose and lip shapes, body types and outfits need their own edits.

## Output per base character

`cfg.character` (`perempuan` or `laki-laki`) is the output folder under `src/ui/avatar/art/`, so the two bases never
share art. Eyes with `irises` (`[cx, cy, rx, ry]` ellipses in source pixels) also get `<key>.iris.png`, multiplied by
the eye colour at render time. After a run, refresh the coverage manifest:

    node scripts/avatar-pipeline/coverage.ts
