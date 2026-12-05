# Addendum 01 — Karakter dan Identitas
**Bagian dari:** GDD v1.2 · **Tahap roadmap:** 1–2 (model data, profil, pembuat karakter); hubungan dimainkan pada Tahap 7
**Sumber:** GDD Addendum "Character Creation & Personal Identity System", disesuaikan dengan keputusan arsitektur 2026-12-04.

Prinsip inti: pemain merasa sedang membuat dan menjalani hidup profesional hukumnya sendiri, bukan mengendalikan protagonis yang sudah ditentukan.

## 1. Profesi dan rute
Pemain memilih satu dari dua profesi (GDD §20.2):
1. **Jaksa** — mulai sebagai jaksa muda di Kejaksaan Negeri Adikara (fiktif).
2. **Advokat (Pengacara)** — mulai sebagai advokat junior di firma hukum fiktif.

Kejaksaan Negeri Adikara hanya menjadi konteks institusional untuk karakter berprofesi Jaksa. Kejaksaan Negeri Adikara tidak ditampilkan sebagai tempat kerja karakter Advokat.

**Teks di Main Menu.** Teks "Kejaksaan Negeri Adikara" di Main Menu Legal Noir dipertahankan sebagai elemen visual dan atmosfer dunia fiktif (GDD §14):
1. Teks itu bukan penetapan profesi atau institusi karakter sebelum pemain memilih profesi.
2. Jika karakter memilih Jaksa, Kejaksaan Negeri Adikara dapat menjadi institusi tempat karakter bekerja.
3. Jika karakter memilih Advokat, identitas institusional karakter mengikuti jalur Advokat (firma hukum fiktif).
4. Desain dan layout Main Menu yang sudah disetujui tidak diubah.

Gender karakter menentukan rute naratif utama: **Rute Laki-laki** atau **Rute Perempuan**. Bersama pilihan profesi, ada empat pengalaman utama: Jaksa laki-laki, Jaksa perempuan, Advokat laki-laki, Advokat perempuan.

**Sistem bersama:** investigation engine, evidence management, interview, legal reference, courtroom, chapter progression, save/load.

**Konten yang boleh berbeda per rute:** dialog karakter, interaksi NPC, peristiwa pribadi, interaksi keluarga, situasi sosial, arc romansa, peristiwa karier tertentu, adegan yang bergantung gender.

Konten yang bergantung gender harus orisinal dan tidak bergantung pada stereotip sederhana. Gender tidak menentukan kecerdasan, kompetensi, integritas, atau kemampuan profesional.

Identitas gender, ekspresi gender, dan orientasi seksual adalah atribut terpisah; lihat [04-gender-dan-sosial.md](04-gender-dan-sosial.md).

**Tema UI** (GDD §14): tema awal mengikuti gender karakter (laki-laki → Biru Arsip, perempuan → Mawar Arsip); untuk identitas gender lain, tema awal dipilih pemain. Biru Arsip adalah default sementara selama belum ada pilihan atau data gender. Tema dapat diganti melalui Pengaturan kapan saja dan dapat dipilih di Character Creator. Tema disimpan per profil karakter. Tema awal adalah preferensi visual, bukan batasan identitas atau ekspresi gender, dan tidak pernah dikunci. Aksen personal yang berkembang mengikuti ekspresi karakter terpisah dari tema dasar (addendum 04 §9).
*Catatan: addendum sumber menyebut palet Soft Institutional; palet itu sudah digantikan oleh dua tema ini.*

## 2. Alur awal pemain
Main Menu Legal Noir yang sudah disetujui **dipertahankan dan tidak dirombak**. Langkah berikut adalah **onboarding setelah pemain memilih Permainan Baru** di Main Menu.

**Nama awal dari Main Menu.** Isian nama di Main Menu berlabel "Nama Karakter" (bukan khusus nama Jaksa) dan menjadi nama awal karakter. Layout visual Main Menu tidak berubah. Nama itu diteruskan otomatis ke Character Creator dan dapat diedit di sana (§4). Hanya ada **satu sumber data nama**; Main Menu dan Character Creator tidak menyimpan nama secara terpisah.

1. Welcome Screen
2. Registrasi / Login Akun Lokal
3. Pemilihan Profesi
4. Pemilihan Gender
5. Identitas Karakter
6. Penampilan Fisik
7. Pakaian
8. Kepribadian
9. Latar Daerah
10. Pendidikan dan Latar Karier
11. Spesialisasi Hukum
12. Preferensi Hubungan
13. Tinjauan Karakter
14. Konfirmasi Karakter
15. Pengenalan Karier
16. Chapter 1

Karakter harus dikonfirmasi sebelum cerita utama dimulai. Draf karakter yang belum selesai dapat disimpan dan dilanjutkan.

## 3. Akun lokal
Versi awal memakai akun lokal tanpa layanan autentikasi jarak jauh.
- Membuat profil pemain lokal dan masuk ke profil yang ada.
- Banyak profil lokal; pemilihan profil.
- Data karakter dan progres disimpan lokal.
- Banyak slot simpanan sejauh praktis.
- Penghapusan simpanan dengan konfirmasi eksplisit.
- Preferensi tema disimpan per profil karakter. Ketika pemain berganti profil, tema mengikuti profil yang aktif.
- Mencegah penimpaan profil dan simpanan secara tidak sengaja.

Akun lokal tidak boleh ditampilkan sebagai autentikasi cloud. Arsitektur harus memungkinkan migrasi ke autentikasi backend dan cloud save tanpa menulis ulang model karakter.

**Melanjutkan permainan (tombol Lanjutkan di Main Menu)**

| Keadaan | Perilaku |
|---|---|
| Satu profil dan satu save valid | Langsung dilanjutkan |
| Beberapa profil | Pemain memilih profil terlebih dahulu |
| Profil sudah dipilih | Pemain memilih save slot milik profil tersebut |
| Profil yang dipilih hanya punya satu save valid | Boleh langsung dilanjutkan |
| Tidak ada save valid | Tampilkan keadaan kosong atau informasi yang sesuai |

Memilih Lanjutkan **tidak pernah** membuat progres baru secara otomatis.

## 4. Identitas karakter
Nama depan, nama tengah (opsional), nama belakang, gender, tanggal lahir, usia (dihitung), kewarganegaraan, kota asal, domisili saat ini. Semuanya dapat diubah sebelum konfirmasi akhir.

Nama terisi lebih dulu dari isian "Nama Karakter" di Main Menu (§2) dan dapat diedit di sini.

## 5. Penampilan fisik
- **Tubuh:** tinggi, tipe tubuh, proporsi umum.
- **Kulit:** beberapa pilihan warna kulit.
- **Wajah:** bentuk wajah, bentuk mata, warna mata, alis, hidung, bibir, ciri khas wajah.
- **Rambut:** gaya, panjang, tekstur, warna.
- **Tambahan:** kacamata, anting, rambut wajah bila relevan, bekas luka, bintik, tahi lalat, aksesori lain.

Penampilan tidak memberi keuntungan gameplay profesional secara langsung.

## 6. Pakaian
Kategori: kantor, sidang, kasual, acara formal, akhir pekan. Setiap kategori punya beberapa desain. Sebagian dapat terbuka lewat progresi karier, pencapaian, peristiwa khusus, atau cerita. Harus kompatibel dengan avatar berlapis.

## 7. Kepribadian
Sifat: Analitis, Empatik, Asertif, Diplomatis, Ambisius, Tenang, Karismatik.

Dapat memengaruhi pilihan dialog, reaksi NPC, interaksi sosial, peristiwa cerita tertentu, dan perkembangan hubungan. **Tidak menentukan hasil perkara.**

## 8. Latar daerah
Provinsi asal, kota lahir, kota tempat tumbuh, latar keluarga, bahasa daerah yang dikuasai, tradisi keluarga.

Dapat memengaruhi dialog, interaksi sosial, dan peristiwa cerita tertentu. Tidak boleh menimbulkan kerugian gameplay yang diskriminatif atau stereotip daerah.

## 9. Pendidikan dan latar profesional
Universitas, fakultas hukum, gelar, prestasi akademik, organisasi mahasiswa, pengalaman magang, pekerjaan sebelumnya, motivasi memilih karier hukum.

Dapat memengaruhi pilihan dialog dan peristiwa karier tertentu. Institusi nyata, jika dimasukkan, harus digambarkan secara akurat.

## 10. Spesialisasi hukum
**Jaksa (usulan awal):** penuntutan pidana, tindak pidana korupsi, tindak pidana ekonomi, tindak pidana narkotika, tindak pidana umum, tindak pidana khusus, kerja sama internasional.

**Advokat (usulan awal):** pembelaan pidana, hukum tata negara, hukum internasional, litigasi perdata, hukum korporasi, kekayaan intelektual, hukum pajak, hukum keluarga, hukum ketenagakerjaan. Litigasi di Mahkamah Agung diperlakukan sebagai jalur praktik lanjutan atau spesialisasi karier.

Spesialisasi dapat memengaruhi keakraban dengan jenis perkara, pilihan dialog, pengembangan profesional, dan bonus XP tertentu. **Tidak boleh langsung mengungkap jawaban perkara.** Spesialisasi sekunder dapat terbuka lewat progresi.

⚖️ Kategori spesialisasi memerlukan riset hukum lebih lanjut sebelum implementasi.

## 11. Hubungan
Tiga hal berikut **terpisah** dan tidak digabung menjadi satu atribut:

| Hal | Jenis | Keterangan |
|---|---|---|
| **Orientasi seksual** | Atribut identitas karakter | Lihat addendum 04 §1 |
| **Preferensi hubungan** | Pilihan karakter untuk jalur hubungan | Pilihan awal: tertarik pada laki-laki, tertarik pada perempuan, tertarik pada keduanya, tidak tertarik romansa. Terpisah dari gender karakter |
| **Romance aktif/nonaktif** | Pengaturan permainan | Menonaktifkan romance **tidak mengubah** identitas karakter, termasuk orientasi seksual dan preferensi hubungan |

Tahapan hubungan: perkenalan, pertemanan, kepercayaan, ketertarikan romantis, berpacaran, konflik hubungan, komitmen, pernikahan bila didukung alur cerita.

Perkembangan hubungan bersifat opsional. Preferensi romantis tidak memengaruhi kompetensi profesional, integritas, atau hasil perkara. Konten hubungan harus mencerminkan konteks lokasi fiktif dan konteks hukum Indonesia yang sudah diteliti ⚖️.

## 12. Avatar 2D berlapis
Gaya: **2D anime modern** dengan anatomi relatif realistis, wajah detail, pakaian profesional, proporsi konsisten, banyak ekspresi, potret untuk dialog. Semua karya seni orisinal atau berlisensi sah; NPC fiktif.

Lapisan: Tubuh · Warna Kulit · Wajah · Mata · Alis · Hidung · Mulut · Rambut · Pakaian · Aksesori · Ekspresi.

- Aset memakai dimensi, perataan, dan titik jangkar yang sama.
- Satu komponen dapat diganti tanpa mengganti seluruh avatar.
- Tidak membuat satu gambar utuh untuk setiap kombinasi.
- Avatar yang sama dapat tampil di banyak konteks UI.

Ekspresi awal: Netral, Senang, Sedih, Marah, Terkejut, Percaya Diri, Gugup, Serius.

Versi awal memakai **aset placeholder**. Aset final membutuhkan ilustrator.

## 13. Model data karakter
Data karakter (**CharacterProfile**) terpisah dari progres permainan (**SaveGame**) untuk mendukung banyak slot simpanan dan manajemen profil.

Kelompok data: AccountProfile, CharacterIdentity, CareerProfile, AppearanceProfile, ClothingProfile, PersonalityProfile, RegionalBackground, EducationBackground, SpecialtyProfile, RelationshipProfile, NarrativeRoute, AvatarConfiguration.

Atribut identitas gender, ekspresi gender, dan orientasi seksual mengikuti addendum 04. RelationshipProfile memuat preferensi hubungan; orientasi seksual tidak digabung ke dalamnya. Pengaturan romance aktif/nonaktif adalah pengaturan permainan, bukan bagian identitas karakter.

Stat Feminisasi, stat Maskulinisasi, dan Keraguan karakter (addendum 04 §9–§10) adalah data terpisah dari semua atribut di atas. Perubahannya tidak otomatis mengubah identitas gender.

Identitas gender, ekspresi gender, stat Feminisasi, stat Maskulinisasi, dan **penampilan aktual** karakter (AppearanceProfile, ClothingProfile, AvatarConfiguration) tetap terpisah. Ekspresi gender **tidak dipilih** di Character Creator: atributnya tetap ada di data karakter dengan nilai awal netral (belum ditentukan) dan berkembang melalui keputusan pemain mulai Tahap 7.

Preferensi tema (tema dasar) adalah preferensi per profil karakter dan terpisah dari data identitas.

## 14. Tinjauan karakter
Sebelum konfirmasi, pemain melihat potret, avatar seluruh badan, nama dan usia, gender, profesi, spesialisasi, latar daerah, pendidikan, kepribadian, dan preferensi hubungan. Tersedia aksi **Ubah** dan **Konfirmasi Karakter**. Konfirmasi akhir harus eksplisit.

## 15. Prinsip implementasi
1. Bangun model data karakter sebelum pembuat karakter lengkap.
2. Komponen UI modular dan dapat dipakai ulang.
3. Aset avatar terpisah dari logika gameplay.
4. Gameplay hukum bersama terpisah dari konten naratif per rute.
5. Pertahankan sistem simpanan yang ada selama integrasi.
6. Persistensi lokal pada rilis awal.
7. Hindari dependensi yang tidak perlu.
8. Semua perkara dan narasi orisinal.
9. Pertahankan ketentuan GDD: struktur chapter, Main Case, Side Cases, aturan 80%, Investigative Discovery.
10. Setiap fitur diimplementasikan dan diuji dalam tahap yang disetujui terpisah.

## 16. Pemetaan ke roadmap GDD §17
| Bagian addendum | Tahap |
|---|---|
| Model data karakter, akun lokal, profil, slot simpanan, preferensi tema per profil | 1 |
| Pemilihan profesi dan identitas gender, tema awal (ekspresi gender tidak dipilih; nilai awal netral), identitas, penampilan, avatar placeholder, kepribadian, latar daerah, pendidikan, spesialisasi, preferensi hubungan, tinjauan dan konfirmasi | 2 |
| Integrasi dengan Chapter 1 | 4–5 |
| Hubungan yang dapat dimainkan | 7 |
| Rute Cross-Expression dan aksen personal (addendum 04 §9–§10) | 7 |

## 17. Hal terbuka
- Tidak ada keputusan desain yang terbuka di addendum ini.
- Ketidaksesuaian kode saat ini dengan addendum ini dicatat sebagai utang teknis TD-02 sampai TD-07 di GDD §15.
