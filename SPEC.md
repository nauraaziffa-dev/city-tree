# SPEC: Urban Tree Management System (Sistem Informasi Pohon Perkotaan)

Spesifikasi teknis aplikasi sesuai kondisi saat ini. Untuk ringkasan dan cara menjalankan, lihat `README.md`.

## 1. Tujuan dan lingkup

Prototipe web untuk mendata pohon di ruang kota. Warga memindai QR di pohon atau papan taman, melihat info pohon, dan melapor kondisi pohon secara anonim. Petugas memantau pohon, memproses laporan, dan mengelola data lewat dashboard. Acuan konteks: Kota Yogyakarta (Smart City, Dinas Lingkungan Hidup).

- Kawasan contoh: **Taman Kota D**. Nama ini bersifat contoh dan tidak merujuk pada taman tertentu.
- Seluruh data pohon, koordinat, laporan, dan riwayat adalah **data contoh**.
- Semua teks tampilan berbahasa Indonesia.
- Di luar lingkup: pembayaran, akun warga, notifikasi push, aplikasi mobile native.

## 2. Arsitektur

- **Frontend:** HTML, CSS, dan JavaScript murni (tanpa framework), dihosting di GitHub Pages (HTTPS).
- **Backend:** Supabase: PostgreSQL dengan Row Level Security, fungsi database, Auth (email + password), dan Storage.
- **Library eksternal yang diizinkan** (versi dipin, dimuat dari CDN): `supabase-js` 2.45.4, Leaflet 1.9.4, dan Google Fonts. Tidak ada library lain.
- **Satu pintu data:** halaman mengakses data hanya lewat `window.SIPohon` (`js/data.js`). Pemetaan camelCase (kode) ke snake_case (database) dilakukan di sana, bukan di halaman.
- Peran: `anon` (warga, tanpa login) dan `authenticated` (petugas).

### Struktur folder
```
index.html, taman.html, cek.html, login.html, dashboard.html
css/style.css
js/supabase-config.js, data.js, publik.js, taman.js, cek.js, login.js, dashboard.js, progres.js
assets/DLHLog.png, assets/Profile.jpg
database/01 sampai 07 (*.sql)
SPEC.md, README.md
```

## 3. Halaman

### 3.1 Halaman pohon (`index.html?id=KODE`)
- Tanpa `?id=`: kartu sambutan (judul, teks "Scan QR pada pohon", tombol "Lihat daftar pohon" dan "Cek Laporan"), bukan pesan error.
- Kode tidak ada: pesan "Pohon tidak ditemukan" dengan tautan ke `taman.html`.
- Kartu pohon: kode, nama jenis, nama Latin, badge status (Sehat dan Aman, Perlu Perhatian, Kondisi Kritis, Sedang Dikerjakan), dan **foto jenis** di sisi kanan (siluet pohon sesuai bentuk tajuk bila foto belum ada) beserta kredit foto bila ada.
- Penanda progres 5 bulatan (Laporan, Verifikasi, Ditugaskan, Dikerjakan, Selesai) bila ada laporan berjalan.
- Grid statistik 2x2 beraksen ikon: estimasi usia, daya resapan air, jadwal pemangkasan (dengan "dalam N hari" atau "terlambat N hari"), dan tingkat kesehatan (warna mengikuti nilai).
- Accordion: info jenis pohon (ciri, kegunaan, perawatan, asal), manfaat lingkungan, dan Riwayat Pemeliharaan. Penanda berupa panah: bawah saat tertutup, atas saat terbuka.
- Form lapor anonim: teks bebas (wajib, 10-500 karakter, ada penghitung) dan foto **langsung dari kamera** (`getUserMedia`, kamera belakang lebih dulu; Jepret, Ulangi, Gunakan Foto). Foto diperkecil (sisi terpanjang maks 1280 px, JPEG) dan harus di bawah 1 MB. Cadangan `<input type="file" capture>` hanya muncul bila kamera tidak tersedia atau izin ditolak. Ada pengingat menghindari wajah dan pelat nomor.
- Status form ditentukan oleh `status_form_lapor`: terbuka, atau diganti pesan "sedang ditangani" atau "sudah ada beberapa laporan menunggu".
- Layar sukses: **satu Kode Laporan** (contoh `LP-K7M2QR-9XRTBM`), tombol Salin kode, Salin tautan (alamat lengkap `.../cek.html#kode=...`), dan Bagikan bila perangkat mendukung. Peringatan: kode tidak bisa dipulihkan dan siapa pun yang memegang kode bisa melihat status laporan.
- Penanda oval melayang saat halaman digulir (kode, nama, dan status), bagian header tetap ikut tergulir.
- Tombol "Cek Laporan" di bilah aksi. Footer: "Dinas Lingkungan Hidup Kota Yogyakarta - Smart Environment Initiative".

### 3.2 Halaman kawasan (`taman.html`)
- Kartu hijau tua: nama kawasan (dari data), jumlah total pohon, dan jumlah yang sedang dikerjakan.
- Kolom cari kode pohon (filter langsung). Pohon dalam dua bagian dari `lokasi_tipe`: "Di dalam taman (n)" dan "Di jalan sekitar taman (n)". Ketuk satu baris membuka `index.html?id=KODE`.
- Teks bantuan: "QR di pohon rusak atau tidak terbaca? Pilih kode pohon dari daftar ini."
- Penanda oval melayang berisi logo dan kolom cari yang sinkron dengan kolom cari utama.

### 3.3 Cek Laporan (`cek.html`)
- **Satu** kolom "Kode Laporan". Huruf kapital otomatis, tanda hubung dan spasi opsional, dan kode kecil juga diterima. Bila alamat memuat `#kode=...`, kolom terisi dan langsung dicek.
- Hasil: deskripsi, penanda progres 5 bulatan, perkiraan selesai, catatan petugas, dan riwayat tahap bertanggal (WIB). Laporan tidak valid menampilkan alasan, dan laporan duplikat menampilkan keterangan digabung serta mengikuti progres laporan utama.
- Pesan: kode tidak cocok, dan "terlalu banyak percobaan" saat terkunci 15 menit.
- Foto laporan tidak ditampilkan di halaman ini. Kode tidak disimpan di penyimpanan browser maupun ditulis ke konsol.

### 3.4 Login (`login.html`)
Email (berlabel "Username") dan password dengan tombol mata, tanpa pendaftaran dan tanpa lupa sandi. Gagal login: "Username atau password salah." Dashboard hanya terbuka bila ada sesi, kalau tidak diarahkan ke login.

### 3.5 Dashboard (`dashboard.html`)
- **Sidebar:** satu oval tunggal berisi logo, tujuh menu, dan Keluar. Melebar sebagai lapisan di atas konten (hover, fokus keyboard, atau ketukan di layar sentuh) dan tidak menggeser isi halaman. Di HP hanya oval yang tampil.
- **Top bar:** pencarian ID pohon, tanggal dan jam berjalan (WIB), dan chip petugas.
- **Dashboard:** 4 kartu metrik beraksen ikon (Total Pohon, Kondisi Aman, Perlu Perhatian, Laporan Warga Baru), peta, dan panel Laporan Terbaru berbentuk notifikasi ringkas. Metrik dan panel hanya menghitung laporan Aktif.
- **Peta:** Leaflet dan OpenStreetMap dengan koordinat nyata. Pin berwarna sesuai status, label ID tampil pada zoom besar, dan atribusi OpenStreetMap wajib tampil. Satu komponen peta dipakai bergantian antara Dashboard dan Data Pohon.
- **Data Pohon:** peta dan tabel (cari, filter status dan lokasi). Tambah, Ubah, dan Hapus lewat panel samping; posisi dipilih dengan klik di peta; kode dibuat berurutan (`PH-YOG-nnn`). Hapus meminta konfirmasi dan memperingatkan jumlah laporan yang ikut terhapus.
- **Jenis Pohon:** tabel jenis (nama, nama Latin, bentuk tajuk, jumlah pohon pemakai, foto) dengan tambah, ubah, hapus. Jenis yang masih dipakai tidak bisa dihapus. Form memuat ciri, kegunaan, perawatan, manfaat, bentuk tajuk, dan **foto jenis** (diperkecil otomatis, maks 800 px dan 400 KB, PNG/WebP/JPEG) beserta kolom kredit.
- **Daftar Laporan Warga:** tab **Aktif** dan **Arsip**. Aksi: Tinjau Detail (foto lewat tautan sementara), Verifikasi, Tugaskan Tim, Mulai Pengerjaan (dengan sub-tahap), Tandai Selesai (catatan hasil wajib), Tandai Duplikat (laporan utama opsional), Tandai Tidak Valid (alasan wajib), serta catatan untuk pelapor dan perkiraan selesai. Tombol yang tidak sesuai tahap dinonaktifkan.
- **Arsip:** laporan Selesai, Duplikat, atau Tidak Valid yang lebih tua dari 14 hari (`HARI_ARSIP`). Petugas dapat menghapus foto (`Hapus foto`), menghapus laporan (konfirmasi permanen), dan membersihkan foto yang lebih tua dari 30 hari (`HARI_FOTO`).
- **Jadwal Pemeliharaan:** jadwal pemangkasan per pohon (Terlambat, Bulan ini, Mendatang, Belum dijadwalkan) dan catatan pekerjaan rutin (manual) yang tampil di Riwayat Pemeliharaan publik.
- **Pengaturan:** belum dikerjakan (menu redup, "Segera hadir").
- Data diperbarui otomatis tiap 30 detik hanya saat tab terlihat, tanpa menutup dialog atau mereset zoom peta.

## 4. Model data (Supabase)

| Tabel | Isi utama |
|---|---|
| `jenis_pohon` | nama, nama_latin, asal, ciri, kegunaan, perawatan, manfaat_lingkungan, bentuk_tajuk (bulat, kerucut, melebar, payung), foto_path, foto_kredit |
| `pohon` | id `PH-YOG-nnn`, jenis_id, kawasan, lokasi_tipe (taman atau jalan), lat, lng, usia, resapan_tingkat dan resapan_liter, jadwal_pangkas, kesehatan (0-100), status (aman, perhatian, kritis, dikerjakan) |
| `riwayat_pohon` | pohon_id, tanggal, keterangan, oleh, jenis_pekerjaan, sumber (laporan atau manual), laporan_id |
| `laporan` | kode, sandi_hash, pohon_id, deskripsi (10-500), foto_path, tahap (1-5), sub_tahap, tim, catatan_pelapor, perkiraan_selesai, status (aktif, duplikat, tidak_valid), alasan_status, laporan_utama_id, catatan_hasil, foto_dihapus_pada |
| `riwayat_laporan` | laporan_id, tahap, keterangan, waktu (jejak tahap per laporan) |
| `percobaan_cek` | pembatas percobaan salah, hanya dipakai fungsi database |

Bucket Storage: `foto-laporan` (**privat**, maks 1 MB, JPEG) dan `foto-jenis` (**publik**, maks 400 KB, PNG/WebP/JPEG).

## 5. Fungsi dan pemicu database

| Nama | Fungsi |
|---|---|
| `buat_laporan(pohon_id, deskripsi, foto_path)` | Membuat laporan dan mengembalikan kode (sekali). Hanya hash sandi yang disimpan |
| `cek_laporan_kode(kode_lengkap)` | Mengecek laporan dengan satu kode. Memakai `cek_laporan(kode, sandi)` yang membatasi percobaan salah |
| `progres_pohon(pohon_id)` | Tahap berjalan untuk halaman pohon, tanpa isi laporan |
| `status_form_lapor(pohon_id)` | Menentukan form lapor terbuka atau tidak (`sedang_ditangani`, `penuh`) |
| `catat_perubahan_tahap` (pemicu) | Mencatat riwayat tahap dan status, memvalidasi laporan utama, mengubah status pohon, dan mengisi riwayat pohon saat selesai |

Kode laporan: `LP-` + 6 karakter ID + `-` + 6 karakter sandi (huruf dan angka yang mudah dibaca, tanpa I, L, O, 0, 1).

## 6. Aturan bisnis

- **Tahap:** 1 Laporan diterima, 2 Diverifikasi, 3 Ditugaskan (pilih tim), 4 Dikerjakan (sub-tahap: survei, pengerjaan, pemeriksaan akhir), 5 Selesai.
- Tahap 4: status pohon menjadi `dikerjakan`. Tahap 5: **catatan hasil wajib** (5-300 karakter), riwayat pohon (publik) bertambah dari catatan itu, dan status pohon kembali `aman`.
- **Laporan pada pohon yang sama:** tahap 1 boleh sampai 3 laporan menunggu; tahap 2-4 form terkunci; selesai membuka form lagi. Maksimal 5 laporan per pohon per jam.
- **Duplikat** dan **tidak valid** hanya untuk laporan yang belum diproses; keduanya tidak bisa dinaikkan tahapnya. Alasan wajib untuk tidak valid. Laporan duplikat mengikuti progres laporan utama di halaman cek.
- **Kode salah lima kali** mengunci ID itu selama 15 menit.
- **Arsip:** pemisahan tampilan berdasarkan waktu pembaruan terakhir, tidak mengubah data. Penghapusan laporan dan foto hanya dilakukan petugas dengan konfirmasi.

## 7. Keamanan

- Row Level Security aktif di semua tabel. Warga hanya membaca `jenis_pohon`, `pohon`, dan `riwayat_pohon`. Tabel `laporan`, `riwayat_laporan`, dan `percobaan_cek` tidak dapat diakses warga secara langsung.
- Warga hanya berinteraksi dengan laporan lewat fungsi database. Foto laporan hanya dapat dibaca petugas.
- Pendaftaran bebas Supabase Auth dimatikan, akun petugas dibuat manual, dan semua akun yang login dianggap petugas.
- Hanya **publishable key** yang boleh ada di kode dan GitHub. **Secret key, `service_role`, dan password database tidak boleh** muncul di kode, GitHub, atau chat.
- Sandi laporan tidak disimpan di browser, tidak masuk URL (kode memakai bagian `#`), dan tidak ditulis ke konsol.

## 8. Desain dan aksesibilitas

- Gaya minimalis seperti aplikasi layanan publik: kartu bersudut membulat, jarak lega, tanpa gradasi mencolok. Palet berpusat pada hijau sage; semua warna diatur lewat variabel di `:root` pada `css/style.css`.
- Font bawaan Plus Jakarta Sans (diatur lewat variabel `--font`, fallback `system-ui`).
- Halaman publik dan kawasan mobile-first (nyaman di 390 px). Dashboard responsif sampai tablet dan HP.
- Skeleton loading dan animasi masuk halus; animasi dimatikan bila pengguna memilih "kurangi gerakan" (`prefers-reduced-motion`).
- Tombol dan area ketuk minimal 44 px, input berlabel, dan elemen ikon memiliki `aria-label`.

## 9. Aturan kode

- Kode rapi, komentar singkat berbahasa Indonesia, fungsi kecil, tanpa duplikasi.
- Akses data hanya lewat `window.SIPohon`.
- Tangani kondisi kosong, loading, dan error dengan pesan ramah (jaringan putus, kode tidak ditemukan, pesan error database).
- Perubahan struktur database dilakukan lewat skrip di `database/`, bukan dari kode aplikasi.

## 10. Kriteria selesai

1. Warga membuka halaman pohon dari QR di HP mana pun, melapor dengan teks dan foto kamera, dan menerima Kode Laporan.
2. Laporan muncul di dashboard petugas pada perangkat lain dalam sekitar 30 detik.
3. Petugas login lalu memproses laporan dari Verifikasi sampai Selesai dengan catatan hasil.
4. Penanda progres di halaman pohon dan halaman cek ikut berubah; setelah selesai halaman pohon kembali normal dan riwayat bertambah.
5. Pelapor mengecek progres dengan satu kode.
6. Tambah, ubah, dan hapus pohon dan jenis berjalan, dan peta menampilkan pin sesuai koordinat.
7. QR pohon dan papan membuka halaman yang benar dari alamat situs online.

## 11. Pengembangan lanjutan

- Menu Pengaturan (ubah sandi, daftar tim, batas arsip).
- Daftar email petugas yang diizinkan, captcha, dan pembersihan foto otomatis lewat fungsi terjadwal.
- Mode bingkai untuk foto jenis yang latarnya tidak dihapus.
- Tampilan seluruh kota dengan pilihan kawasan.
