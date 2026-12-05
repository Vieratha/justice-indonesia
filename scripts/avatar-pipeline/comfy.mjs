// Local ComfyUI client for the avatar pipeline (no dependencies: Node fetch/FormData). ComfyUI runs outside the repo
// (C:\AI\ComfyUI, 127.0.0.1:8188); see docs/comfyui-rencana-instalasi.md. Only core ComfyUI nodes are used.
//
// Usage:
//   node scripts/avatar-pipeline/comfy.mjs <job.json>
// A job file: { "name", "out": "dir", "source": "png", "mask"?: "png (white = repaint)", "crop"?: [x0, y0, x1, y1],
//   "width", "height" (working size, ~1 MP for SDXL; set from the crop), "outWidth", "outHeight" (source canvas),
//   "prompt", "negative"?, "denoise", "control"?: { "type": "canny|tile|...", "strength", "end" },
//   "seeds": [..], "steps"?, "cfg"? }
// Writes <out>/<name>-<seed>.png for each seed (same size as the source), and prints the timing per image.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { readPng, writePng } from './png.mjs'

const HOST = 'http://127.0.0.1:8188'
const CKPT = 'animagine-xl-4.0-opt.safetensors'
const CONTROLNET = 'controlnet-union-sdxl-promax.safetensors'
// Animagine 4.0 model card: quality tags last, this negative list, cfg 4–7, Euler a, ~28 steps.
const QUALITY = 'masterpiece, high score, great score, absurdres'
const NEGATIVE = 'lowres, bad anatomy, bad hands, text, error, missing finger, extra digits, fewer digits, cropped, worst quality, low quality, low score, bad score, average score, signature, watermark, username, blurry, logo'

async function upload(path, name) {
  const form = new FormData()
  form.append('image', new Blob([readFileSync(path)], { type: 'image/png' }), name)
  form.append('overwrite', 'true')
  const r = await fetch(`${HOST}/upload/image`, { method: 'POST', body: form })
  if (!r.ok) throw new Error(`upload ${path}: ${r.status} ${await r.text()}`)
  return (await r.json()).name
}

/** img2img (or inpaint when a mask is given) with optional ControlNet Union structure guidance. */
function workflow(job, image, mask, seed) {
  const g = {
    ckpt: { class_type: 'CheckpointLoaderSimple', inputs: { ckpt_name: CKPT } },
    pos: { class_type: 'CLIPTextEncode', inputs: { clip: ['ckpt', 1], text: `${job.prompt}, ${QUALITY}` } },
    neg: { class_type: 'CLIPTextEncode', inputs: { clip: ['ckpt', 1], text: job.negative ? `${job.negative}, ${NEGATIVE}` : NEGATIVE } },
    load: { class_type: 'LoadImage', inputs: { image } },
    scaled: { class_type: 'ImageScale', inputs: { image: ['load', 0], upscale_method: 'lanczos', width: job.width, height: job.height, crop: 'disabled' } },
    enc: { class_type: 'VAEEncode', inputs: { pixels: ['scaled', 0], vae: ['ckpt', 2] } },
  }
  let positive = ['pos', 0], negative = ['neg', 0], latent = ['enc', 0]
  if (job.control) {
    g.cn = { class_type: 'ControlNetLoader', inputs: { control_net_name: CONTROLNET } }
    g.cnType = { class_type: 'SetUnionControlNetType', inputs: { control_net: ['cn', 0], type: job.control.type } }
    g.hint = job.control.type === 'canny/lineart/anime_lineart/mlsd'
      ? { class_type: 'Canny', inputs: { image: ['scaled', 0], low_threshold: job.control.low ?? 0.2, high_threshold: job.control.high ?? 0.5 } }
      : { class_type: 'ImageScale', inputs: { image: ['scaled', 0], upscale_method: 'lanczos', width: job.width, height: job.height, crop: 'disabled' } }
    g.apply = { class_type: 'ControlNetApplyAdvanced', inputs: { positive, negative, control_net: ['cnType', 0], image: ['hint', 0], strength: job.control.strength, start_percent: 0, end_percent: job.control.end ?? 1, vae: ['ckpt', 2] } }
    positive = ['apply', 0]; negative = ['apply', 1]
  }
  if (mask) {
    // SetLatentNoiseMask resizes the mask to the latent itself.
    g.maskImg = { class_type: 'LoadImageMask', inputs: { image: mask, channel: 'red' } }
    g.noiseMask = { class_type: 'SetLatentNoiseMask', inputs: { samples: latent, mask: ['maskImg', 0] } }
    latent = ['noiseMask', 0]
  }
  g.sample = { class_type: 'KSampler', inputs: { model: ['ckpt', 0], seed, steps: job.steps ?? 28, cfg: job.cfg ?? 5, sampler_name: 'euler_ancestral', scheduler: 'normal', positive, negative, latent_image: latent, denoise: job.denoise } }
  g.dec = { class_type: 'VAEDecodeTiled', inputs: { samples: ['sample', 0], vae: ['ckpt', 2], tile_size: 512, overlap: 64, temporal_size: 64, temporal_overlap: 8 } }
  // Back to the source canvas size, so the manifest's boxes and the frame anchors stay valid.
  g.out = { class_type: 'ImageScale', inputs: { image: ['dec', 0], upscale_method: 'lanczos', width: job.outWidth, height: job.outHeight, crop: 'disabled' } }
  g.save = { class_type: 'SaveImage', inputs: { images: ['out', 0], filename_prefix: 'avatar' } }
  return g
}

async function run(graph) {
  const r = await fetch(`${HOST}/prompt`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: graph }) })
  const body = await r.json()
  if (!r.ok || body.error) throw new Error(`prompt rejected: ${JSON.stringify(body.error ?? body.node_errors ?? body)}`)
  for (;;) {
    await new Promise((ok) => setTimeout(ok, 1500))
    const h = (await (await fetch(`${HOST}/history/${body.prompt_id}`)).json())[body.prompt_id]
    if (!h) continue
    if (h.status?.status_str === 'error') throw new Error(`generation failed: ${JSON.stringify(h.status.messages?.at(-1))}`)
    const img = Object.values(h.outputs ?? {}).flatMap((o) => o.images ?? [])[0]
    if (img) return Buffer.from(await (await fetch(`${HOST}/view?${new URLSearchParams({ filename: img.filename, subfolder: img.subfolder, type: img.type })}`)).arrayBuffer())
  }
}

/** Region [x0, y0, x1, y1] of an image as a new image. */
function cropImg({ w, data }, [x0, y0, x1, y1]) {
  const cw = x1 - x0, ch = y1 - y0, o = new Uint8ClampedArray(cw * ch * 4)
  for (let y = 0; y < ch; y++) o.set(data.subarray(((y0 + y) * w + x0) * 4, ((y0 + y) * w + x1) * 4), y * cw * 4)
  return { w: cw, h: ch, data: o }
}

const job = JSON.parse(readFileSync(process.argv[2], 'utf8'))
mkdirSync(job.out, { recursive: true })
// A crop job edits a small region (a face) at full model resolution: the crop is scaled to ~1 MP, generated, scaled
// back and pasted into the source. With a mask, only masked pixels change (soft blend), so layers stay aligned.
const full = readPng(job.source), fullMask = job.mask ? readPng(job.mask) : null
const region = job.crop ?? [0, 0, full.w, full.h]
if (job.crop) {
  const cw = region[2] - region[0], ch = region[3] - region[1], k = Math.sqrt(1024 * 1024 / (cw * ch))
  Object.assign(job, { width: Math.round(cw * k / 8) * 8, height: Math.round(ch * k / 8) * 8, outWidth: cw, outHeight: ch })
}
const tmp = (name, img) => { const f = join(job.out, `_${name}.png`); writePng(f, img); return f }
const image = await upload(job.crop ? tmp('crop', cropImg(full, region)) : job.source, `src-${job.name}.png`)
const mask = fullMask ? await upload(job.crop ? tmp('cropmask', cropImg(fullMask, region)) : job.mask, `mask-${job.name}.png`) : null
for (const seed of job.seeds) {
  const t = Date.now()
  const png = await run(workflow(job, image, mask, seed))
  const file = join(job.out, `${job.name ?? 'out'}-${seed}.png`)
  writeFileSync(file, png)
  const gen = readPng(file)
  if (job.crop || fullMask) {
    // Paste into the source: masked pixels from the generation, the rest untouched.
    const outImg = { w: full.w, h: full.h, data: new Uint8ClampedArray(full.data) }
    for (let y = 0; y < gen.h; y++) for (let x = 0; x < gen.w; x++) {
      const fx = region[0] + x, fy = region[1] + y, o = (fy * full.w + fx) * 4, gi = (y * gen.w + x) * 4
      const m = fullMask ? fullMask.data[o] / 255 : 1
      for (let c = 0; c < 3; c++) outImg.data[o + c] = full.data[o + c] * (1 - m) + gen.data[gi + c] * m
    }
    writePng(file, outImg)
  } else {
    // The decoder leaves a faint grey band along the canvas edge; the pipeline reads the figure by flooding the white
    // background in from the border, so near-white pixels within 16 px of the edge are set back to white.
    const { w, h, data } = gen
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4
      if ((x < 16 || y < 16 || x >= w - 16 || y >= h - 16) && data[o] + data[o + 1] + data[o + 2] > 660) data.fill(255, o, o + 3)
    }
    writePng(file, gen)
  }
  console.log(`${file} ${((Date.now() - t) / 1000).toFixed(0)} s`)
}
