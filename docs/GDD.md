# JUSTICE: INDONESIA
## Game Design Document — Version 1.2

- **Genre:** Legal Investigation, Legal Career Simulation, Story-driven Strategy
- **Platform:** Web Browser / Desktop
- **Bahasa:** Bahasa Indonesia
- **Setting:** Indonesia dengan institusi dan kota fiktif
- **Career:** Dua profesi yang dapat dimainkan: Jaksa dan Advokat (Pengacara)
- **Visual:** Document-based; karakter 2D anime modern berlapis
- **Game Mode:** Single-player
- **Difficulty:** Dynamic Semi-Realistic
- **Development Status:** Pre-production / GDD v1.2

> **Acuan historis.** GDD v1.1 disimpan utuh di [archive/GDD-v1.1.md](archive/GDD-v1.1.md) dan tidak diubah.
> Penomoran §1–§19 sama dengan v1.1 supaya rujukan yang sudah ada (termasuk di kode) tetap valid. Bagian baru dimulai dari §20.

### Riwayat Perubahan v1.1 → v1.2
| Bagian | Perubahan |
|---|---|
| Header, §1 | Dua profesi yang dapat dimainkan: Jaksa dan Advokat. Pilar ke-8: Inti Hukum Dulu |
| §2.2 | Hakim, hakim agung, dan hakim MK ditegaskan sebagai NPC atau posisi institusi saja |
| §4 | Loop inti v1.1 ditandai sebagai loop Jaksa; loop Advokat dirancang pada Tahap 6 |
| §10 | "Integritas" dalam penilaian persidangan diganti "perilaku profesional" dan dibedakan dari statistik Integritas |
| §12 | Atribut dipisah menjadi Kompetensi Hukum dan Statistik Sosial; Sumber Daya tinggal Energi, Anggaran, Waktu |
| §14 | Identitas visual yang sudah disetujui: Main Menu Legal Noir dan dua tema in-game (tema awal mengikuti gender, disimpan per profil, tidak dikunci; Biru Arsip default sementara); tema dasar dan aksen personal terpisah; dokumen resmi tetap kertas institusional; onboarding setelah Permainan Baru; isian Nama Karakter |
| §15 | Modul baru: Profil Karakter, Statistik Sosial, LegalRule Registry, modul ekspansi; daftar utang teknis |
| §16 | MVP dipecah menjadi MVP 1 (Prosecutor Vertical Slice) dan MVP 2 (Full Legal Career Simulation) |
| §17 | Roadmap Tahap 0–11 dengan pemetaan Batch v1.1 yang eksplisit |
| §18, §19 | Aturan QA dan kriteria keberhasilan disesuaikan |
| §20–§22 | Baru: Arsitektur Berlapis, Statistik Sosial, Penanda, Dokumen Pendukung, Prioritas Dokumen |

## 1. GAME OVERVIEW

### 1.1 High Concept
JUSTICE: INDONESIA adalah game simulasi profesi hukum yang menggabungkan investigasi hukum, analisis bukti, pengambilan keputusan, persidangan, dan perkembangan cerita berbasis chapter.

Pemain memilih satu dari dua profesi, **Jaksa** atau **Advokat**, lalu berperan sebagai karakter yang dibuatnya sendiri dengan identitas dan perkembangan karakter sendiri. Seluruh keputusan dalam menangani perkara tetap berada di tangan pemain.

Pemain tidak sekadar mengikuti cerita, tetapi secara aktif menentukan bagaimana perkara ditangani, bukti diperiksa, saksi diwawancarai, dan keputusan hukum diambil.

Kehidupan pribadi, peluang politik nasional, dan sistem konstitusional adalah lapisan lanjutan di atas inti hukum (lihat §20). Lapisan itu tidak menggantikan inti hukum.

### 1.2 Core Experience
- Menjalankan profesi jaksa atau advokat.
- Mengelola beberapa perkara secara bersamaan.
- Menganalisis dokumen dan bukti.
- Melakukan wawancara dan pemeriksaan.
- Mengidentifikasi kontradiksi.
- Meminta kelengkapan berkas.
- Menentukan kelayakan penuntutan (Jaksa).
- Menyusun dakwaan (Jaksa).
- Menghadapi persidangan.
- Mengembangkan karier.
- Mengikuti cerita utama yang berkelanjutan.

Pengalaman inti Advokat dijabarkan di [addenda/02-karier-dan-politik.md](addenda/02-karier-dan-politik.md).

### 1.3 Design Pillars
1. Evidence Over Assumption.
2. Independent Player Decisions.
3. Legal Reasoning.
4. Procedural Accuracy.
5. Meaningful Consequences.
6. Story-driven Progression.
7. Multiple Case Outcomes.
8. Legal Core First: simulasi karier hukum adalah pengalaman utama; politik dan konstitusi adalah ekspansi lanjutan.

## 2. PLAYER CHARACTER & WORLD

### 2.1 Setting
Permainan berlatar di Indonesia. Kota awal: Kota Adikara, sebuah kota fiktif.

Institusi:
- Kejaksaan Negeri Adikara.
- Kepolisian Resor Adikara.
- Pengadilan Negeri Adikara.
- Laboratorium Forensik.
- Firma hukum fiktif (tempat awal Advokat).
- Institusi pendukung lainnya.

### 2.2 Character System
Pemain membuat karakter utamanya sendiri (lihat [addenda/01-karakter-dan-identitas.md](addenda/01-karakter-dan-identitas.md)). Karakter memiliki:
- Nama.
- Profesi (Jaksa atau Advokat) dan jabatan.
- Riwayat pendidikan.
- Riwayat pekerjaan.
- Pengalaman.
- Kompetensi hukum (§12).
- Statistik sosial, termasuk Reputasi Profesional dan Integritas (§21).

Karakter pendukung:
- Kepala Kejaksaan Negeri.
- Jaksa senior.
- Rekan jaksa.
- Penyidik.
- Analis forensik.
- Panitera.
- Hakim.
- Penasihat hukum.
- Saksi dan ahli.

Karakter pendukung memiliki kepribadian, kemampuan, hubungan profesional, serta perkembangan cerita.

**Hakim, hakim agung, dan hakim Mahkamah Konstitusi adalah NPC atau posisi institusi saja.** Mereka bukan profesi awal dan bukan jalur karier pemain.

### 2.3 Hybrid Perspective
Game menggabungkan dua pendekatan:

- **Character-based storytelling:** pemain memiliki karakter utama, hubungan profesional, dan perkembangan kehidupan karier.
- **First-person decision-making:** keputusan substantif dalam menangani perkara sepenuhnya ditentukan oleh pemain.

Game tidak boleh mengambil alih keputusan penting pemain hanya demi memaksakan alur cerita.

## 3. CHAPTER SYSTEM

### 3.1 General Structure
Game dibagi menjadi beberapa chapter. Setiap chapter terdiri atas:
- Main Story.
- Main Case.
- Side Cases.
- Office Events.
- Character Development.
- Chapter Conclusion.

Main Case berfungsi sebagai penggerak cerita utama. Side Cases memberikan variasi perkara, pengembangan kemampuan, sumber daya, dan informasi tambahan tentang dunia permainan.

### 3.2 Main Case
Main Case merupakan perkara yang berkaitan langsung dengan perkembangan cerita. Karakter, institusi, dan peristiwa dari Main Case dapat muncul kembali dalam chapter selanjutnya.

Main Case memiliki:
- Story Background.
- Case Assignment.
- Main Characters.
- Evidence.
- Witnesses.
- Investigation Branches.
- Prosecutorial Decisions.
- Court Proceedings.
- Case Resolution.
- Story Consequences.

### 3.3 Side Cases
Side Cases merupakan perkara tambahan yang tidak selalu berhubungan langsung dengan Main Case.

Tujuannya:
- Menambah variasi pengalaman.
- Mengembangkan kemampuan pemain.
- Memperoleh XP dan reputasi.
- Memperkenalkan jenis tindak pidana baru.
- Mengembangkan hubungan karakter.
- Menyediakan sumber daya tambahan.

### 3.4 Chapter Completion Rules
Chapter dapat dilanjutkan melalui salah satu dari dua kondisi:

**Condition A — Main Case Completion.** Main Case telah mencapai penyelesaian yang memenuhi syarat progres cerita.

**Condition B — 80% Case Completion.** Pemain telah menyelesaikan setidaknya 80% dari total perkara yang tersedia dalam chapter tersebut.

Formula:

```
Completion Rate = Resolved Cases / Total Chapter Cases × 100%
```

Contoh:
- Total perkara: 5.
- Perkara selesai: 4.
- Completion: 80%.
- Chapter berikutnya terbuka.

Main Case dan Side Cases sama-sama masuk perhitungan, tetapi Main Case juga memiliki jalur progres tersendiri.

Penyelesaian tidak selalu berarti memenangkan perkara. Keputusan hukum yang tepat untuk tidak melanjutkan perkara juga dapat dianggap sebagai penyelesaian yang sah.

### 3.5 Consequences
Side Cases yang ditinggalkan tetap tercatat dalam arsip. Konsekuensi dapat mencakup:
- Reputasi.
- Hubungan profesional.
- Kehilangan kesempatan memperoleh informasi.
- Perubahan perkembangan cerita.
- Hilangnya bonus tertentu.

Tidak semua perkara yang belum selesai harus menyebabkan kegagalan permainan.

## 4. CORE GAMEPLAY LOOP
Loop berikut adalah loop inti **Jaksa**. Loop **Advokat** dirancang pada Tahap 6 (§17) dan harus berbeda, bukan loop yang sama dengan label lain (lihat addendum 02).

1. Chapter Introduction.
2. Office Briefing.
3. Case Assignment.
4. Case File Review.
5. Evidence Examination.
6. Witness Interview.
7. Investigation Development.
8. Case Evaluation.
9. Prosecutorial Decision.
10. Indictment Preparation.
11. Court Proceedings.
12. Verdict Evaluation.
13. Chapter Progression.

Pemain dapat menangani beberapa perkara dalam satu chapter. Pengelolaan waktu, energi, anggaran, dan prioritas menjadi bagian gameplay.

## 5. CASE MANAGEMENT
Setiap perkara memiliki:
- Case ID.
- Case Title.
- Case Category.
- Case Difficulty.
- Case Status.
- Case Timeline.
- Suspect Profile.
- Victim Profile.
- Witness List.
- Evidence Inventory.
- Investigation History.
- Legal References.
- Case Outcome.

**Case Status**
- Assigned.
- Under Review.
- Investigation Development.
- Ready for Evaluation.
- Prosecution Preparation.
- Court Proceedings.
- Resolved.
- Closed.

Status disesuaikan dengan tahap penanganan perkara.

## 6. EVIDENCE SYSTEM

### 6.1 Evidence Attributes
Setiap bukti mempunyai:
- Evidence ID.
- Evidence Type.
- Description.
- Source.
- Reliability.
- Relevance.
- Authenticity.
- Supporting Facts.
- Contradicting Facts.
- Exculpatory Value.
- Chain of Custody.
- Legal Admissibility Status.

### 6.2 Evidence Categories
- Dokumen.
- Keterangan saksi.
- Keterangan ahli.
- Surat.
- Barang bukti fisik.
- Bukti elektronik.
- Hasil pemeriksaan forensik.

### 6.3 Evidence Board
Pemain dapat menghubungkan bukti dengan fakta, saksi, kronologi, dan dugaan.

Jenis hubungan:
- Supports.
- Contradicts.
- Corroborates.
- Weakens.
- Irrelevant.

Sistem tidak boleh menyamakan hubungan antar-bukti dengan pembuktian otomatis atas kesalahan tersangka.

## 7. INVESTIGATION SYSTEM

### 7.1 Witness Interview
Pemain dapat memilih pertanyaan berdasarkan:
- Kronologi.
- Identitas.
- Hubungan dengan tersangka.
- Pengetahuan langsung.
- Konsistensi keterangan.
- Sumber informasi.
- Konflik kepentingan.

Jawaban dapat menghasilkan informasi baru atau membuka kontradiksi.

### 7.2 Investigation Requests
Pemain dapat meminta pemeriksaan tambahan melalui mekanisme yang sesuai dengan kewenangan hukum.

Contoh:
- Pemeriksaan dokumen.
- Analisis transaksi.
- Pemeriksaan forensik.
- Keterangan ahli.
- Rekaman CCTV yang diperoleh secara sah.
- Pemeriksaan keaslian bukti elektronik.

Setiap permintaan mempunyai biaya, waktu, dan kemungkinan hasil yang berbeda.

### 7.3 Investigative Discovery System
Tidak menggunakan hint konvensional berupa tombol yang langsung mengungkap jawaban. Informasi tambahan muncul melalui perkembangan investigasi.

Jenis perkembangan:
1. New Evidence.
2. Investigation Lead.
3. Witness Update.
4. Forensic Report.
5. Contradiction Alert.
6. Legal Reference.

Sumber informasi dapat berupa:
- Staf analis.
- Jaksa senior.
- Penyidik.
- Laboratorium forensik.
- Pemeriksaan dokumen.
- Hasil permintaan pemain.

Informasi baru harus memiliki asal-usul dan relevansi yang logis. Pemain tetap harus mengevaluasi dan memutuskan apakah informasi tersebut layak digunakan.

## 8. DYNAMIC SEMI-REALISTIC DIFFICULTY

**Difficulty Levels**
1. Beginner.
2. Intermediate.
3. Advanced.
4. Expert.
5. Master.

Kesulitan berkembang berdasarkan kompleksitas perkara.

Faktor:
- Jumlah tersangka.
- Jumlah saksi.
- Kualitas bukti.
- Kontradiksi.
- Kompleksitas kronologi.
- Ketersediaan anggaran.
- Tenggat waktu.
- Keterkaitan antarperkara.

Hint tidak memberikan jawaban langsung dan tidak menghapus tingkat kesulitan. Pemain dapat mengatur bantuan tambahan jika mengalami kesulitan.

## 9. PROSECUTORIAL DECISION SYSTEM
Pemain mengevaluasi:
- Dasar tindak pidana.
- Unsur tindak pidana.
- Hubungan tersangka dengan perbuatan.
- Kecukupan alat bukti.
- Keabsahan perolehan bukti.
- Bukti yang meringankan.
- Kebutuhan pemeriksaan tambahan.

Keputusan dapat berupa:
- Melanjutkan persiapan penuntutan.
- Meminta kelengkapan.
- Mengembalikan berkas sesuai mekanisme hukum.
- Tidak melanjutkan penuntutan apabila syarat hukum tidak terpenuhi.
- Menggunakan mekanisme penyelesaian lain apabila tersedia dan memenuhi syarat.

Setiap keputusan harus memperhitungkan tahap dan kewenangan jaksa.

## 10. COURTROOM SYSTEM
Tahapan utama:
1. Persiapan.
2. Pembacaan dakwaan.
3. Pemeriksaan saksi.
4. Pemeriksaan ahli.
5. Pemeriksaan terdakwa.
6. Pengajuan dan pemeriksaan bukti.
7. Tanggapan terhadap pembelaan.
8. Penyampaian tuntutan.
9. Tahap pembelaan dan tanggapan.
10. Putusan hakim.

Pemain dapat:
- Mengajukan pertanyaan.
- Meminta klarifikasi.
- Mengidentifikasi kontradiksi.
- Mengajukan bukti.
- Menanggapi keberatan.
- Memperkuat argumentasi.

Penilaian meliputi kualitas argumentasi, relevansi bukti, kepatuhan prosedur, objektivitas, dan perilaku profesional.

*Perilaku profesional* adalah etika tindakan karakter yang dipilih pemain dalam perkara dan persidangan. Penilaian ini boleh menjadi bagian evaluasi tindakan pemain. *Perilaku profesional* berbeda dengan statistik sosial **Integritas** (§21): statistik Integritas tidak boleh langsung memengaruhi keabsahan bukti, mutu penalaran hukum, atau hasil objektif perkara.

## 11. CASE CONTENT SYSTEM

### 11.1 Case Origins
Game menggunakan pendekatan hybrid:
1. Original Fictional Cases.
2. Real-world Inspired Cases.
3. Adapted Historical Cases.

Mayoritas kasus menggunakan konteks Indonesia. Identitas karakter, organisasi, dan tempat dapat difiksikan.

Kasus yang terinspirasi peristiwa nyata harus diteliti, dibedakan antara fakta dan interpretasi, serta tidak menciptakan tuduhan baru terhadap individu nyata.

Seluruh konten perkara dan narasi harus orisinal. Chapter 1 menggunakan perkara orisinal: penipuan (Main Case), penggelapan, dan pemalsuan dokumen (Side Cases).

### 11.2 Case Categories
- Penipuan.
- Penggelapan.
- Pencurian.
- Pembunuhan.
- Penganiayaan.
- Pemalsuan dokumen.
- Korupsi.
- Tindak pidana narkotika.
- Kejahatan siber.
- Pencucian uang.
- Kekerasan seksual.
- Kejahatan terorganisasi.

Setiap kategori memiliki unsur tindak pidana, kebutuhan pembuktian, dan aturan hukum yang berbeda.

### 11.3 Multiple Outcomes
Kemungkinan hasil:
- Dakwaan terbukti.
- Dakwaan terbukti sebagian.
- Putusan bebas.
- Putusan lepas.
- Perkara tidak dapat dilanjutkan.
- Penyelesaian melalui mekanisme hukum lain.

Hasil ditentukan oleh fakta, hukum, prosedur, dan penilaian pengadilan.

## 12. CAREER & PROGRESSION SYSTEM

**Kompetensi Hukum (Legal Competencies)**
- Legal Knowledge.
- Investigation Skill.
- Analytical Reasoning.
- Courtroom Advocacy.
- Case Management.

**Statistik Sosial.** *Reputation* dan *Integrity* dari v1.1 pindah ke sistem Statistik Sosial (§21) sebagai Reputasi Profesional dan Integritas, sehingga tidak ada dua angka untuk hal yang sama. Statistik sosial terpisah dari kompetensi hukum.

**Resources**
- Energy.
- Budget.
- Time.

**Career Development**

Pemain mengalami perkembangan jabatan, pengalaman, hubungan profesional, dan kompleksitas perkara.

Progresi terbagi menjadi tiga tingkat yang terpisah (lihat §20.3 dan addendum 02):
1. Progresi profesional.
2. Pengangkatan pimpinan institusi.
3. Peluang politik nasional.

Jenjang dalam game merupakan representasi fiktif perkembangan karier, bukan pemetaan resmi jabatan ASN atau Kejaksaan.

## 13. STORY & CHARACTER SYSTEM
Cerita berjalan lintas chapter.

Elemen:
- Main Story.
- Office Politics.
- Professional Relationships.
- Character Development.
- Institutional Challenges.
- Case Connections.
- Long-term Consequences.

Pilihan pemain dapat memengaruhi hubungan karakter dan perkembangan cerita. Namun, cerita tidak boleh memaksa hasil perkara tertentu ketika keputusan pemain secara hukum menghasilkan hasil yang berbeda.

Kehidupan pribadi, hubungan, dan dinamika gender dan sosial dijabarkan di addendum 01 dan 04.

## 14. VISUAL & USER INTERFACE

**Visual Direction**

Document-based legal interface.

Inspirasi:
- Folder perkara.
- Dokumen hukum.
- Berita acara.
- Catatan pemeriksaan.
- Papan bukti.
- Stempel institusi.
- Arsip kantor.

Dokumen, lambang, dan kop surat dalam game bersifat fiktif. Tidak menggunakan logo atau segel pemerintah yang nyata.

Karakter menggunakan gaya **2D anime modern** dengan avatar berlapis (lihat addendum 01).

**Main Screens**
1. Main Menu.
2. Career Dashboard.
3. Office.
4. Chapter Overview.
5. Case Assignment.
6. Case Folder.
7. Evidence Board.
8. Interview Room.
9. Investigation Requests.
10. Indictment Builder.
11. Courtroom.
12. Verdict.
13. Career Profile.
14. Case Archive.

Main Menu Legal Noir yang sudah disetujui dipertahankan dan tidak dirombak. Welcome, akun lokal, dan Character Creator adalah **onboarding setelah pemain memilih Permainan Baru** di Main Menu (dijabarkan di addendum 01).

Isian nama di Main Menu adalah **nama awal karakter** dengan label "Nama Karakter", bukan khusus nama Jaksa. Layout visual Main Menu tidak berubah. Nama itu diteruskan otomatis ke Character Creator dan dapat diedit di sana; hanya ada **satu sumber data nama**. Kejaksaan Negeri Adikara hanya menjadi konteks institusional untuk karakter berprofesi Jaksa dan tidak ditampilkan sebagai tempat kerja karakter Advokat.

Teks "Kejaksaan Negeri Adikara" di Main Menu **dipertahankan** sebagai elemen visual dan atmosfer dunia fiktif. Teks itu bukan penetapan profesi atau institusi karakter sebelum pemain memilih profesi. Jika karakter memilih Jaksa, Kejaksaan Negeri Adikara dapat menjadi institusi tempat karakter bekerja; jika memilih Advokat, identitas institusional karakter mengikuti jalur Advokat. Desain dan layout Main Menu tidak diubah.

Alur tombol **Lanjutkan** dijabarkan di addendum 01 §3.

**Design Language**

*Main Menu — Legal Noir (disetujui).*

| Peran | Warna |
|---|---|
| Charcoal | #292923 |
| Olive | #41443A |
| Warm Beige | #E3D9C7 |
| Paper | #F4EFE4 |
| Brass (aksen) | #9C7948 |
| Burgundy | #784440 |

*In-game UI — dua tema yang disetujui.*
- **Tema awal mengikuti gender karakter:** laki-laki → **Biru Arsip**; perempuan → **Mawar Arsip**. Untuk identitas gender selain keduanya, tema awal **dipilih pemain**.
- **Biru Arsip** adalah default sementara selama belum ada pilihan atau data gender (termasuk sebelum Character Creator ada).
- Tema dapat diganti melalui Pengaturan kapan saja sejak awal permainan, dan dapat dipilih di Character Creator ketika tersedia.
- Tema disimpan **per profil karakter**, bukan secara global. Ketika pemain berganti profil, tema mengikuti profil yang aktif.
- Tema awal adalah **preferensi visual**, bukan batasan identitas atau ekspresi gender. Tema **tidak pernah dikunci**.
- Main Menu Legal Noir tidak berubah oleh tema apa pun.

*Dokumen resmi.* Dokumen resmi dan dokumen institusional selalu memakai **tampilan kertas institusional yang konsisten**, terlepas dari tema dasar maupun aksen personal karakter.

*Tema dasar dan aksen personal.* UI in-game memiliki dua lapisan terpisah:

| Lapisan | Isi | Ditentukan oleh |
|---|---|---|
| **Tema dasar** | Biru Arsip atau Mawar Arsip | Tema awal, lalu pilihan manual pemain |
| **Aksen personal** | Aksen warna, profil personal, elemen dekoratif pada UI personal | Berkembang bertahap mengikuti ekspresi karakter (addendum 04 §9) |

- Aksen personal tetap berkembang meskipun pemain memilih tema dasar secara manual.
- Perkembangan aksen **tidak pernah memaksa** pergantian tema dasar dan tidak mengunci pemain pada satu tema.
- Aksen personal tidak menyentuh UI institusional, dokumen resmi, atau Main Menu.

| Elemen | Biru Arsip | Mawar Arsip |
|---|---|---|
| Top bar | #3F4A5C | #5C4450 |
| Sidebar | #C9D3E0 | #E6CDD6 |
| Item aktif | #E1E8F1 | #F2E2E8 |
| Ruang kerja | #E8EDF3 | #F4E9EC |
| Kertas / panel | #F6F8FB | #FCF6F8 |
| Garis | #CFD8E3 | #E8D6DC |
| Teks | #1F2733 | #33242A |
| Teks sekunder | #4D5869 | #6B4F5A |
| Tombol utama | #9FB3CF | #DBAEBD |

Setiap pasangan teks dan latar harus memenuhi kontras WCAG AA (≥ 4,5:1 untuk teks biasa).

Typography:
- Serif untuk judul dan dokumen.
- Sans-serif untuk informasi dan kontrol.

## 15. TECHNICAL ARCHITECTURE

**Technology Stack**
- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- LocalStorage untuk prototipe.
- IndexedDB untuk data lokal kompleks.
- Supabase sebagai opsi cloud save.

Akun lokal tidak boleh ditampilkan sebagai autentikasi cloud.

**Architecture Modules**
- UI Layer.
- Game State Layer.
- Account & Character Profile System.
- Chapter Engine.
- Case Engine.
- Evidence Engine.
- Interview Engine.
- Investigation Engine.
- Investigative Discovery Engine.
- Legal Reasoning Engine.
- Courtroom Engine.
- Progression Engine.
- Social Stats System.
- LegalRule Registry.
- Save/Load System.

Modul ekspansi (setelah MVP 2): Opportunity Engine, Political Engine, Constitutional Engine (lihat §20).

**Data-driven Design**

Konten kasus dan chapter disimpan sebagai data terstruktur. Penambahan kasus baru tidak boleh mengharuskan perubahan besar pada core engine.

Data karakter (CharacterProfile) terpisah dari data progres permainan (SaveGame), untuk mendukung banyak profil dan slot simpanan.

Aturan hukum (syarat, ambang batas, larangan) disimpan sebagai data di LegalRule Registry, masing-masing dengan sumber, pasal, dan status verifikasi (§22).

**Utang Teknis yang Diketahui**

| ID | Ketidaksesuaian | Acuan GDD | Status |
|---|---|---|---|
| TD-01 | Tipe `Resources` di kode (`src/types/game.ts`) dan top bar masih memuat Reputasi dan Integritas sebagai sumber daya. Menurut GDD, sumber daya hanya Energi, Anggaran, dan Waktu; Reputasi Profesional dan Integritas adalah Statistik Sosial | §12, §21 | Open; ditangani pada tahap berikutnya |
| TD-02 | Main Menu masih memakai label "Nama jaksa"; GDD menetapkan label "Nama Karakter" tanpa perubahan layout visual | §14; addendum 01 §2 | Resolved |
| TD-03 | Teks "Jaksa {nama}" (kartu Lanjutkan di Main Menu, top bar) dan "Kejaksaan Negeri Adikara" (sidebar) ditampilkan tanpa melihat profesi karakter | §14; addendum 01 §1 | Partially resolved; sisa penyesuaian untuk profesi Advokat di Tahap 2 |
| TD-04 | Tombol Lanjutkan saat ini hanya melanjutkan satu simpanan, tanpa pemilihan profil dan slot | addendum 01 §3 | Resolved |
| TD-05 | Dokumen resmi (`DocumentSheet`) ikut diwarnai tema dasar karena memakai token `.ingame`; GDD menetapkan kertas institusional yang konsisten | §14 | Resolved |
| TD-06 | Tema disimpan sebagai satu preferensi global (`justice-indonesia:theme`); GDD menetapkan penyimpanan per profil karakter | §14; addendum 01 §3 | Resolved |
| TD-07 | Teks layar Pengaturan ("Tema tidak terkait dengan karakter") dan komentar `src/ui/theme.ts` ("never derived from gender") bertentangan dengan aturan tema awal berdasarkan gender | §14 | Resolved |

Utang teknis diselesaikan dalam tahap implementasi yang disetujui terpisah, bukan saat pembaruan dokumentasi.

## 16. MVP — MINIMUM VIABLE PRODUCT

### 16.1 MVP 1 — Prosecutor Vertical Slice
Target (Tahap 0–5, §17):
- 1 kota fiktif.
- 1 kantor kejaksaan.
- Akun lokal dan profil karakter.
- 1 karakter utama yang dibuat pemain.
- 1 chapter.
- 1 Main Case.
- 2 Side Cases.
- 3 kasus yang dapat dimainkan sampai selesai.
- Case Management.
- Evidence Board.
- Witness Interview.
- Investigation Requests.
- Investigative Discovery.
- Legal Evaluation.
- Prosecutorial Decision.
- Basic Courtroom.
- Career Dashboard.
- Chapter Completion (termasuk aturan 80%).
- Empat statistik sosial awal (§21).
- Save/Load.

MVP 1 dinyatakan berhasil apabila pemain Jaksa dapat menyelesaikan ketiga perkara dan membuka chapter berikutnya tanpa error yang menghalangi progres.

### 16.2 MVP 2 — Full Legal Career Simulation
MVP 1 ditambah gameplay **Advokat** yang dapat dimainkan dan berbeda dari gameplay Jaksa (Tahap 6, §17).

Game **tidak boleh dianggap lengkap** sebagai simulasi hukum dua profesi sebelum Jaksa dan Advokat sama-sama dapat dimainkan dengan gameplay yang berbeda.

## 17. DEVELOPMENT ROADMAP

**Status saat ini**
- Batch 1: selesai (commit `12c9119`).
- Batch 2 Phase 1 (design system dan AppShell): selesai, tercatat dalam commit `11131cf`.
- Tahap 0 (tema Biru Arsip dan Mawar Arsip, kertas institusional untuk dokumen resmi): implementasi dan audit selesai, menunggu commit.
- Tahap 1 (profil karakter lokal, lima slot manual dan satu autosave per profil, tema per profil, migrasi simpanan lama): implementasi dan audit selesai, menunggu commit.
- **Tahap berikutnya: Tahap 2**, yaitu Character Creator dan sistem avatar. Belum dimulai; menunggu persetujuan terpisah.

| Tahap | Isi | Batch v1.1 | Milestone |
|---|---|---|---|
| 0 | Implementasi tema Biru Arsip dan Mawar Arsip, lalu audit visual dan fungsional | Batch 2 | |
| 1 | Model data karakter, profil lokal, banyak slot simpanan, preferensi tema per profil | — | |
| 2 | Pembuat karakter: profesi, identitas gender, ekspresi awal, identitas, penampilan, avatar (berlapis, placeholder), tema awal | — | |
| 3 | Batch 2 Phase 2–6: seluruh UI permainan dengan data contoh | Batch 2 | |
| 4 | Perkara, bukti, investigasi, wawancara, dakwaan, persidangan untuk Jaksa | Batch 3–7 | |
| 5 | Cerita Bab 1, aturan 80%, empat statistik sosial awal, sumber daya | Batch 8–9 | **MVP 1** |
| 6 | Gameplay Advokat | — | **MVP 2** |
| 7 | Kehidupan pribadi: NPC, hubungan, tiga statistik sosial berikutnya, ekspresi gender, arc hak pribadi; Rute Cross-Expression (mekanik unlock, Feminisasi, Maskulinisasi, Keraguan, perkembangan aksen personal, reaksi NPC) | — | |
| 8 | Progresi profesional, lalu pengangkatan pimpinan institusi (Jaksa Agung) | — | |
| 9 | Ekspansi: peluang Menteri dan DPR, partai fiktif, pemilu, Modal Politik | — | |
| 10 | Ekspansi: sistem konstitusional (legislasi, uji materi di MK, Pasal 37) | — | |
| 11 | Ekspansi: rute Presiden | — | Endgame |
| Paralel | Riset hukum per tahap, diverifikasi sebelum implementasi | — | |

Batch v1.1 sebagai acuan:
- Batch 1 — Project Foundation.
- Batch 2 — Office & Career Dashboard.
- Batch 3 — Chapter & Case Management.
- Batch 4 — Evidence & Investigation.
- Batch 5 — Interview & Investigative Discovery.
- Batch 6 — Legal Reasoning & Prosecutorial Decisions.
- Batch 7 — Indictment & Courtroom.
- Batch 8 — Story, Characters & Chapter Progression.
- Batch 9 — Career, Economy & Resources.
- Batch 10 — Case Content Expansion.
- Batch 11 — Testing, Balancing & Release.

**Pemetaan Batch v1.1 → Tahap**

| Batch v1.1 | Tahap |
|---|---|
| Batch 1 — Project Foundation | Selesai sebelum Tahap 0 |
| Batch 2 — Office & Career Dashboard | Phase 1 (selesai, commit `11131cf`), Tahap 0 (tema), dan Tahap 3 (Phase 2–6) |
| Batch 3–7 | Tahap 4 |
| Batch 8–9 | Tahap 5 |
| Batch 10 — Case Content Expansion | Belum ditetapkan |
| Batch 11 — Testing, Balancing & Release | Belum ditetapkan |

Tahap 1, 2, dan 6–11 tidak memiliki padanan Batch di v1.1.

**Nomor Batch tidak sama dengan nomor Tahap.** Batch 10 (Case Content Expansion) berbeda dengan Tahap 10 (Sistem Konstitusional), dan Batch 11 (Testing, Balancing & Release) berbeda dengan Tahap 11 (Rute Presiden). Pekerjaan pengembangan konten kasus, testing, balancing, dan release tetap bagian dari rencana pengembangan. Pemetaan Batch 10 dan 11 ke Tahap berstatus **belum ditetapkan** sampai pembagian pekerjaannya disepakati secara eksplisit.

**Urutan ekspansi:** sistem konstitusional (Tahap 10) adalah ekspansi lanjutan dan dikerjakan **sebelum** rute Presiden (Tahap 11). Rute Presiden berada setelahnya sebagai endgame.

Setiap tahap harus memiliki target, implementasi, pengujian, dan dokumentasi. Setiap tahap dan setiap commit disetujui secara terpisah.

## 18. QUALITY ASSURANCE
- Tidak ada keputusan yang hanya bergantung pada satu skor.
- Bukti yang kuat belum tentu membuktikan seluruh unsur tindak pidana.
- Bukti yang bertentangan harus memengaruhi evaluasi.
- Informasi baru harus memiliki sumber yang logis.
- Pemain tetap memiliki kebebasan keputusan.
- Terdakwa memiliki hak dan perlindungan hukum.
- Chapter tidak boleh memaksakan satu hasil perkara.
- Semua progres harus tersimpan.
- Peraturan dan prosedur hukum harus dapat diperbarui.
- Kasus harus konsisten secara kronologis dan logis.
- Statistik sosial tidak pernah secara langsung menentukan keabsahan bukti, kualitas penalaran hukum, atau hasil objektif perkara.
- Gender, ekspresi gender, orientasi, penampilan, kepribadian, dan latar daerah tidak menentukan kompetensi profesional.
- Setiap klaim hukum memiliki status verifikasi; klaim berstatus "perlu verifikasi" tidak boleh diimplementasikan.
- Aturan permainan yang fiktif dinyatakan dengan jelas dan tidak disajikan sebagai hukum.

## 19. SUCCESS CRITERIA
JUSTICE: INDONESIA dinyatakan berhasil pada tahap **MVP 1** jika:
1. Memiliki struktur cerita chapter.
2. Memiliki Main Case dan Side Cases.
3. Chapter dapat berkembang melalui aturan progres.
4. Pemain memiliki kendali penuh atas keputusan perkara.
5. Bukti dapat dianalisis dan dihubungkan.
6. Investigative Discovery berjalan secara dinamis.
7. Proses penuntutan dan persidangan dapat dimainkan.
8. Keputusan menghasilkan konsekuensi.
9. Sistem hukum memiliki landasan yang dapat diverifikasi.
10. Seluruh progres dapat disimpan dan dilanjutkan.

Pada tahap **MVP 2**, ditambah:

11. Jaksa dan Advokat sama-sama dapat dimainkan dengan tanggung jawab, terminologi, NPC, dan progresi yang berbeda.

## 20. LAYERED ARCHITECTURE

### 20.1 Lapisan
```
LAPISAN 0  Akun & Profil Lokal ──► CharacterProfile (terpisah dari SaveGame)
LAPISAN 1  INTI HUKUM (§3–§11)
           Chapter · Main Case · Side Cases · aturan 80% · Investigative Discovery
           Case / Evidence / Interview / Investigation / Courtroom Engine
           Karier Jaksa ║ Karier Advokat   (gameplay berbeda, sistem bersama)
LAPISAN 2  KEHIDUPAN
           Statistik Sosial · NPC & Hubungan · Identitas & Ekspresi Gender · Arc Hak Pribadi
           Rute Cross-Expression (Feminisasi / Maskulinisasi, Keraguan)
LAPISAN 3  PELUANG NASIONAL (ekspansi)
           Opportunity Engine ──► Menteri (diangkat) · DPR (dipilih)
           Political Engine (partai fiktif, koalisi, pemilu) · Constitutional Engine
LAPISAN 4  ENDGAME  Rute Presiden
LINTAS     LegalRule Registry: setiap aturan punya sumber, pasal, dan status verifikasi
```

### 20.2 Profesi
Tepat dua profesi yang dapat dimainkan: **Jaksa** dan **Advokat**. Keduanya dapat berbagi data perkara dan sistem hukum tertentu, tetapi tidak boleh direduksi menjadi gameplay yang sama dengan label berbeda.

Jabatan politik dan pemerintahan bukan profesi awal. Hakim, hakim agung, dan hakim MK adalah NPC atau posisi institusi saja.

### 20.3 Tiga tingkat progresi
| Tingkat | Isi | Mekanisme |
|---|---|---|
| 1. Progresi profesional | Jenjang Jaksa; jenjang Advokat | Pengalaman, prestasi perkara, reputasi |
| 2. Pengangkatan pimpinan institusi | Jaksa Agung; untuk Advokat: pimpinan organisasi profesi atau pakar hukum nasional 🎮 | Mekanisme pengangkatan tersendiri, bukan promosi otomatis |
| 3. Peluang politik nasional | Menteri (diangkat Presiden ⚖️); anggota DPR (lewat pemilu ⚖️); rute Presiden (endgame) | Muncul dari riwayat karier; pemain boleh menolak |

**Jaksa Agung bukan promosi otomatis dari Kajati.** Rinciannya, termasuk aturan perpindahan antar tingkat, ada di addendum 02.

### 20.4 Rute Presiden
Syarat masuk adalah **aturan permainan 🎮**: karakter harus pernah menjabat **anggota DPR atau Menteri**. Ini bukan syarat konstitusi, dan game harus menyatakannya dengan jelas. Syarat hukum yang sebenarnya ⚖️ dicatat terpisah di addendum 02.

## 21. SOCIAL STATISTICS
Statistik sosial terpisah dari kompetensi hukum (§12). Skala 0–100.

| Statistik | Diperkenalkan |
|---|---|
| Reputasi Profesional | Versi awal (MVP 1) |
| Kepercayaan Publik | Versi awal (MVP 1) |
| Pengaruh Sosial | Versi awal (MVP 1) |
| Integritas | Versi awal (MVP 1) |
| Hubungan Keluarga | Tahap 7 (kehidupan pribadi) |
| Kepercayaan Diri | Tahap 7 (kehidupan pribadi) |
| Penerimaan di Tempat Kerja | Tahap 7 (kehidupan pribadi) |
| Modal Politik | Tahap 9 (ekspansi politik) |

**Integritas** menggabungkan *Integrity* (v1.1 §12) dan "Integritas Institusional" dari usulan ekspansi menjadi satu angka. **Reputasi Profesional** menggantikan *Reputation* (v1.1 §12).

| Statistik | Arti | Naik/turun karena (rancangan awal) |
|---|---|---|
| Reputasi Profesional | Penilaian kalangan hukum | Kualitas penanganan perkara, etika |
| Kepercayaan Publik | Citra di masyarakat | Perkara yang disorot media, transparansi |
| Pengaruh Sosial | Jaringan dan daya ajak | Relasi, organisasi |
| Integritas | Rekam jejak etika | Gratifikasi ditolak atau diterima, kepatuhan prosedur |
| Hubungan Keluarga | Kondisi keluarga | Peristiwa pribadi, pilihan hidup |
| Kepercayaan Diri | Ketahanan pribadi | Kemenangan kecil, dukungan, tekanan |
| Penerimaan di Tempat Kerja | Sikap rekan dan atasan | Kerja sama, konflik, sikap NPC |
| Modal Politik | Dukungan elite dan partai | Relasi partai, keberpihakan |

**Aturan tetap:**
- Statistik sosial **tidak pernah secara langsung menentukan** keabsahan bukti, kualitas penalaran hukum, atau hasil objektif perkara.
- Statistik sosial memengaruhi akses, sikap NPC, dan peluang yang muncul.
- Stat **Feminisasi**, stat **Maskulinisasi**, dan **Keraguan** karakter (addendum 04 §9–§10) bukan bagian dari delapan statistik sosial ini dan bukan kompetensi hukum. Ketiganya juga tidak memengaruhi keabsahan bukti, mutu penalaran hukum, kemampuan profesional, atau hasil objektif perkara.
- **Keraguan** dan **Kepercayaan Diri** adalah variabel terpisah. Kenaikan Kepercayaan Diri tidak otomatis mengurangi Keraguan; Kepercayaan Diri membantu karakter menghadapi situasi, bukan menghapus tekanan sosial.
- Statistik **Integritas** berbeda dengan penilaian *perilaku profesional* atas tindakan pemain (§10). Tindakan pemain dapat mengubah statistik Integritas, tetapi statistik itu sendiri tidak menentukan hasil perkara.
- Angka, pemicu, dan penyeimbangan detail ditetapkan saat implementasi tahap terkait.

## 22. MARKERS & SUPPORTING DOCUMENTS

### 22.1 Penanda
- ⚖️ **Hukum.** Klaim tentang hukum Indonesia. Wajib diverifikasi ke sumber hukum primer terkini sebelum implementasi, dan dicatat di `legal-research/`.
- 🎮 **Aturan game.** Mekanisme fiktif. Bukan klaim hukum.

### 22.2 Dokumen pendukung
| Dokumen | Isi |
|---|---|
| [addenda/01-karakter-dan-identitas.md](addenda/01-karakter-dan-identitas.md) | Akun lokal, profil, pembuat karakter, avatar 2D berlapis, model data |
| [addenda/02-karier-dan-politik.md](addenda/02-karier-dan-politik.md) | Progresi Jaksa dan Advokat, Jaksa Agung, Menteri, DPR, rute Presiden |
| [addenda/03-sistem-konstitusional.md](addenda/03-sistem-konstitusional.md) | Legislasi, uji materi, Pasal 37 UUD 1945 (ekspansi) |
| [addenda/04-gender-dan-sosial.md](addenda/04-gender-dan-sosial.md) | Identitas, ekspresi, orientasi; tantangan sosial kontekstual; arc hak pribadi; Rute Cross-Expression |
| [legal-research/README.md](legal-research/README.md) | Format catatan riset hukum, status verifikasi, daftar klaim |
| [archive/GDD-v1.1.md](archive/GDD-v1.1.md) | GDD v1.1, acuan historis |

### 22.3 Prioritas dokumen
- **GDD** adalah acuan untuk prinsip dan mekanisme inti.
- **Addendum** adalah acuan untuk detail khusus sesuai ruang lingkupnya masing-masing.
- **Konflik langsung** antara GDD dan addendum tidak diselesaikan secara otomatis. Konflik harus dilaporkan dan menunggu persetujuan.
- Klaim hukum dirujuk dengan ID tetap `LR-###` dari [legal-research/README.md](legal-research/README.md).

*END OF GDD VERSION 1.2*
