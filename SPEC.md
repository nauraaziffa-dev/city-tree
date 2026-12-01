# SPEC: Sistem Informasi Pohon Perkotaan Yogyakarta

Aplikasi web untuk proyek Smart City, Dinas Lingkungan Hidup (DLH) Kota Yogyakarta.
Warga scan QR di pohon atau papan taman, melihat info pohon, dan melapor secara anonim. Petugas DLH memantau pohon, menangani laporan, dan mengelola data lewat dashboard.
Semua teks tampilan berbahasa Indonesia.

Teknologi: HTML + CSS + JavaScript murni (tanpa framework). Backend: Supabase (database, login petugas, penyimpanan foto). Hosting: GitHub Pages (HTTPS).

## 0. Status dan cara membaca dokumen ini

- **[ADA]** = sudah berjalan di prototipe lokal (data di `localStorage`).
- **[BARU]** = akan dikerjakan bertahap, satu tahap per prompt.
- Skema database ada di `supabase-skema.sql` dan `supabase-pembaruan-1.sql` (jalankan berurutan). Jangan mengubah struktur tabel dari kode; ubah lewat file SQL.
- Saat ini aplikasi **belum tersambung** ke Supabase. Selama belum, data tetap dari `localStorage`.

## 1. Struktur folder

[ADA]
- `index.html` : halaman publik (info satu pohon + lapor anonim)
- `taman.html` : halaman daftar pohon kawasan (hasil scan papan taman)
- `dashboard.html` : dashboard petugas DLH
- `css/style.css` : gaya bersama
- `js/data.js` : objek global `window.SIPohon` (satu-satunya pintu akses data)
- `js/publik.js`, `js/taman.js`, `js/dashboard.js` : logika tiap halaman
- `assets/DLHLog.png` : logo DLH (ganti file ini untuk mengganti logo di semua halaman)
- `assets/Profile.jpg` : foto profil petugas di dashboard (ditampilkan bulat)
- `SPEC.md`, `README.md`, `supabase-skema.sql`

[BARU]
- `cek.html` : cek progres laporan (Kode Laporan tunggal)
- `login.html` : login petugas untuk dashboard
- `js/supabase-config.js` : URL proyek dan **publishable key** Supabase
- `supabase-pembaruan-1.sql`
- `js/pohon3d.js` : tampilan pohon 3D (Three.js)

Nama `taman.html` sengaja tidak diganti. Di tampilan, istilahnya "Kawasan", bukan "Taman" (mencakup pohon di jalan sekitar taman).

## 2. Aturan kode

- Kode rapi, komentar singkat berbahasa Indonesia, fungsi kecil, tanpa duplikasi.
- Library eksternal yang **diizinkan**: Google Fonts, `supabase-js`, Leaflet (+ OpenStreetMap), Three.js. Semua dimuat dari CDN dengan versi yang dipin (bukan `latest`). Selain itu tidak boleh.
- Akses data hanya lewat `window.SIPohon`. Setelah migrasi ke Supabase, fungsinya menjadi asinkron (mengembalikan Promise) dan `localStorage` tidak dipakai lagi untuk data.
- Nama field di kode memakai camelCase (`lokasiTipe`), di database snake_case (`lokasi_tipe`). Pemetaan dilakukan di `data.js`, bukan di halaman.
- Tangani kondisi kosong, loading, dan error (jaringan putus, kode pohon tidak ditemukan, pesan error dari database ditampilkan ramah).
- **Keamanan (wajib):**
  - Hanya **publishable key** Supabase yang boleh ada di kode dan GitHub.
  - **Secret key, `service_role`, dan password database tidak boleh** muncul di kode, GitHub, chat, atau prompt OpenCode.
  - Pendaftaran bebas Supabase Auth dimatikan. Akun petugas dibuat manual satu per satu. Semua akun yang bisa login dianggap petugas.
  - Jangan menulis kode yang menampilkan atau menyimpan kode laporan secara permanen. Kode lengkap hanya ditampilkan sekali dari hasil `buat_laporan`.

## 3. Data

### 3.1 Tabel Supabase [BARU, skema sudah ada]

- `jenis_pohon`: info per jenis (nama, nama_latin, asal, ciri, kegunaan, perawatan, manfaat_lingkungan, `bentuk_tajuk`: bulat | kerucut | melebar | payung).
- `pohon`: id `PH-YOG-nnn`, jenis_id, kawasan, lokasi_tipe (`taman` | `jalan`), lat, lng, usia, resapan_tingkat, resapan_liter, jadwal_pangkas, kesehatan (0-100), status (`aman` | `perhatian` | `kritis` | `dikerjakan`).
- `riwayat_pohon` (publik): tanggal, keterangan, oleh, `jenis_pekerjaan`, `sumber` (`laporan` | `manual`), `laporan_id`.
- `laporan` (hanya petugas yang bisa membaca langsung): kode, kode_lengkap, pohon_id, deskripsi (10-500), foto_path, tahap (1-5), sub_tahap, tim, catatan_pelapor, perkiraan_selesai, `status` (`aktif` | `duplikat` | `tidak_valid`), `alasan_status`, `laporan_utama_id`, `catatan_hasil`. Kode lengkap berbentuk `LP-XXXXXX-XXXXXX` dan menjadi satu-satunya kunci akses publik.
- `riwayat_laporan`: jejak tahap tiap laporan.

### 3.2 Fungsi database yang dipanggil dari halaman publik [BARU]

Dipanggil lewat `supabase.rpc(...)`. Warga tidak pernah membaca tabel `laporan` langsung.
- `buat_laporan(p_pohon_id, p_deskripsi, p_foto_path)` mengembalikan `{kode_lengkap}` (sekali saja), contoh `LP-K7M2QR-9XRTBM`.
- `cek_laporan_kode(p_kode_lengkap)` mengembalikan `{ok, ...}`; gagal berisi `alasan`: `salah` | `terkunci` (5 kali salah = kunci 15 menit).
- `progres_pohon(p_pohon_id)` mengembalikan tahap berjalan atau `null`.
- `status_form_lapor(p_pohon_id)` mengembalikan `{terbuka, alasan, menunggu}`; `alasan`: `null` | `sedang_ditangani` | `penuh`.

### 3.3 Data lokal [ADA]

- Kawasan contoh: "Taman Denggung (Alun-Alun Denggung, Sleman)", 13 pohon: PH-YOG-001 s.d. PH-YOG-012 dan PH-YOG-042 (Mahoni, pohon utama). Sekitar 8 bertipe `taman`, 5 bertipe `jalan`.
- Tim lapangan contoh: Tim Pemangkasan A, Tim Pemangkasan B, Tim Survei & Perawatan.
- `DATA_VERSION` dinaikkan setiap struktur atau isi data awal berubah. Tombol "Reset data demo" mengembalikan data awal. Keduanya dihapus saat migrasi ke Supabase selesai.

## 4. Alur perawatan dan kebijakan laporan

Tahap: 1 Laporan diterima, 2 Diverifikasi, 3 Ditugaskan, 4 Dikerjakan, 5 Selesai.
- Tahap 3: petugas memilih tim lapangan.
- Tahap 4: petugas memilih sub-tahap (Survei, Pengerjaan, Pemeriksaan akhir). Status pohon menjadi `dikerjakan`.
- Tahap 5: petugas **wajib mengetik catatan hasil** (min. 5, maks. 300 karakter). Status pohon kembali `aman` dan riwayat pohon (publik) bertambah otomatis dari catatan itu, bukan dari teks pelapor.
- Semua ini dilakukan otomatis oleh pemicu database. Frontend cukup mengubah baris `laporan`.

**Laporan kedua pada pohon yang sama:**
- Tidak ada laporan berjalan: form aktif.
- Tahap 1: form tetap aktif, maksimal 3 laporan menunggu per pohon (lebih dari itu: form diganti pesan bahwa laporan sudah cukup dan sedang menunggu).
- Tahap 2-4: form nonaktif; tampil penanda progres dan pesan "Laporan Anda sedang ditangani. Halaman ini akan kembali normal setelah perawatan selesai."
- Selesai: form aktif lagi.
- Gunakan `status_form_lapor` untuk menentukan tampilan form; jangan menghitung sendiri di frontend.

**Status laporan oleh petugas:**
- `duplikat`: boleh memilih laporan utama (laporan aktif lain di pohon yang sama). Akun pelapor duplikat lalu mengikuti progres laporan utama.
- `tidak_valid`: wajib mengisi alasan (min. 5 karakter), dibaca pelapor di halaman Cek Laporan.
- Laporan duplikat/tidak valid tidak bisa dinaikkan tahapnya.

## 5. Halaman publik (index.html?id=PH-YOG-042)

Kode pohon diambil dari `?id=`.
- **Tanpa `?id=`**: tampil sambutan ramah (judul, teks "Scan QR pada pohon", tombol "Lihat daftar pohon"), bukan error.
- **`?id=` diisi kode yang tidak ada**: pesan "Pohon tidak ditemukan" dengan tautan ke `taman.html`.

Isi, dari atas:
1. Header: logo + "Sistem Informasi Pohon Perkotaan", penanda "Kota Yogyakarta". Header biasa ikut tergulir. Tombol **Cek Laporan** di pojok, membuka `cek.html`.
2. Kartu pohon: ID, nama, nama Latin, badge status. Jika ada laporan berjalan, di bawah nama tampil penanda progres 5 bulatan yang dihubungkan garis (Laporan, Verifikasi, Ditugaskan, Dikerjakan, Selesai) dengan teks tahap dan perkiraan selesai. Tanpa laporan berjalan, penanda tidak tampil.
3. **[BARU] Pohon 3D low-poly sederhana** (Three.js), bentuk dasar divariasikan per jenis lewat `bentuk_tajuk`. Bisa diputar dengan geser. Bila perangkat tidak mendukung WebGL, tampilkan gambar/ikon cadangan.
4. Grid statistik 2x2: Estimasi Usia, Daya Resapan Air, Jadwal Pemangkasan, Tingkat Kesehatan.
5. **[BARU] Info jenis pohon** dari tabel `jenis_pohon`: jenis, kegunaan, deskripsi (ciri, perawatan, asal).
6. Accordion: "Manfaat bagi mikro-iklim jalan" dan "Riwayat Pemeliharaan" (dari `riwayat_pohon`).
7. Lapor anonim:
   - Kolom teks "Ceritakan masalah pada pohon ini" (wajib, 10-500 karakter, ada penghitung) dan tombol "Ambil Foto" (wajib).
   - Foto **harus diambil langsung dari kamera**, bukan galeri, lewat `getUserMedia` (kamera belakang lebih dulu), dengan tombol Jepret, Foto Ulang, dan Pakai Foto Ini. Foto diperkecil (lebar maks 1280 px, JPEG kualitas 0,7; batas server 1 MB). Cadangan bila kamera tidak tersedia: `<input type="file" accept="image/*" capture="environment">` dengan pesan yang jelas. Kamera hanya bisa di `localhost` atau HTTPS.
   - **[BARU] Peringatan privasi** di dekat tombol foto: hindari memotret wajah orang dan pelat nomor kendaraan.
   - Urutan kirim [BARU]: unggah foto ke bucket `foto-laporan` lalu panggil `buat_laporan` dengan path fotonya.
   - Layar sukses: tampilkan **satu Kode Laporan lengkap sekali saja** (monospace, dikelompokkan jelas), dengan peringatan "Simpan kode ini. Siapa pun yang memegang kode bisa melihat status laporan, dan kode tidak bisa dipulihkan.", tombol **Salin kode**, **Salin tautan**, dan **Bagikan** (hanya bila `navigator.share` didukung). Tautan dibuat dengan `new URL("cek.html#kode=" + kode_lengkap, location.href).href` (tautan LENGKAP, memakai `#`, bukan `?`).
   - Validasi: pesan error di bawah kolom bermasalah.
8. Footer: "Dinas Lingkungan Hidup Kota Yogyakarta - Smart Environment Initiative".
9. Tombol "Simulasi Scan QR": hanya alat demo, **dihapus di versi final** setelah QR asli ada.

**Penanda oval melayang [BARU]:** satu oval kecil (sekitar 40 px) yang muncul setelah bagian aslinya keluar layar saat menggulir. `index.html`: ID dan nama pohon + badge status. `taman.html`: logo kecil + kolom cari. Bukan dua bar penuh.

## 6. Halaman Cek Laporan (cek.html) [BARU]

- Form **Kode Laporan** tunggal (placeholder `LP-XXXXXX-XXXXXX`). Huruf diubah otomatis ke kapital; tanda hubung dan spasi boleh ada atau tidak. Bila alamat memuat `#kode=...` (dari tombol Salin tautan/Bagikan), kolom diisi dan pengecekan langsung dijalankan. Kode tidak disimpan di `localStorage` dan tidak ditulis ke console.
- Hasil: deskripsi laporan sendiri, penanda progres 5 bulatan, perkiraan selesai, catatan petugas, riwayat tahap bertanggal. Jika `tidak_valid`: tampilkan alasan. Jika `digabung`: tampilkan keterangan "Laporan Anda digabung dengan laporan lain di pohon yang sama" dan ikuti progres laporan utama.
- Pesan `salah`: "ID atau sandi tidak cocok" (pesan lama dipertahankan). Pesan `terkunci`: "Terlalu banyak percobaan, coba lagi 15 menit lagi".
- Kode lengkap yang hilang tidak bisa dipulihkan (konsekuensi laporan anonim). Jelaskan ini dengan ramah.
- Foto laporan **tidak** ditampilkan di halaman ini; hanya petugas yang bisa melihatnya.

## 7. Halaman kawasan (taman.html)

Dibuka saat warga scan QR papan informasi di taman (cadangan bila QR di batang pohon rusak).
- Kartu hijau tua: "Kawasan [Nama Kawasan]", "Kawasan ini sudah menerapkan Smart City", jumlah total pohon dan yang sedang dikerjakan.
- Kolom cari kode pohon (filter langsung).
- Pohon tampil dalam dua bagian dari `lokasiTipe`: "Di dalam taman (n)" dan "Di jalan sekitar taman (n)". Ketuk satu baris membuka `index.html?id=<kode>`.
- Teks bantuan: "QR di pohon rusak atau tidak terbaca? Pilih kode pohon dari daftar ini."
- Tombol Cek Laporan di pojok [BARU]. Tombol Simulasi Scan QR (hanya demo).

## 8. Dashboard DLH (dashboard.html)

**Login [BARU]:** dashboard hanya bisa dibuka setelah login (Supabase Auth, email + sandi) lewat `login.html`. Belum login = diarahkan ke `login.html`. Ada tombol Keluar. Tidak ada pendaftaran.

Sidebar: Dashboard, Data Pohon, Daftar Laporan Warga (lencana jumlah laporan baru), **Jadwal Pemeliharaan**, Pengaturan ("Segera hadir"). Tombol "Reset data demo" hanya selama masa prototipe lokal.

**Sidebar oval [BARU]:** sidebar bisa mengecil menjadi oval melayang berisi logo dan kembali penuh saat kursor diarahkan. Di layar sentuh (tanpa hover) sediakan tombol ketuk.

Top bar: cari ID pohon (menyorot dan men-zoom pin), tanggal lengkap dengan jam berjalan tiap detik (WIB, 24 jam), foto profil bulat dan nama petugas dengan "Zone 1 - Alun-Alun Denggung, Sleman".

**Dashboard (halaman utama) [ADA, dianggap final]:** 4 kartu metrik (Total Pohon, Kondisi Aman, Perlu Perhatian, Laporan Warga Baru); peta; panel "Laporan Terbaru" berbentuk notifikasi ringkas (3-5 laporan, titik penanda, cuplikan satu baris, "Anonim (x menit lalu)", tanpa tombol aksi) dengan tombol "Lihat semua laporan". Detail ada di Daftar Laporan Warga.

**Peta:**
- [ADA] Peta vektor SVG dengan zoom 1x-4x (tombol + dan -, Reset tampilan, roda mouse, drag, pinch).
- [BARU] Diganti **Leaflet + OpenStreetMap** dengan koordinat nyata (`lat`, `lng`) di Dashboard dan Data Pohon. Pin berwarna sesuai status, klik pin membuka detail pohon, atribusi OpenStreetMap wajib tampil. Butuh internet saat demo. Peta tunggal dipakai bergantian antar halaman (komponen yang sama).

**Data Pohon:** peta di atas, tabel seluruh pohon di bawah.
- Tabel: kode, nama, nama Latin, lokasi, status (pil berwarna), kesehatan, aksi Ubah dan Hapus. Kolom cari, filter status, filter lokasi, tombol "Tambah Pohon" (ada di atas tabel).
- Klik baris menyorot pin; klik pin menyorot barisnya.
- Form Tambah/Ubah (panel kanan, non-modal agar peta tetap bisa diklik): jenis pohon (pilih dari `jenis_pohon`), usia, daya resapan air (tingkat + liter/hari), jadwal pemangkasan, kesehatan 0-100, status, lokasi (`taman`/`jalan`). Posisi pin dipilih dengan klik pada peta. Kode dibuat otomatis berurutan, tidak boleh kembar. Judul tetap di atas, isi bisa digulir, tombol Simpan/Batal selalu terlihat.
- Hapus memakai konfirmasi dan peringatan bila pohon punya laporan (laporan ikut terhapus).
- **[BARU] Info jenis pohon yang bisa diedit:** petugas dapat menambah dan mengubah data `jenis_pohon` (nama, nama Latin, asal, ciri, kegunaan, perawatan, manfaat lingkungan, bentuk tajuk). Isi teks harus diverifikasi ke sumber terpercaya oleh pengisinya.

**Daftar Laporan Warga:** daftar lengkap dengan aksi per laporan: Tinjau Detail (deskripsi lengkap dan foto), Verifikasi (1 ke 2), Tugaskan Tim Lapangan (2 ke 3, pilih tim), Mulai Pengerjaan dengan sub-tahap (3 ke 4), Tandai Selesai (4 ke 5, **wajib mengisi catatan hasil**), Tandai Duplikat (pilih laporan utama, opsional), Tandai Tidak Valid (wajib alasan). Tombol yang tidak sesuai tahap dinonaktifkan. Foto diambil lewat URL bertanda tangan sementara (bucket privat). Setiap perubahan memperbarui metrik, peta, dan daftar tanpa memuat ulang halaman.

**Jadwal Pemeliharaan [BARU]:** menu ini diaktifkan untuk dua hal:
1. Jadwal ke depan: pohon mana yang dipangkas dan kapan (kolom `jadwal_pangkas`).
2. Catatan pekerjaan rutin (manual): petugas memilih pohon, jenis pekerjaan, tanggal, dan catatan. Disimpan ke `riwayat_pohon` dengan `sumber = 'manual'` dan tampil di halaman publik.
Pekerjaan dari laporan warga tidak diisi manual; terisi otomatis saat laporan Selesai.

## 9. Desain dan animasi

- Gaya minimalis, bersih, kartu sudut membulat, jarak lega, seperti aplikasi layanan publik (bukan futuristik, tanpa gradasi mencolok).
- Warna: hijau sage `#2D5A27`, hijau hutan `#1B3B1A`, latar `#F8F9FA`, teks `#212529`. Dashboard: garis `#E5E7EB`, latar `#F3F4F6`.
- Badge: hijau `#E3F1E0` (teks `#1B3B1A`), kuning `#FFF3D1` (teks `#7A4B00`), merah `#FDE8E6` (teks `#9B1C1C`), biru `#E1EDF8` (teks `#1F4E79`).
- Font Plus Jakarta Sans (Google Fonts), fallback system-ui.
- Halaman publik dan kawasan mobile-first (nyaman di 390 px). Dashboard responsif sampai tablet.
- Aksesibel: kontras cukup, tombol minimal 44 px, label pada input, urutan Tab masuk akal.
- **[BARU] Animasi:** fade-in halus saat halaman dibuka dan skeleton loading saat data dimuat. Wajib menghormati pengaturan "kurangi gerakan" (`prefers-reduced-motion`). Splash logo singkat boleh, hanya di dashboard.

## 10. Selesai jika

1. Warga membuka `index.html?id=...` dari HP **mana pun**, melapor dengan teks + foto kamera, lalu menerima satu Kode Laporan lengkap.
2. Laporan muncul di dashboard petugas pada **perangkat lain** (data tersinkron lewat Supabase).
3. Petugas login, memverifikasi, menugaskan, mengerjakan, lalu menandai selesai dengan catatan hasil.
4. Penanda bulatan di halaman publik ikut berubah; saat selesai, halaman kembali normal dan riwayat pohon bertambah.
5. Pelapor mengecek progres di `cek.html` dengan Kode Laporan tunggal (bisa otomatis dari tautan `#kode=...`).
6. Tambah, ubah, hapus pohon dan jenis pohon di dashboard berjalan; peta Leaflet menampilkan pin sesuai koordinat.
7. QR asli per pohon (`index.html?id=KODE`) dan per papan (`taman.html`) membuka halaman yang benar dari alamat situs online.

## 11. Pengembangan lanjutan (di luar target pameran)

- Captcha untuk anti-spam publik penuh; pembersihan foto yatim di penyimpanan.
- Tampilan seluruh kota dengan pilihan kawasan.
- Halaman Pengaturan.
- Catatan operasional: paket gratis Supabase menjeda proyek yang sepi sekitar 7 hari, jadi gunakan aplikasi menjelang pameran agar tidak terjeda.
