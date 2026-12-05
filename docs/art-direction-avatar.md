# Art Direction — Avatar Karakter (draf, menunggu persetujuan)

Status: **draf konsep**. Belum ada artwork final. Dokumen ini menjadi brief untuk ilustrator atau pipeline
generasi gambar yang sudah disetujui. Tiga gambar referensi dari pemilik proyek dipakai **hanya sebagai acuan
kualitas dan gaya**; karakter, desain pakaian, warna khas, dan komposisinya tidak boleh disalin.

## 1. Pilar gaya

| Aspek | Target | Acuan |
|---|---|---|
| Rendering | Ilustrasi karakter anime / visual novel modern yang dipoles; cel shading dua-tiga nada + soft shading (gradasi lembut pada kulit, rambut, kain) | Ref 3 (finishing) |
| Line art | Bersih, berat garis bervariasi (tebal di siluet, tipis di detail dalam), warna garis mengikuti warna area (bukan hitam murni) | Ref 1, 3 |
| Mata | Besar tapi tidak chibi; iris bergradasi, pupil, 2+ highlight, garis bulu mata atas tebal, refleksi warna | Ref 3 |
| Rambut | Berlapis, helai individual dan helai lepas, volume, highlight lembut, ujung rambut bergradasi | Ref 1, 3 |
| Proporsi | ±7–7,5 kepala; wajah dewasa (usia 23–35), dagu dan rahang jelas | Ref 2 (siluet pria) |
| Ekspresi | Natural, halus: senyum tipis, blush ringan, alis ikut bergerak | Ref 1 |
| Pakaian | Detail kain, lipatan, jahitan, kancing, aksesori kecil (jam, tas, kartu identitas fiktif) | Ref 1 |
| Pose | Berdiri, tiga perempat menghadap depan, netral-percaya diri; tangan tidak menutupi pakaian | — |

Bukan arah yang diinginkan: futuristik/sci-fi (lampu neon, bodysuit, armor), seragam sekolah, fan-service.

## 2. Konteks dunia

- Indonesia modern, ±2020–2030. Kota fiktif Adikara.
- Profesi: **Jaksa** dan **Advokat**. Pakaian profesi hukum adalah inti katalog; kasual dan sehari-hari menyusul,
  termasuk beberapa pakaian "lucu" (cardigan pastel, sweater rajut, kemeja motif kecil, aksesori rambut).
- **Tanpa logo instansi pemerintah nyata.** Lencana, pin, dan kartu identitas memakai desain fiktif.
- Atribut resmi (toga, bef, warna seragam dinas Kejaksaan, atribut organisasi advokat) **harus diverifikasi
  dahulu** sebelum masuk katalog produksi. Konsep di bawah memakai bentuk umum, bukan replika atribut resmi.

## 3. Dua karakter dasar (konsep pertama)

### Laki-laki — "Jaksa muda"
- Usia ±27. Tinggi sedang-tinggi, bahu lebar, ramping.
- Rambut hitam kebiruan sangat gelap, pendek-sedang, poni samping berlapis, beberapa helai lepas.
- Mata cokelat tua, tatapan tajam tapi tenang. Kulit sawo terang.
- Pakaian formal: kemeja putih, dasi gelap polos, setelan jas biru dongker yang pas badan; versi sidang memakai
  toga hitam di atasnya (bentuk umum, bef putih). Jam tangan kulit, map berkas di satu tangan (opsional).
- Ekspresi: netral-serius (utama), senyum percaya diri (tambahan).

### Perempuan — "Advokat junior"
- Usia ±26. Tinggi sedang, ramping-seimbang.
- Rambut cokelat tua panjang bergelombang ringan, setengah diikat, helai lepas di wajah, highlight hangat.
- Mata cokelat madu, ekspresif. Kulit kuning langsat. Tahi lalat kecil opsional.
- Pakaian formal: blus krem dengan kerah lembut, blazer abu-hangat, rok pensil/celana panjang lurus, sepatu
  pantofel hak rendah; versi sidang memakai toga hitam (bentuk umum). Anting kecil, tas kerja kulit.
- Ekspresi: senyum ramah (utama), terkejut ringan (tambahan).

### Deliverable konsep (per karakter)
1. Full-body, pakaian formal profesi, ekspresi utama.
2. Portrait (kepala–dada) dari desain yang sama, ekspresi utama.
3. Portrait ekspresi tambahan.

Total 6 gambar. Latar polos terang. Tidak ada teks atau watermark.

## 4. Spesifikasi teknis (untuk tahap produksi, setelah konsep disetujui)

- Kanvas produksi 1000 × 1800 px (5× frame avatar 200 × 360), PNG/WebP transparan, satu file per layer.
- Jangkar bersama: kaki di y ≈ 1760, garis tengah tubuh x = 500. Portrait = crop frame `68 2 64 72` ×5.
- Layer dan nama file mengikuti `src/ui/avatar/art/README.md` (hair-back, body, clothing, head, eyes, brows,
  nose, mouth, hair-front, accessories, dst.). Rambut depan dan belakang dipisah agar bisa ditukar.
- Ekspresi hanya mengganti layer eyes / brows / mouth; kepala dan rambut tetap.

## 5. Prompt dasar (jika generasi gambar disetujui)

> Original character concept art, modern anime visual-novel illustration, polished game artwork, clean detailed
> line art, cel shading with soft shading, detailed anime eyes with layered highlights, layered hair with
> individual strands and soft highlights, mature anime proportions (not chibi), [deskripsi karakter §3],
> modern Indonesian legal professional, realistic office formalwear with fabric folds and stitching,
> standing three-quarter view, full body, plain light background, no text, no logo, no watermark.

Hasil generasi wajib diperiksa: tidak menyerupai karakter yang sudah ada, tidak ada logo, dan lisensi layanan
mengizinkan pemakaian komersial dalam game.

## 6. Status concept art

- **Perempuan — disetujui** (2026-12-04): Advokat, blazer hitam, blus putih dengan pita, celana panjang, loafer,
  rambut cokelat tua panjang bergelombang setengah diikat, anting emas kecil. Lembar referensi memuat full-body,
  portrait, tampak depan/samping/belakang, empat ekspresi (netral, serius, berpikir, tersenyum), dan palet warna.
- **Laki-laki — menunggu.** Harus mengikuti standar dan tata letak lembar perempuan.

### Prompt lembar referensi laki-laki (ChatGPT ImageGen)

> Original character reference sheet, same art style and layout as the attached approved female sheet: modern
> anime visual-novel illustration, polished game artwork, clean detailed line art, cel shading with soft shading,
> warm soft lighting, muted elegant palette, light law-office background with a faint scales-of-justice motif.
> Character: young Indonesian male public prosecutor (Jaksa), about 27, tall, broad shoulders, slim build, mature
> anime proportions (not chibi), sawo-terang skin, very dark blue-black hair, short-medium layered with a side
> fringe and a few loose strands, dark brown eyes with layered highlights, calm sharp gaze.
> Outfit: fitted dark navy two-piece suit with visible fabric folds and stitching, white dress shirt, plain dark
> tie, brown leather belt and watch, black leather oxford shoes, holding a document folder. No real logos or
> government insignia.
> Layout: large full-body pose on the left; large bust portrait at top centre; small front, side and back
> full-body turnaround at bottom centre labelled "Depan", "Samping", "Belakang"; right column of four expression
> portraits labelled "Netral", "Serius", "Berpikir", "Tersenyum"; colour palette swatches labelled "Palet Warna".
> No other text, no watermark.

Lampirkan lembar perempuan yang disetujui saat memakai prompt ini agar gaya dan tata letak tetap konsisten.
