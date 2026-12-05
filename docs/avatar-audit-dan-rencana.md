# Avatar Creation — Audit dan Rencana Teknis (draf, belum diimplementasikan)

Status: **usulan**, menunggu persetujuan. Tidak ada perubahan kode pada tahap ini.

> **Catatan status (2026-12-05).** Isi di bawah adalah rencana dan keputusan per 2026-12-04, dipertahankan sebagai
> riwayat. Sebagian sudah diimplementasikan pada commit `35159d6` (Tahap 5a):
> - `resolveAvatar` di `src/ui/avatar/layers.ts`, opsi **pipi** (normal, sedikit berisi, berisi, tirus), dan avatar
>   ilustrasi berlapis di `src/ui/avatar/Avatar.tsx`.
> - **Format layer aktual** (menggantikan usulan tiga file line/masker/shading di §3.2 dan §4): `<key>.tint.png`
>   (shading yang dikalikan warna kulit/rambut saat render), `<key>.iris.png` (iris yang dikalikan warna mata), dan
>   `<key>.png` (dipakai apa adanya). Lihat `src/ui/avatar/art/README.md`.
> - **Fallback aktual** (menggantikan §3.4): bila aset sebuah opsi belum ada, avatar memakai **pengganti berdasarkan
>   atribut** (ilustrasi yang paling mirip dari base yang sama), dan Character Creator menyebut ilustrasi pengganti
>   yang ditampilkan. Renderer vektor tidak lagi dipakai dan diarsipkan di `src/ui/avatar/archive/`.
> - Pipi dan ekspresi gender yang masih tercatat "terbuka" di §1 dan §7 sudah diputuskan: lihat §6.
> - Cakupan aset terkini: `src/ui/avatar/art/COVERAGE.md`.
Acuan visual: concept art perempuan yang disetujui (Advokat, blazer hitam, rambut cokelat panjang bergelombang).
Concept art laki-laki menyusul. Arah gaya: `docs/art-direction-avatar.md`.

Prinsip: Character Creator **tetap** kustomisasi berlapis. Concept art adalah acuan kualitas, bukan karakter statis
yang dipilih. Tidak ada fitur lama yang dihapus. Tidak ada kontrol yang tampil tetapi tidak berfungsi.

## 1. Audit opsi Character Creator saat ini

Sumber: `src/state/character.ts` (data), `src/ui/screens/CharacterCreator.tsx` (UI), `src/ui/avatar/*` (render).
Semua opsi tersimpan di `CharacterData.appearance` / `.clothing` dan dibaca ulang oleh `normalizeCharacter`.

| Opsi | Nilai | Berfungsi di preview sekarang? | Pertahankan | Kebutuhan aset baru |
|---|---|---|---|---|
| Tinggi | pendek / sedang / tinggi | Ya (skala seluruh figur) | Ya | Tidak (tetap transformasi) |
| Tipe tubuh | ramping / sedang / berisi | Ya | Ya | Ya: siluet tubuh dan pakaian per tipe |
| Proporsi | bahu-lebar / seimbang / pinggul-lebar | Ya | Ya | Ya: siluet tubuh dan pakaian per proporsi |
| Warna kulit | 6 | Ya | Ya | Tidak, jika kulit diwarnai saat render (lihat §3.2) |
| Bentuk wajah | oval / bulat / persegi | Ya | Ya | Ya: 3 kepala |
| Bentuk mata | bulat / sipit / tajam | Ya | Ya | Ya: per bentuk × ekspresi |
| Warna mata | 4 | Ya | Ya | Tidak (iris diwarnai saat render) |
| Alis | tipis / lurus / tebal | Ya | Ya | Ya: per bentuk × ekspresi |
| Hidung | kecil / sedang / mancung | Ya | Ya | Ya: 3 |
| Bibir | tipis / sedang / penuh | Sebagian: jelas pada ekspresi netral-tertutup, nyaris tak terlihat pada senang/terkejut | Ya | Ya: per bentuk × ekspresi |
| Gaya rambut | 20 (2 katalog, keduanya terbuka) | Ya; pendek bergelombang/keriting sekarang hampir sama dengan lurus | Ya | Ya: rambut depan + belakang per gaya |
| Warna rambut | 5 | Ya | Ya | Tidak (diwarnai saat render) |
| Rambut wajah | tidak ada / kumis / janggut tipis | Ya | Ya | Ya: 2 |
| Tambahan | kacamata, anting, tahi lalat, bintik, bekas luka | Ya (kelimanya) | Ya | Ya: kecil, satu file masing-masing |
| Pakaian | 5 kategori × 22 desain (L/P), 2 desain terkunci ("Terbuka lewat progres karier") | Ya; preview mengikuti kategori yang dipilih | Ya, termasuk locked state | Ya: bagian terbesar (lihat §4) |
| Ekspresi | 8 (netral, senang, sedih, marah, terkejut, percaya diri, gugup, serius) | Ya, independen dari penampilan | Ya | Ya: mata, alis, mulut per ekspresi |
| Portrait | crop dari frame yang sama | Ya (TopBar, Tinjauan) | Ya | Kepala perlu resolusi lebih tinggi (§3.3) |

Belum ada di sistem lama tetapi diminta sekarang:
- **Pipi** (misalnya tirus / sedang / tembam). Opsi baru: data + normalizer + satu kontrol + aset per bentuk wajah.
  Profil lama otomatis mendapat nilai default.
- **Pose tangan** seperti "Berpikir" pada concept art. Sistem sekarang hanya punya satu pose berdiri. Pose tangan
  memerlukan layer lengan/tangan per pose; diusulkan ditunda, tidak dibuat sebagai kontrol dulu.

Catatan konsistensi dokumen: addendum 01 §13 menyebut "Ekspresi gender awal dipilih di Character Creator",
sedangkan kode (keputusan Tahap 2) tidak menanyakannya (`genderExpression: null`, berkembang pada Tahap 7).
Perlu dikonfirmasi mana yang berlaku; rencana ini tidak mengubahnya.

## 2. Yang tidak berubah

- `CharacterData`, `normalizeCharacter`, profil, draft, resume, dan save lama: tetap. Opsi baru hanya ditambah
  dengan default, seperti pola yang sudah ada.
- Urutan layer, `variantKey()`, `assetFor()`, dan folder `src/ui/avatar/art/` tetap menjadi kontrak aset.
- Renderer vektor sekarang tetap ada sebagai cadangan, tetapi tidak dicampur dengan ilustrasi (§3.4).

## 3. Perubahan arsitektur yang diusulkan (kecil, menambah, tidak mengganti)

### 3.1 AvatarConfiguration terpisah
Fungsi murni `resolveAvatar(appearance, outfit, expression, overrides?)` → konfigurasi visual yang dibaca renderer.
Renderer tidak lagi membaca `Appearance` langsung. Tujuan: Tahap 7 dapat menerapkan perubahan bertahap
(`overrides`) pada karakter yang **sama**, tanpa mengganti gambar dan tanpa menyentuh identitas gender.
Portrait dan full-body memakai konfigurasi yang sama, jadi selalu konsisten.

### 3.2 Layer berwarna saat render
Setiap bagian dikirim sebagai tiga file sejajar: **line art**, **masker warna dasar**, dan **shading**
(multiply + highlight). Warna kulit, rambut, iris, dan warna pakaian diterapkan saat render (SVG filter / mask).
Akibatnya 6 warna kulit × 5 warna rambut × 4 warna mata tidak melipatgandakan jumlah gambar.
Keterbatasan: hasilnya sedikit lebih "rata" dibanding lukisan per warna; highlight rambut dan iris tetap dilukis.

### 3.3 Resolusi kepala
Frame 200 × 360 dipertahankan sebagai koordinat. Aset boleh membawa kotak penempatan sendiri, sehingga layer
kepala/wajah/rambut depan dilukis pada kanvas resolusi tinggi dan portrait tetap tajam. Ini perluasan kecil
`assetFor()` (mengembalikan `href` + kotak), bukan penggantian.

### 3.4 Art set, bukan campuran
Ilustrasi hanya dipakai jika **semua** layer untuk konfigurasi itu tersedia. Jika tidak, seluruh avatar memakai
renderer vektor dan UI menandainya "pratinjau sementara". Ini mencegah wajah ilustrasi di atas tubuh vektor.
Opsi yang asetnya belum ada **tetap bisa dipilih** (tidak disembunyikan); preview-nya memakai cadangan dan ditandai.

### 3.5 Fondasi Tahap 7 (Feminisasi / Maskulinisasi) — tanpa mekanik sekarang
- Lima data tetap terpisah: identitas gender, ekspresi gender, pilihan penampilan/pakaian, stat Feminisasi,
  stat Maskulinisasi (addendum 01 §13, addendum 04 §1, §9). Tidak ada field stat yang ditambahkan sekarang.
- Perubahan bertahap diterapkan sebagai `overrides` pada AvatarConfiguration: wajah & pipi, mata & alis, rambut,
  siluet/proporsi, pakaian & aksesori, ekspresi/detail. Pemain tetap bisa berhenti atau mengubah arah karena
  pilihan dasar di `appearance` tidak ditimpa.
- Agar perubahan terasa bertahap, sumbu yang relevan perlu **langkah antara**, misalnya proporsi 3 → 5 langkah,
  bentuk wajah/pipi dengan varian antara. Aset untuk langkah antara diproduksi pada Tahap 7, tetapi kanvas dan
  penamaan disiapkan sekarang supaya tidak perlu digambar ulang.
- Katalog pakaian lintas gender tetap memakai aturan sekarang (dibatasi katalog gender di creator, terbuka lewat
  perkembangan ekspresi pada Tahap 7).

## 4. Perkiraan jumlah aset (art set lengkap, sebelum dikali 3 file line/masker/shading)

| Kelompok | Perhitungan | Jumlah |
|---|---|---|
| Tubuh | 3 proporsi × 3 tipe | 9 |
| Kepala | 3 bentuk wajah × 3 pipi (baru) | 9 |
| Mata | 3 bentuk × 8 ekspresi | 24 |
| Alis | 3 × 8 | 24 |
| Mulut | 3 bibir × 8 ekspresi | 24 |
| Hidung, rambut wajah, tambahan | 3 + 2 + 5 | 10 |
| Rambut | 20 gaya × depan/belakang | 40 |
| Pakaian | 22 desain × 9 siluet tubuh | 198 |

Pakaian adalah biaya terbesar. Pengurangan yang diusulkan: pakaian dilukis per **3 proporsi**, lalu tipe tubuh
disesuaikan dengan deformasi ringan per bagian (66 gambar, bukan 198). Perlu diuji pada satu desain dulu.

## 5. Urutan kerja yang diusulkan

1. Setujui concept art laki-laki.
2. **Uji teknis satu konfigurasi** (perempuan, Advokat, kantor): tubuh seimbang/sedang, 1 kepala, 1 rambut,
   2 ekspresi, 1 pakaian, dalam format line/masker/shading. Tujuan: membuktikan pewarnaan saat render, resolusi
   portrait, dan konsistensi portrait–full-body sebelum produksi massal.
3. Implementasi kecil di kode: `resolveAvatar`, `assetFor` dengan kotak, gating art set, opsi pipi.
4. Produksi bertahap per kelompok (kepala & wajah → rambut → tubuh → pakaian profesi → kasual).
5. Tahap 7: langkah antara dan overrides.

## 6. Keputusan pemilik proyek (2026-12-04)

- Rencana disetujui sebagai dasar. Semua fitur lama dipertahankan.
- **Pipi:** empat nilai awal, yaitu normal, sedikit berisi, berisi, dan tirus. Tidak dikunci gender. Default untuk
  profil lama adalah normal.
- **Ekspresi gender:** tidak dipilih di Character Creator. Atribut tetap di data dengan nilai awal netral (`null`).
  Addendum 01 §13 dan addendum 04 §1/§11 sudah diselaraskan.
- Pengurangan aset pakaian (198 → 66) harus dibuktikan dulu dengan satu desain. Jika deformasi tidak wajar, kembali
  ke aset per siluet.
- Urutan: concept art laki-laki disetujui → one-configuration test pada karakter perempuan → laporan → baru
  produksi. Belum ada persetujuan produksi aset final atau commit.

## 7. Keputusan yang masih terbuka

- Metode produksi aset final (ImageGen tidak andal untuk layer yang sejajar piksel; ilustrator dengan template
  kanvas paling aman). Ditentukan setelah kedua concept art disetujui.
- Lisensi: concept art dari ChatGPT ImageGen dipakai sebagai acuan; cek ketentuan penggunaan sebelum aset hasil
  generasi masuk ke game.
- Opsi pipi: nilai yang diinginkan.
- Ekspresi gender di creator: ikuti addendum 01 §13 atau keputusan Tahap 2 (tidak ditanyakan).
