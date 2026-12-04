# Riset Hukum — Format Pencatatan dan Status Verifikasi
**Bagian dari:** GDD v1.2 (§18, §22)

Setiap klaim tentang hukum Indonesia yang dipakai dalam desain atau game dicatat di sini. Klaim ditandai ⚖️ di GDD dan addendum. Mekanisme fiktif ditandai 🎮 dan tidak perlu dicatat sebagai klaim hukum.

## 1. Status
| Status | Arti | Boleh diimplementasikan? |
|---|---|---|
| **Perlu verifikasi** | Klaim berasal dari ingatan, ringkasan, atau sumber sekunder | **Tidak** |
| **Terverifikasi** | Sudah dicek ke sumber hukum primer terkini; teks, pasal, dan status berlakunya dicatat | Ya |
| **Fiktif** | Sengaja dibuat untuk permainan dan dinyatakan jelas sebagai aturan game | Ya, dengan penanda aturan game |

## 2. Sumber
- **Sumber primer** (wajib untuk status Terverifikasi): teks resmi UUD 1945, undang-undang, peraturan pelaksana, dan peraturan daerah dari portal resmi pemerintah (misalnya JDIH); putusan dari situs resmi Mahkamah Konstitusi dan Mahkamah Agung.
- **Sumber sekunder** (buku, artikel, berita): hanya sebagai petunjuk awal, tidak cukup untuk status Terverifikasi.
- Setiap verifikasi mencatat apakah ketentuan sudah diubah, dicabut, atau dimaknai ulang oleh putusan MK.

## 3. Struktur file
- Satu file per topik, dibuat saat riset tahap terkait: `docs/legal-research/<topik>.md` (misalnya `jabatan-dan-pemilu.md`).
- Setiap klaim memakai ID tetap dari daftar di §5 (`LR-###`), sehingga GDD, addendum, dan kode dapat merujuknya.

## 4. Format entri
```markdown
### LR-000 — <judul singkat klaim>
- **Klaim:** <pernyataan yang dipakai dalam desain>
- **Dipakai di:** <dokumen dan bagian, misalnya addenda/02 §6>
- **Dasar hukum:** <peraturan, nomor, tahun, pasal/ayat>
- **Sumber primer:** <judul dokumen resmi dan URL>
- **Kutipan / ringkasan ketentuan:** <ringkas; kutipan seperlunya>
- **Perubahan / putusan terkait:** <amandemen, pencabutan, putusan MK/MA, atau "tidak ada yang ditemukan">
- **Status:** Perlu verifikasi | Terverifikasi | Fiktif
- **Tanggal verifikasi:** <YYYY-MM-DD atau ->
- **Catatan untuk desain:** <dampak ke mekanisme game; bagian yang perlu diubah jika klaim salah>
```

## 5. Daftar klaim
Semua klaim di bawah berstatus **Perlu verifikasi** per 2026-12-04.

| ID | Klaim | Dipakai di | Status |
|---|---|---|---|
| LR-001 | Jaksa Agung diangkat dan diberhentikan Presiden; syarat kelayakan (UU Kejaksaan), kemungkinan calon dari luar korps, dan putusan MK tentang latar pengurus partai | GDD §20.3; addenda/02 §3, §4, §6 | Perlu verifikasi |
| LR-002 | Menteri diangkat dan diberhentikan Presiden (Pasal 17 UUD 1945) | GDD §20.3; addenda/02 §3, §5 | Perlu verifikasi |
| LR-003 | Larangan rangkap jabatan menteri (UU Kementerian Negara) | addenda/02 §6 | Perlu verifikasi |
| LR-004 | Anggota DPR dipilih melalui pemilu dengan partai politik sebagai peserta (Pasal 22E UUD 1945) | GDD §20.3; addenda/02 §3, §5 | Perlu verifikasi |
| LR-005 | Jaksa berstatus ASN; ASN yang mencalonkan diri dalam pemilu wajib mengundurkan diri (UU Pemilu, UU ASN) | addenda/02 §6 | Perlu verifikasi |
| LR-006 | Advokat yang menjadi pejabat negara tidak menjalankan profesinya selama menjabat (UU Advokat Pasal 20) | addenda/02 §6 | Perlu verifikasi |
| LR-007 | Presiden dan Wakil Presiden dipilih langsung secara berpasangan, diusulkan partai politik atau gabungan partai politik (Pasal 6A UUD 1945) | addenda/02 §7 | Perlu verifikasi |
| LR-008 | Syarat calon Presiden (Pasal 6 UUD 1945, UU Pemilu), termasuk syarat usia dan ambang pencalonan beserta putusan MK yang mengubahnya | addenda/02 §7 | Perlu verifikasi |
| LR-009 | Presiden tidak dapat mengubah UUD sendiri; perubahan UUD oleh MPR (Pasal 3, Pasal 37 UUD 1945) | GDD §20; addenda/02 §7; addenda/03 §1 | Perlu verifikasi |
| LR-010 | Prosedur Pasal 37: usul 1/3 anggota MPR, tertulis dengan alasan, kuorum 2/3, persetujuan 50% + 1 seluruh anggota, bentuk NKRI tidak dapat diubah | addenda/03 §3 | Perlu verifikasi |
| LR-011 | MPR terdiri atas anggota DPR dan anggota DPD (Pasal 2 UUD 1945) | addenda/03 §3 | Perlu verifikasi |
| LR-012 | Pembentukan UU: kekuasaan DPR (Pasal 20), hak Presiden mengajukan RUU (Pasal 5), peran DPD (Pasal 22D) | addenda/03 §2 | Perlu verifikasi |
| LR-013 | MK menguji UU terhadap UUD (Pasal 24C UUD 1945) | addenda/03 §1, §2 | Perlu verifikasi |
| LR-014 | MA menguji peraturan di bawah UU terhadap UU (Pasal 24A UUD 1945) | addenda/03 §2; addenda/04 §5 | Perlu verifikasi |
| LR-015 | Tidak ada UU nasional yang secara eksplisit melarang crossdressing atau ekspresi gender, termasuk KUHP baru (UU 1/2023) | addenda/04 §4 | Perlu verifikasi |
| LR-016 | Hambatan dari peraturan daerah tertentu, kebijakan institusi, dan prosedur administrasi kependudukan | addenda/04 §4 | Perlu verifikasi |
| LR-017 | Jalur pengaduan dan pemulihan: Ombudsman (UU 37/2008), Komnas HAM (UU 39/1999), upaya administratif ASN dan PTUN, penetapan PN (UU Administrasi Kependudukan), nondiskriminasi (UU Ketenagakerjaan) | addenda/04 §5 | Perlu verifikasi |
| LR-018 | Kategori spesialisasi Jaksa dan Advokat | addenda/01 §10 | Perlu verifikasi |
| LR-019 | Konteks hukum hubungan dan pernikahan untuk konten relasi | addenda/01 §11 | Perlu verifikasi |

Klaim baru (misalnya unsur tindak pidana dan prosedur untuk perkara Chapter 1 pada Tahap 4) ditambahkan ke daftar ini dengan ID berikutnya.

## 6. Aturan permainan yang bukan hukum 🎮
Dicatat agar tidak tertukar dengan klaim hukum:
- Rute Presiden mensyaratkan pernah menjabat anggota DPR atau Menteri (GDD §20.4).
- Jenjang karier Jaksa dan Advokat dalam game adalah representasi fiktif (GDD §12).
- Semua kota, institusi lokal, firma, partai, dan tokoh dalam game fiktif.
