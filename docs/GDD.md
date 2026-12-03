# JUSTICE: INDONESIA
## Game Design Document — Version 1.1

- **Genre:** Legal Investigation, Prosecutorial Simulation, Story-driven Strategy
- **Platform:** Web Browser / Desktop
- **Bahasa:** Bahasa Indonesia
- **Setting:** Indonesia dengan institusi dan kota fiktif
- **Career:** Prosecutor
- **Visual:** Document-based
- **Game Mode:** Single-player
- **Difficulty:** Dynamic Semi-Realistic
- **Development Status:** Pre-production / GDD v1.1

## 1. GAME OVERVIEW

### 1.1 High Concept
JUSTICE: INDONESIA adalah game simulasi profesi jaksa yang menggabungkan investigasi hukum, analisis bukti, pengambilan keputusan, penuntutan, dan perkembangan cerita berbasis chapter.

Pemain berperan sebagai seorang jaksa yang memiliki identitas dan perkembangan karakter sendiri. Namun, seluruh keputusan dalam menangani perkara berada di tangan pemain.

Pemain tidak sekadar mengikuti cerita, tetapi secara aktif menentukan bagaimana perkara ditangani, bukti diperiksa, saksi diwawancarai, dan keputusan penuntutan diambil.

### 1.2 Core Experience
- Menjalankan profesi jaksa.
- Mengelola beberapa perkara secara bersamaan.
- Menganalisis dokumen dan bukti.
- Melakukan wawancara dan pemeriksaan.
- Mengidentifikasi kontradiksi.
- Meminta kelengkapan berkas.
- Menentukan kelayakan penuntutan.
- Menyusun dakwaan.
- Menghadapi persidangan.
- Mengembangkan karier.
- Mengikuti cerita utama yang berkelanjutan.

### 1.3 Design Pillars
1. Evidence Over Assumption.
2. Independent Player Decisions.
3. Legal Reasoning.
4. Procedural Accuracy.
5. Meaningful Consequences.
6. Story-driven Progression.
7. Multiple Case Outcomes.

## 2. PLAYER CHARACTER & WORLD

### 2.1 Setting
Permainan berlatar di Indonesia. Kota awal: Kota Adikara, sebuah kota fiktif.

Institusi:
- Kejaksaan Negeri Adikara.
- Kepolisian Resor Adikara.
- Pengadilan Negeri Adikara.
- Laboratorium Forensik.
- Institusi pendukung lainnya.

### 2.2 Character System
Pemain memiliki karakter utama dengan:
- Nama.
- Jabatan.
- Riwayat pendidikan.
- Riwayat pekerjaan.
- Pengalaman.
- Reputasi.
- Integritas.
- Kemampuan profesional.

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

Penilaian meliputi kualitas argumentasi, relevansi bukti, kepatuhan prosedur, objektivitas, dan integritas.

## 11. CASE CONTENT SYSTEM

### 11.1 Case Origins
Game menggunakan pendekatan hybrid:
1. Original Fictional Cases.
2. Real-world Inspired Cases.
3. Adapted Historical Cases.

Mayoritas kasus menggunakan konteks Indonesia. Identitas karakter, organisasi, dan tempat dapat difiksikan.

Kasus yang terinspirasi peristiwa nyata harus diteliti, dibedakan antara fakta dan interpretasi, serta tidak menciptakan tuduhan baru terhadap individu nyata.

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

**Attributes**
- Legal Knowledge.
- Investigation Skill.
- Analytical Reasoning.
- Courtroom Advocacy.
- Case Management.
- Integrity.
- Reputation.

**Resources**
- Energy.
- Budget.
- Time.
- Reputation.
- Integrity.

**Career Development**

Pemain mengalami perkembangan jabatan, pengalaman, hubungan profesional, dan kompleksitas perkara.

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

**Design Language**

Colors:
- Dark Navy.
- Charcoal.
- Warm Beige.
- Muted Gold.
- Paper White.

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

**Architecture Modules**
- UI Layer.
- Game State Layer.
- Chapter Engine.
- Case Engine.
- Evidence Engine.
- Interview Engine.
- Investigation Engine.
- Investigative Discovery Engine.
- Legal Reasoning Engine.
- Courtroom Engine.
- Progression Engine.
- Save/Load System.

**Data-driven Design**

Konten kasus dan chapter disimpan sebagai data terstruktur. Penambahan kasus baru tidak boleh mengharuskan perubahan besar pada core engine.

## 16. MVP — MINIMUM VIABLE PRODUCT
Target awal:
- 1 kota fiktif.
- 1 kantor kejaksaan.
- 1 karakter utama.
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
- Chapter Completion.
- Save/Load.

MVP dinyatakan berhasil apabila pemain dapat menyelesaikan ketiga perkara dan membuka chapter berikutnya tanpa error yang menghalangi progres.

## 17. DEVELOPMENT ROADMAP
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

Setiap batch harus memiliki target, implementasi, pengujian, dan dokumentasi.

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

## 19. SUCCESS CRITERIA
JUSTICE: INDONESIA dinyatakan berhasil pada tahap MVP jika:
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

*END OF GDD VERSION 1.1*
