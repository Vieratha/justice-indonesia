# Addendum 02 — Karier dan Politik
**Bagian dari:** GDD v1.2 · **Tahap roadmap:** 6 (Advokat), 8 (progresi dan Jaksa Agung), 9 (Menteri, DPR), 11 (Presiden)

Penanda mengikuti GDD §22: ⚖️ klaim hukum (wajib diverifikasi, lihat [../legal-research/README.md](../legal-research/README.md)); 🎮 aturan permainan fiktif. **Semua klaim ⚖️ di dokumen ini berstatus perlu verifikasi.**

## 1. Prinsip
- Tepat dua profesi yang dapat dimainkan: **Jaksa** dan **Advokat**.
- Jabatan politik dan pemerintahan **bukan** profesi awal, melainkan peluang lanjutan yang muncul dari riwayat karier, reputasi, relasi, dan prestasi. Pemain boleh menolak.
- Hakim, hakim agung, dan hakim MK adalah **NPC atau posisi institusi saja**, bukan jalur karier pemain.
- Inti permainan tetap kerja hukum; politik adalah ekspansi lanjutan (GDD §1.3 pilar 8).

## 2. Gameplay per profesi
Kedua profesi harus berbeda dalam tanggung jawab, terminologi, NPC, dan progresi. Keduanya boleh berbagi data perkara dan sistem hukum tertentu, tetapi tidak boleh menjadi gameplay yang sama dengan label berbeda.

**Jaksa** (loop inti GDD §4): meninjau berkas penyidikan, menilai bukti, memeriksa saksi, meminta pemeriksaan tambahan, menyusun dakwaan, memutuskan kelanjutan perkara ke persidangan, bersidang, membangun reputasi, naik jenjang.

**Advokat** (dirancang pada Tahap 6): menerima konsultasi klien, meninjau dokumen hukum, mengumpulkan dan menilai bukti, mewawancarai klien dan saksi, menyusun argumen hukum, menyusun strategi litigasi dan pembelaan, mewakili klien di pengadilan, mengelola relasi profesional, naik jenjang. Arah yang disetujui: perkara dapat sama, tetapi dimainkan dari sudut pandang yang berbeda.

## 3. Tiga tingkat progresi
```
TINGKAT 1  PROGRESI PROFESIONAL  (pengalaman, prestasi, reputasi)
           Jaksa  : jaksa muda → jaksa senior → jabatan struktural 🎮
           Advokat: associate → senior associate → partner → managing partner 🎮

TINGKAT 2  PENGANGKATAN PIMPINAN INSTITUSI  (mekanisme tersendiri, bukan promosi biasa)
           Jaksa  : Jaksa Agung — diangkat dan diberhentikan Presiden ⚖️
           Advokat: pimpinan organisasi profesi / pakar hukum nasional 🎮

TINGKAT 3  PELUANG POLITIK NASIONAL  (muncul dari riwayat; boleh ditolak)
           Menteri : diangkat Presiden ⚖️
           DPR     : lewat pemilu, pesertanya partai politik ⚖️
           Rute Presiden: endgame
```

Jenjang dalam game merupakan representasi fiktif, bukan pemetaan resmi jabatan ASN atau Kejaksaan (GDD §12).

## 4. Jaksa Agung
- Peluang **pengangkatan pimpinan institusi** (Tingkat 2), **bukan promosi otomatis dari Kajati**.
- Diproses terpisah dari jenjang profesional: **nominasi → penilaian kelayakan → keputusan Presiden** 🎮 (bentuk gameplay), dengan dasar bahwa Jaksa Agung diangkat dan diberhentikan Presiden ⚖️.
- Membutuhkan Integritas tinggi dan riwayat bersih 🎮.
- ⚖️ Semua syarat kelayakan dan larangan wajib diverifikasi sebelum implementasi, termasuk ketentuan UU Kejaksaan, kemungkinan calon dari luar korps kejaksaan, dan putusan MK tentang latar pengurus partai politik.

## 5. Opportunity Engine (ekspansi)
Jabatan politik tidak pernah naik otomatis. Peluang muncul dari riwayat karier, statistik sosial, relasi, dan prestasi; pemain memilih menerima atau menolak. Contoh arah yang disetujui:
- Jaksa yang berprestasi dapat dipertimbangkan untuk pengangkatan sebagai Menteri.
- Advokat terkemuka dapat diundang partai politik fiktif dan berpeluang mencalonkan diri ke DPR.
- Profesional hukum yang dikenal secara nasional dapat mendapat kesempatan berkontribusi pada kebijakan atau lembaga nasional.

**Menteri diangkat Presiden. Anggota DPR diperoleh lewat pemilu, bukan pengangkatan.** Semua partai, tokoh, dan presiden dalam game fiktif.

## 6. Aturan perpindahan antar tingkat
| Perpindahan | Hukum ⚖️ (perlu verifikasi) | Konsekuensi dalam game 🎮 |
|---|---|---|
| Jaksa mencalonkan diri ke DPR | Jaksa berstatus ASN; ASN yang mencalonkan diri wajib mengundurkan diri (UU Pemilu, UU ASN) | Karier jaksa berakhir. Pilihan berat yang disengaja |
| Advokat menjadi Menteri atau anggota DPR | Advokat yang menjadi pejabat negara tidak menjalankan profesinya selama menjabat (UU Advokat Pasal 20) | Firma dikelola rekan, lalu ada peristiwa transisi |
| Jaksa diangkat menjadi Menteri | Larangan rangkap jabatan menteri (UU Kementerian Negara) | Pemain melepas jabatan jaksa |
| Jaksa Agung | Ketentuan UU Kejaksaan dan putusan MK terkait latar partai | Butuh Integritas tinggi dan riwayat bersih |

## 7. Rute Presiden (endgame, Tahap 11)
**Syarat masuk — aturan permainan 🎮:** karakter harus pernah menjabat **anggota DPR atau Menteri**. Saat rute terbuka, game menampilkan catatan bahwa ini aturan permainan, **bukan** syarat konstitusi.

**Syarat nyata — hukum ⚖️:** Pasal 6 dan 6A UUD 1945 beserta UU Pemilu. Presiden dan Wakil Presiden dipilih langsung secara berpasangan dan diusulkan partai politik atau gabungan partai politik. Ambang pencalonan dan syarat usia pernah diubah lewat putusan MK, sehingga wajib diverifikasi ulang.

**Perjalanan:**
```
Dukungan partai fiktif → Koalisi → Memilih pasangan → Pencalonan (syarat dan dokumen)
  → Kampanye (strategi, isu, anggaran, skandal) → Debat (memakai mesin argumen gaya Courtroom)
  → Pemungutan suara dan hasil (bisa kalah, dengan cerita sesudahnya)
  → Jika menang: pemerintahan (kabinet, kebijakan, mengajukan RUU, relasi dengan DPR, krisis)
```

Presiden **tidak dapat** mengubah UUD sendiri ⚖️; perubahan UUD tetap lewat MPR sesuai Pasal 37 (lihat [03-sistem-konstitusional.md](03-sistem-konstitusional.md)).

## 8. Statistik sosial yang terlibat
Mengikuti GDD §21. Peluang Tingkat 2 dan 3 dapat bergantung pada Reputasi Profesional, Kepercayaan Publik, Pengaruh Sosial, Integritas, dan (sejak Tahap 9) Modal Politik. Statistik sosial tidak pernah menentukan hasil perkara.

## 9. Hal terbuka
- Daftar jabatan struktural Jaksa dan jenjang Advokat secara rinci, termasuk syarat naik jenjang 🎮.
- Rancangan loop Advokat dan cakupan konten MVP 2 (jumlah perkara Advokat).
- Bentuk peluang Tingkat 2 untuk Advokat secara rinci.
