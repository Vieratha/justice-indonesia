// Minimal PNG read/write (8-bit, non-interlaced) on Node's zlib, so the pipeline needs no image dependency.
import { readFileSync, writeFileSync } from 'node:fs'
import { inflateSync, deflateSync, crc32 } from 'node:zlib'

/** Returns { w, h, data } with data as RGBA bytes. */
export function readPng(path) {
  const d = readFileSync(path)
  if (d.readUInt32BE(0) !== 0x89504e47) throw new Error(`${path}: not a PNG`)
  let i = 8, w = 0, h = 0, bd = 0, ct = 0, il = 0, plte = null
  const idat = []
  while (i < d.length) {
    const n = d.readUInt32BE(i), t = d.toString('latin1', i + 4, i + 8), c = d.subarray(i + 8, i + 8 + n)
    if (t === 'IHDR') { w = c.readUInt32BE(0); h = c.readUInt32BE(4); bd = c[8]; ct = c[9]; il = c[12] }
    else if (t === 'PLTE') plte = c
    else if (t === 'IDAT') idat.push(c)
    i += 12 + n
  }
  if (bd !== 8 || il !== 0) throw new Error(`${path}: only 8-bit non-interlaced PNG (got depth ${bd}, interlace ${il})`)
  const bpp = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[ct], s = w * bpp, raw = inflateSync(Buffer.concat(idat))
  const px = new Uint8Array(h * s), prev = new Uint8Array(s)
  for (let y = 0, p = 0; y < h; y++, p += s + 1) {
    const f = raw[p], line = px.subarray(y * s, (y + 1) * s), up = y ? px.subarray((y - 1) * s, y * s) : prev
    for (let x = 0; x < s; x++) {
      const v = raw[p + 1 + x], a = x >= bpp ? line[x - bpp] : 0, b = up[x], c = x >= bpp ? up[x - bpp] : 0
      let r = v
      if (f === 1) r = v + a
      else if (f === 2) r = v + b
      else if (f === 3) r = v + ((a + b) >> 1)
      else if (f === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); r = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c) }
      line[x] = r & 255
    }
  }
  const data = new Uint8ClampedArray(w * h * 4)
  for (let k = 0; k < w * h; k++) {
    const o = k * bpp, q = k * 4
    if (ct === 6) { data[q] = px[o]; data[q + 1] = px[o + 1]; data[q + 2] = px[o + 2]; data[q + 3] = px[o + 3] }
    else if (ct === 2) { data[q] = px[o]; data[q + 1] = px[o + 1]; data[q + 2] = px[o + 2]; data[q + 3] = 255 }
    else if (ct === 3) { const j = px[o] * 3; data[q] = plte[j]; data[q + 1] = plte[j + 1]; data[q + 2] = plte[j + 2]; data[q + 3] = 255 }
    else { const g = px[o]; data[q] = data[q + 1] = data[q + 2] = g; data[q + 3] = ct === 4 ? px[o + 1] : 255 }
  }
  return { w, h, data }
}

export function writePng(path, { w, h, data }) {
  const s = w * 4, raw = Buffer.alloc(h * (s + 1))
  for (let y = 0; y < h; y++) raw.set(data.subarray(y * s, (y + 1) * s), y * (s + 1) + 1)
  const chunk = (t, c) => {
    const b = Buffer.alloc(12 + c.length); b.writeUInt32BE(c.length, 0); b.write(t, 4, 'latin1'); c.copy(b, 8)
    b.writeUInt32BE(crc32(Buffer.concat([Buffer.from(t, 'latin1'), c])) >>> 0, 8 + c.length); return b
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6
  writeFileSync(path, Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]))
}
