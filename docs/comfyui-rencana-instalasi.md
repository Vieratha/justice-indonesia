# Local ComfyUI: installation plan and record

Status: **approved by the user on 2026-12-04** (12–17 GB). Installed outside the repository; no project dependency.

## Install record (2026-12-04)

| Item | Source | Licence (commercial use) | SHA-256 (checked against the publisher) |
|---|---|---|---|
| ComfyUI v0.47.0 Windows portable, NVIDIA build, 2.11 GB | github.com/Comfy-Org/ComfyUI release v0.47.0 (the repo moved from comfyanonymous) | GPL-3.0 for the tool; outputs are not covered | 8ab3f3f2…aed8153 (release asset digest) |
| animagine-xl-4.0-opt.safetensors, 6.94 GB | huggingface.co/cagliostrolab/animagine-xl-4.0 | CreativeML Open RAIL++-M, unmodified from SDXL: commercial use allowed; use restrictions; keep the licence notice | 6327eca9…3afb847ac (HF LFS) |
| diffusion_pytorch_model_promax.safetensors (saved as controlnet-union-sdxl-promax), 2.51 GB | huggingface.co/xinsir/controlnet-union-sdxl-1.0 | Apache-2.0 | 9fae2e50…f9e01c (HF LFS) |

- Location: `C:\AI\ComfyUI_windows_portable` (tool), `C:\AI\downloads` (archives), `C:\AI\work` (jobs, masks, outputs).
- No custom nodes. Listens on 127.0.0.1:8188 only. Client: `scripts/avatar-pipeline/comfy.mjs`.
- Removal (corrected 2026-12-05; the earlier line said to delete `C:\AI` as a whole, which is **not allowed**):
  the only future removal targets are `C:\AI\ComfyUI_windows_portable` and `C:\AI\work`, and only after the backup
  is verified, a restore test has succeeded and the project owner has given final approval for that list.
  `C:\AI` itself and any other folder inside it must never be deleted as a whole.
- `C:\AI\downloads` is empty as of 2026-12-05 (the ComfyUI archive was removed with the owner's approval).

## Why

The Canva Free AI quota is used up. Batch production (Part D) needs many edits of the approved base character:
expressions, eye shapes, face/cheeks, hair styles, outfits, extras, then the male base. Local inpainting is free,
private (nothing leaves this computer) and keeps every pixel outside the mask identical, which suits the layer
pipeline in `scripts/avatar-pipeline/`.

## This computer (checked 2026-12-04)

| Item | Value | Note |
|---|---|---|
| GPU | NVIDIA RTX 3050 Laptop, 6 GB VRAM | Enough for SDXL with model offloading, not for FLUX/Qwen-Image-Edit |
| Driver | 581.86 (CUDA 13) | Matches the CUDA 13.0 portable build |
| RAM | 12 GB | Tight: offloaded models live in RAM. Close the browser and other apps during a run |
| Free disk on C: | 54.8 GB | Plan below uses about 12–20 GB |
| Docker, Krita | not installed | Not needed |

## What would be installed

> Historical: this section and "Steps after approval" are the plan as written before installation. The path
> `C:\AI\ComfyUI` in them is the planned path only; the actual installation is `C:\AI\ComfyUI_windows_portable`
> (see the install record above). Removal follows the corrected rule in the install record, not "delete that folder".

| # | Component | Size | Licence | Source |
|---|---|---|---|---|
| 1 | ComfyUI Windows portable, NVIDIA build (CUDA 13.0, embedded Python 3.13) | about 2 GB download, about 5–8 GB unpacked with PyTorch (estimate; exact size shown on the release page) | GPL-3.0 (the tool; does not apply to images it makes) | [docs](https://docs.comfy.org/installation/comfyui_portable_windows), GitHub releases of comfyanonymous/ComfyUI |
| 2 | Animagine XL 4.0 (opt), SDXL anime checkpoint | 6.94 GB | CreativeML Open RAIL++-M: commercial use of outputs allowed, with use restrictions (no harmful uses) | [huggingface.co/cagliostrolab/animagine-xl-4.0](https://huggingface.co/cagliostrolab/animagine-xl-4.0) |
| 3 | ControlNet Union ProMax SDXL (xinsir): inpaint, outpaint, tile, lineart in one model | 2.51 GB | Apache-2.0 | [huggingface.co/xinsir/controlnet-union-sdxl-1.0](https://huggingface.co/xinsir/controlnet-union-sdxl-1.0) |
| 4 (optional, phase 2) | IP-Adapter Plus SDXL + CLIP ViT-H image encoder, for identity/style reference | about 3–3.5 GB (not verified this session) | Apache-2.0 (weights); needs custom node ComfyUI_IPAdapter_plus (GPL-3.0) | h94/IP-Adapter on Hugging Face |

Total: phase 1 (1–3) about 12–17 GB; with phase 2 about 15–20 GB. At least 35 GB stays free.

- Location: `C:\AI\ComfyUI` (outside the repository). No change to system Python, PATH, Node or the project's
  `package.json`. Uninstall = delete that folder.
- No project dependency is added. The pipeline talks to ComfyUI over its local HTTP API (Node `fetch`).
- ComfyUI listens on `127.0.0.1:8188` only (default; no `--listen`).
- Downloads only from the official GitHub release and the official Hugging Face repos; SHA-256 checked against the
  Hugging Face file pages.
- Phase 1 uses only core ComfyUI nodes (no custom nodes: custom nodes are third-party code that runs with full
  access). Phase 2 needs one custom node and gets its own approval.

## Speed and memory

- SDXL at 1024 px on a 6 GB RTX 3050: about 40–90 s per image ([benchmark](https://gigagpu.com/sdxl-on-rtx-3050-benchmark/),
  [6 GB guide](https://eastondev.com/blog/en/posts/ai/20260721-comfyui-low-vram-acceleration/)). With ControlNet
  expect 1.5–3 min, with parts offloaded to RAM. One image at a time; batches are slower on 6 GB.
- Edits work on a crop (for example the head, upscaled to 1024 px), not the whole 944×1680 figure, then the result is
  scaled back and pasted into the base. An expression set (8 expressions × a few retries) is roughly 1–2 hours of
  unattended GPU time.
- The laptop runs hot under sustained load; plug it in and keep vents clear.

## Style drift risk (Animagine XL 4.0)

The approved concept and the pilot set come from Canva AI. Animagine has its own house style (trained on anime
illustration tags), so anything it paints can look different:

1. **Rendering style**: line weight, eye rendering (often larger, glossier irises), colour saturation and cel shading
   differ from the concept. At low denoise (0.3–0.45) the edit keeps the base's look; the bigger changes we need (new
   hair style, new outfit: denoise 0.6–0.9) take on Animagine's style, so the edited region can clash with the
   untouched parts.
2. **Identity drift**: a new expression can also change eye shape, face width or age. Every edit needs a check that
   the face is still the same person.
3. **Resolution and sharpness**: the face in the source is only about 200 px wide. Crops are upscaled for inpainting,
   so the edited region can be sharper or softer than its surroundings.
4. **Anatomy and clothing errors**: hands, collars, buttons and layered clothes are common failure points.
5. **Prompt hygiene**: no character, franchise or artist names in prompts (copyright and the original-content rule).

Mitigations:

- Small masks, lowest denoise that works, ControlNet (lineart/tile) to keep the structure of the base.
- Colour and level matching to the base in the pipeline after each edit.
- Phase 2: IP-Adapter with the approved concept sheet as the identity and style reference.
- Later, if needed: a LoRA trained on approved images of the character (needs 20+ consistent images; feasible on
  6 GB but slow; separate decision).
- **Go/no-go pilot first** (below). If the drift is visible, stop and report before any batch.

## Steps after approval

1. Download and unpack ComfyUI portable to `C:\AI\ComfyUI`; start it once; check that it sees the GPU.
2. Download models 2 and 3 into its `models/` folders; verify SHA-256.
3. Add `scripts/avatar-pipeline/comfy.mjs`: crop + mask from the base, send a workflow to the local API, paste the
   result back into a source image on the shared canvas (then the existing layer pipeline runs unchanged).
4. Pilot (5 edits on the female base): expression Senang, eye shape Sipit, hair Bob berponi, outfit Blazer dan rok,
   glasses. Report side-by-side images and timings.
5. Only after the user accepts the pilot: batch production per Part D, female first, then the male base.

Acceptance for the pilot: same person at a glance, no visible seam or style break between edited and untouched
regions at 100 % zoom in portrait view, layers line up in the app.
