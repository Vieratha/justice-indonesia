# Avatar Creation: catalogue audit and production plan (2026-12-05)

Status: **audit only, nothing produced.** Waiting for the user's approval before any production.

> **Historical snapshot (note added 2026-12-05).** This audit records the catalogue as it was **before Step 0 and
> Step 1** of the production plan below. It is kept unchanged as a record; counts, statuses and the fallback
> description in it are no longer current (for example, stand-ins are now chosen by attributes, not alphabetically,
> and Sipit has a Senang variant). For the current catalogue see `src/ui/avatar/art/COVERAGE.md`, which is
> generated from the art folder by `scripts/avatar-pipeline/coverage.ts`.
Sources checked: `src/state/character.ts` (options), `src/ui/screens/CharacterCreator.tsx` (what the Creator offers),
`src/ui/avatar/layers.ts` (fallback rules), the art in `src/ui/avatar/art/perempuan/` (31 files), and a script that
resolves every option on the female base and lists what is actually drawn (wanted key → drawn key).

Legend for the matrix:

| Mark | Meaning |
|---|---|
| **Aset** | Own illustrated art exists and is drawn. |
| **Aset, belum layak** | Own art exists but the quality is not acceptable yet (see section 2). |
| **Warna** | No separate art needed: the colour is applied at render time to existing art. |
| **Pengganti** | No art: another option's art is drawn instead. The Creator says "aset belum tersedia" but does not say *which* art is shown. |
| **Pengganti jauh** | As above, and the substitute looks clearly different from the choice (for example Kepang shown as Bob). |
| **Tidak digambar** | No art and nothing is drawn (only for extras). |
| **Tidak berubah** | The option is stored, but the drawing does not change at all. |

## 1. Catalogue matrix, female base (`art/perempuan/`)

Male base (`art/laki-laki/`): **no art at all.** Every option shows the "ilustrasi belum tersedia" placeholder. It is
correctly never drawn with female art.

| # | Option (Creator) | Choices | Status on the female base | Drawn instead / note |
|---|---|---|---|---|
| 1 | Tinggi badan | Pendek, Sedang, Tinggi | Sedang **Aset**; Pendek/Tinggi **Aset, belum layak** | Only a uniform scale of 0.95 / 1.04 at the feet: barely visible, and no petite or long silhouette (section 3). |
| 2 | Tipe tubuh | Ramping, Sedang, Berisi | Ramping **Aset**; Sedang, Berisi **Tidak berubah** | Both use the Ramping body and outfit. |
| 3 | Proporsi | Bahu lebar, Seimbang, Pinggul lebar | Seimbang **Aset**; others **Tidak berubah** | Both use the Seimbang body and outfit. |
| 4 | Bentuk wajah | Oval, Bulat, Persegi | Oval **Aset, belum layak**; Bulat, Persegi **Pengganti** | Oval is drawn for all three. Oval: the nose highlight is a hard orange wedge. |
| 5 | Pipi | Normal, Sedikit berisi, Berisi, Tirus | Normal **Aset**; others **Tidak berubah** | All use Normal. |
| 6 | Bentuk mata | Bulat, Sipit, Tajam | Bulat, Sipit **Aset**; Tajam **Pengganti** | Tajam draws Bulat. Sipit has no expression variants: Sipit + Senang shows neutral Sipit eyes with a Senang mouth. |
| 7 | Warna mata | Hitam, Cokelat tua, Cokelat, Hazel | **Warna** | Works on Bulat and Sipit (iris layer). Not yet checked with glasses on Sipit (the glasses layer may carry eye pixels). |
| 8 | Alis | Tipis, Lurus, Tebal | Tipis **Aset**; Lurus, Tebal **Pengganti** | Both draw Tipis. |
| 9 | Hidung | Kecil, Sedang, Mancung | Kecil **Aset, belum layak**; Sedang, Mancung **Pengganti** | Both draw Kecil. Kecil: the highlight wedge is too strong (see #4). |
| 10 | Bibir | Tipis, Sedang, Penuh | Sedang **Aset**; Tipis, Penuh **Pengganti** | Both draw Sedang. |
| — | Ekspresi (preview) | Netral, Senang, Sedih, Marah, Terkejut, Percaya diri, Gugup, Serius | Netral, Senang **Aset** (Bulat/Tipis/Sedang only); 6 others **Pengganti** | The other six show the Netral face: the expression does not change at all. |
| 11 | Gaya rambut perempuan (11) | Pixie, Bob berponi, Sebahu, Sebahu bergelombang, Panjang lurus, Panjang berponi, Panjang bergelombang, Panjang keriting, Kuncir kuda, Cepol, Kepang | Cepol **Aset**; Bob, Sebahu, Panjang bergelombang **Aset, belum layak**; the other 7 **Pengganti jauh** | Every missing style draws **Bob berponi**, the first key in alphabetical order. So Kepang, Kuncir kuda, Pixie and the long styles all look like a bob: this is the main reason hair "doesn't match the choice". |
| 12 | Gaya rambut laki-laki (9) | Cepak, Pendek rapi, Undercut, Jabrik, Pendek bergelombang, Pendek keriting, Sedang belah tengah, Sedang keriting, Gondrong dicepol | All 9 **Pengganti jauh** on the female base | The Creator offers both catalogues to every character; all 9 draw Bob berponi. |
| 13 | Warna rambut | Hitam, Cokelat tua, Cokelat, Kemerahan, Abu-abu | **Warna** | Works on all four hair layers. Weak spots: Abu-abu looks flat on Bob, and Sebahu shows a grey highlight on the forehead. |
| 14 | Rambut wajah | Tidak ada, Kumis, Janggut tipis | Kumis, Janggut tipis **Tidak digambar** | Offered to every character. |
| 15 | Tambahan | Kacamata, Anting, Tahi lalat, Bintik, Bekas luka | Kacamata, Anting **Aset**; Tahi lalat, Bintik, Bekas luka **Tidak digambar** | |
| 16 | Pakaian, female catalogue (11) | Kantor: Blazer dan rok, Blazer dan celana, Blus dan cardigan · Sidang: Toga dan rok, Toga dan celana · Kasual: Blus dan jins, Kaos dan rok · Acara formal: Gaun formal, Batik dan rok, Setelan acara kenegaraan (locked) · Akhir pekan: Gaun santai, Hoodie | Blazer dan celana **Aset**; Blazer dan rok **Aset, belum layak**; the other 9 **Pengganti jauh** | All 9 draw **Blazer dan celana**: a gown, a hoodie or a toga is shown as an office suit. Blazer dan rok: the centre vent and thin legs are acceptable, but it needs the user's check. |
| — | Warna kulit | 6 tones | **Warna** | Gradation and detail kept on all six (checked 2026-12-05). |

**Count, female base:** 15 options have their own art (4 of them not yet acceptable). 14 colour options work. 13
options use a stand-in that looks clearly different (16 hairstyles, 9 outfits). 21 options show the wrong shape
or don't change: face, cheeks, eyes, brows, nose, lips, body, 6 expressions. 6 options draw nothing.

**Not acceptable as a final result:** every "Pengganti", "Pengganti jauh", "Tidak berubah" and "Tidak digambar" row
above. Being clickable doesn't make a row done.

## 2. Assets to fix or redo (existing female art)

| Asset | Problem | Action |
|---|---|---|
| `head/oval/normal` (+ `nose/kecil`) | Softer face approved in direction, but the nose highlight is a hard orange wedge. | Repaint the nose/cheek highlight (small masked edit), then re-cut head and nose. |
| `hair-*/panjang-gelombang` | Hair falls behind the shoulders (the concept has it over the shoulders); small gaps near the right ear. | Redo with a hair colour-key pass (section 4, method change) so hair over the blazer can be cut cleanly. |
| `hair-*/sedang` (Sebahu) | Grey highlight band across the forehead. | Redo the forehead part; colour-key pass. |
| `hair-*/bob` | Slightly dark outline; Abu-abu looks flat. | Re-cut with the colour-key pass. |
| `eyes/sipit/netral` | No expression set for Sipit (or for any shape except Bulat). | Covered by the expression set (section 4, step 3). |
| `accessories/kacamata` | Cut from a difference against the base: may carry a few eye pixels, which would draw over other eye shapes. | Verify on Sipit and Tajam; re-cut with an eye-free mask if needed. |
| `clothing/kantor-rok` | Acceptable so far; check the vent and the leg thickness with the user. | Keep unless the user rejects. |
| Height scale (renderer) | 0.95 / 1.04 uniform scale: barely visible, not a silhouette change. | See section 3. |
| Fallback rule (renderer, `layers.ts`) | A missing hairstyle draws Bob, a missing outfit draws Blazer dan celana: alphabetical, not nearest in look. The Creator status names only the layer, not what is shown. | Code fix (no data change): pick the stand-in by attributes (hair: length, texture, fringe, extra; outfit: category, then top/bottom style), and name it in the status, e.g. "Kepang belum tersedia, sementara ditampilkan Cepol". Only matters until the art exists, but it keeps the Creator honest meanwhile. |

## 3. Height: petite, standard, tall (evaluation)

**How it works now.** Every layer shares one 200 × 360 frame; face features, hair and earrings are cut against
fixed anchors on that frame. Height is a uniform scale of the whole drawing about the feet (0.95 / 1 / 1.04) in
full view; the portrait is never scaled. The keys for body and clothing are `body/<proportion>/<bodyType>` and
`clothing/<outfit>/<proportion>/<bodyType>`.

**Option A: separate bodies per height.** Add height to the body and clothing keys and paint three bodies.
- Every outfit has to be painted per height as well: on the female base, 11 outfits × 3 proportions × 3 body types × 3
  heights = 297 clothing layers instead of 99. That is about +200 generations plus review, and about +120 MB of PNGs
  per base in the repo.
- The head would sit at a different place per height. All hair, face and accessory layers are cut against one head
  position, so they would need a per-height offset (renderer change) or their own copies (×3).
- No data-format change is needed (height is already stored), but the cost is far out of proportion.
- **Not recommended.**

**Option B: leg-length silhouette in the renderer (recommended, optional).** Keep one set of art. The renderer
draws the figure in two parts split at the hip line:
- the upper body (head, torso, arms, hair, accessories) is moved, not stretched;
- the part below the hip is stretched only vertically.

Suggested values:
- Pendek: legs 0.90 and the whole figure 0.97, so a smaller adult with the same head and face (not childlike);
- Sedang: unchanged;
- Tinggi: legs 1.08.

Effort and risk:
- Renderer-only change in `Avatar.tsx` plus a hip anchor in `layers.ts`, about half a day including a self-check. No new assets, no data change, and the portrait is unaffected.
- What crosses the hip line gets slightly stretched (skirt length, long blazer hems, hair reaching the waist). At ±8–10 % this is usually not noticeable, but it must be checked on every outfit. If an outfit looks wrong, that outfit can opt out.
- Hands at hip level stay with the upper body, so arm length doesn't change: correct for a petite adult.

**Recommendation:** do Option B after the female catalogue is in place (outfits must exist to check the stretch), not
before. It is optional; if the user prefers, keep the current scale and just make Pendek/Tinggi a little stronger (0.93 / 1.06).

## 4. Production plan (female first, in this order)

The one method change that matters for quality:
- **Hair colour-key pass.** After a hairstyle is generated, run a second pass on the same image that repaints only the hair a flat key colour, with ControlNet lineart at full strength so the strands keep their shape.
- The key image gives an exact hair mask, even where dark hair lies over the dark blazer. That is what failed on 2026-12-05.
- The Canva set used this method (`mask-long.png`), and it works with the existing pipeline (`"mask": "<file>"`).
- It costs one extra generation per hairstyle.

| Step | What | Female assets | Generations (incl. retries) | Notes |
|---|---|---|---|---|
| 0 | Renderer: attribute-based stand-ins + named status (section 2) | code only | 0 | So the Creator stops showing a bob for a braid while art is missing. |
| 1 | Fix the approved-direction pilot: nose highlight; redo Bob, Sebahu, Panjang bergelombang with the colour key; check glasses on other eye shapes | 5 | ~20 | **Standard sample for the user's approval.** Stop here until approved. |
| 2 | Female hairstyles: Pixie, Sebahu bergelombang, Panjang lurus, Panjang berponi, Panjang keriting, Kuncir kuda, Kepang | 7 | ~45 | Kuncir kuda and Kepang need a back part (hair-back). |
| 3 | Face set, generated as 8 expressions × 3 feature sets (Bulat+Tipis+Sedang, Sipit+Lurus+Tipis, Tajam+Tebal+Penuh): each image gives one eye, one brow and one mouth variant, cut separately so they combine freely | eyes 21, brows 22, mouth 22 | ~75 | All shapes × all expressions. |
| 4 | Nose Sedang, Mancung; face shapes Bulat, Persegi; cheeks Sedikit berisi, Berisi, Tirus (head = face × cheeks: 11 heads) | 2 + 11 | ~40 | Head variants change only the jaw/cheek outline; features keep their anchors. |
| 5 | Outfits: the 9 missing female designs on the base body | 9 | ~40 | Gowns and the hoodie change the silhouette most; the toga needs its own check. |
| 6 | Extras: Tahi lalat, Bintik, Bekas luka; Kumis and Janggut tipis on the female base | 5 | ~15 | Small masked edits. |
| 7 | Male-catalogue hairstyles on the female base (9) | 9 | ~40 | As the Creator offers them; feminine versions of the same cut. |
| 8 | Body types and proportions: 8 more bodies, then each of the 11 outfits on each body | 8 + 88 | ~230 | The largest step; do it last on the female base. Ask the user first whether all 9 body combinations are needed for every outfit. |
| 9 | Optional: height silhouette (Option B) | code only | 0 | After step 8. |
| 10 | Male base: approved concept → base → same steps 1–8 with the male catalogue | ~190 | ~550 | Only after the female standard is approved. |
| 11 | Combination tests, draft save/resume, reload, avatar in every screen (Creator, Career Profile, portrait) | — | — | Test matrix as in the earlier brief; test.localhost only. |

Approval points:
- after step 1 (the visual standard);
- after steps 2–3 (hair and face);
- after step 5 (outfits);
- before step 8 (scope of the body variants);
- before step 10 (the male base).

## 5. Time and resources

| Item | Estimate |
|---|---|
| GPU time per generation (RTX 3050 6 GB) | ~45–60 s for a cropped face/hair edit; ~60–90 s for a full-body outfit |
| Female steps 1–7 (~280 generations) | ~4–5 h of GPU time; with selection, cut-out fixes and checks about 4–6 working sessions |
| Female step 8 (~230 generations) | ~3–4 h GPU; 2–3 working sessions |
| Male base, steps 1–8 | Roughly the same as the female base, plus the new base itself: 6–9 working sessions |
| Review by the user | One review per approval point (5 per base) |
| Disk: working outputs in `C:\AI\work` | ~3 MB per generation → about 1.5–2 GB per base (can be cleaned after approval) |
| Disk: source images in the repo (`scripts/avatar-pipeline/sources`) | ~2.5 MB per edit → about 150–250 MB per base. **Too much for git**; proposal: keep only the chosen sources in the repo and leave candidates in `C:\AI\work` (decision needed). |
| Disk: final layer art in the repo | Outfit layers are ~0.5–0.7 MB each: about 60–80 MB per base when complete. Possible later reduction: WebP (the renderer already accepts .webp) once an encoder is available without a new project dependency. |
| System load while generating | VRAM ~5 GB of 6, GPU 78–88 °C, RAM tight (close the browser during long batches); the Windows pagefile grows by ~3.5 GB while ComfyUI runs and shrinks when it stops |
| Cost | No paid services; local models are licensed for commercial use (see `docs/comfyui-rencana-instalasi.md`) |

## 6. Decisions needed from the user

1. Approve the plan order (step 0 first, then step 1 as the standard sample).
2. Height: Option B (leg-length silhouette, later), a stronger uniform scale, or leave as is.
3. Body variants (step 8): all 3 proportions × 3 body types for every outfit, or a smaller set.
4. Source images in git: keep only chosen sources in the repo (recommended), or all candidates.
5. Facial hair on the female base and both hair catalogues for both bases: keep (as now) and produce the art, as the
   brief says not to remove options.
