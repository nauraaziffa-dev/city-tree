# SPEC: Sistem Informasi Pohon Perkotaan Yogyakarta

Prototipe web interaktif untuk proyek Smart City, Dinas Lingkungan Hidup (DLH) Kota Yogyakarta.
Teknologi: HTML + CSS + JavaScript murni (vanilla), tanpa framework dan tanpa backend.
Semua teks tampilan berbahasa Indonesia. Data tersimpan di `localStorage` browser.

## 1. Struktur folder

- `index.html` : halaman publik (info satu pohon + lapor anonim)
- `taman.html` : halaman daftar pohon kawasan (hasil scan papan taman)
- `dashboard.html` : dashboard petugas DLH
- `css/style.css` : gaya bersama
- `js/data.js` : data contoh, aturan data, dan penyimpanan `localStorage` (objek global `window.SIPohon`)
- `js/publik.js`, `js/taman.js`, `js/dashboard.js` : logika tiap halaman
- `assets/DLHLog.png` : logo DLH (ganti file ini untuk mengganti logo di semua halaman)
- `assets/Profile.jpg` : foto profil petugas di dashboard (ditampilkan bulat)
- `SPEC.md`, `README.md`

## 2. Data (js/data.js)

- Kawasan contoh: "Taman Malioboro". 13 pohon contoh: PH-YOG-001 s.d. PH-YOG-012 dan PH-YOG-042 (Mahoni, pohon utama).
- Sebaran: sekitar 8 pohon bertipe `taman` (di dalam taman) dan 5 bertipe `jalan` (di jalan sekitar taman).
- Field pohon: `id`, `nama`, `namaLatin`, `taman`, `x`, `y` (posisi pin dalam persen pada peta), `lokasiTipe` (`taman` | `jalan`), `usia`, `resapanAir {tingkat, liter}`, `jadwalPangkas`, `kesehatan` (0-100), `status`, `riwayat[]`.
- Status pohon: `aman`, `perhatian`, `kritis`, `dikerjakan`.
- Field laporan: `id`, `idPohon`, `deskripsi` (teks bebas), `foto` (wajib, data URL), `waktu`, `tahap` (1-5), `subTahap`, `tim`. Tidak ada field kategori.
- Tim lapangan: Tim Pemangkasan A, Tim Pemangkasan B, Tim Survei & Perawatan.
- Data awal dimuat dari `data.js` lalu disimpan di `localStorage`. `DATA_VERSION` dinaikkan setiap struktur atau isi data awal berubah, sehingga data lama otomatis diganti.
- Tombol "Reset data demo" di dashboard mengembalikan data awal.

## 3. Alur perawatan

Tahap: 1 Laporan diterima, 2 Diverifikasi, 3 Ditugaskan, 4 Dikerjakan, 5 Selesai.
- Tahap 3: petugas memilih tim lapangan.
- Tahap 4: petugas memilih sub-tahap (Survei, Pengerjaan, Pemeriksaan akhir).
- Tahap 5: laporan ditutup, status pohon kembali `aman`, riwayat pemeliharaan bertambah satu entri.
- Halaman publik membaca data yang sama sehingga perubahan dari dashboard terlihat setelah halaman dimuat ulang.

## 4. Halaman publik (index.html?id=PH-YOG-042)

Kode pohon diambil dari parameter `?id=`. Tanpa `?id=` atau kode tidak ada, tampil pesan ramah "Pohon tidak ditemukan" dengan tautan ke `taman.html` dan "Lihat contoh: PH-YOG-042".

Isi, dari atas:
1. Header: logo + "Sistem Informasi Pohon Perkotaan", penanda "Kota Yogyakarta".
2. Kartu pohon: ID, nama, nama Latin, badge status (hijau Sehat & Aman, kuning Perlu Perhatian, merah Kondisi Kritis, biru Sedang Dikerjakan). Jika ada laporan berjalan, di bawah nama tampil penanda progres 5 bulatan (Laporan, Verifikasi, Ditugaskan, Dikerjakan, Selesai) dengan teks tahap sekarang dan perkiraan selesai. Tanpa laporan berjalan, penanda tidak tampil.
3. Grid statistik 2x2: Estimasi Usia, Daya Resapan Air, Jadwal Pemangkasan, Tingkat Kesehatan.
4. Accordion: "Manfaat bagi mikro-iklim jalan" dan "Riwayat Pemeliharaan".
5. Lapor anonim:
   - Normal: kolom teks "Ceritakan masalah pada pohon ini" (wajib, 10-500 karakter, ada penghitung) dan tombol "Ambil Foto" (wajib).
   - Foto harus diambil langsung dari kamera lewat `getUserMedia` (kamera belakang lebih dulu), dengan tombol Jepret, Foto Ulang, dan Pakai Foto Ini. Foto diperkecil (lebar maks 1280 px, JPEG kualitas 0,7). Jika kamera tidak tersedia atau izin ditolak, tampil pesan jelas dan cadangan `<input type="file" accept="image/*" capture="environment">`.
   - Validasi: pesan error di bawah kolom bermasalah. Setelah terkirim: pesan sukses dan penanda progres muncul.
   - Saat pohon sedang dikerjakan: form diganti pesan "Laporan Anda sedang ditangani. Halaman ini akan kembali normal setelah perawatan selesai."
6. Footer: "Dinas Lingkungan Hidup Kota Yogyakarta - Smart Environment Initiative".
7. Tombol "Simulasi Scan QR": meminta kode pohon lalu membuka halaman yang sesuai.

## 5. Halaman kawasan (taman.html)

Dibuka saat warga scan QR papan informasi di taman (cadangan bila QR di batang pohon rusak).
- Kartu hijau tua: "Kawasan [Nama Taman]", "Kawasan ini sudah menerapkan Smart City", jumlah total pohon dan yang sedang dikerjakan.
- Kolom cari kode pohon (filter langsung).
- Semua pohon tampil dalam dua bagian dari `lokasiTipe`: "Di dalam taman (n)" dan "Di jalan sekitar taman (n)". Ketuk satu baris membuka `index.html?id=<kode>`.
- Teks bantuan: "QR di pohon rusak atau tidak terbaca? Pilih kode pohon dari daftar ini." Tombol Simulasi Scan QR tersedia.

## 6. Dashboard DLH (dashboard.html)

Sidebar: Dashboard, Data Pohon, Daftar Laporan Warga (lencana jumlah laporan baru), Jadwal Pemeliharaan, Pengaturan. Jadwal Pemeliharaan dan Pengaturan menampilkan "Segera hadir". Tombol "Reset data demo" ada di bawah sidebar.

Top bar: cari ID pohon (menyorot dan men-zoom pin), tanggal lengkap dengan jam berjalan tiap detik (WIB, 24 jam), foto profil bulat dan nama petugas dengan "Zone 1 - Malioboro/Gondomanan".

**Dashboard (halaman utama):** 4 kartu metrik dari data (Total Pohon, Kondisi Aman, Perlu Perhatian, Laporan Warga Baru); peta "Peta Lokasi Pohon - Kawasan [Nama Taman]"; panel "Laporan Terbaru" berbentuk notifikasi ringkas (3-5 laporan, titik penanda, cuplikan satu baris, "Anonim (x menit lalu)", tanpa tombol aksi) dengan tombol "Lihat semua laporan".

**Peta:** gambar vektor SVG (bukan Leaflet). Pin berwarna sesuai status, klik pin membuka detail pohon. Zoom 1x-4x lewat tombol + dan -, tombol "Reset tampilan", roda mouse, geser (drag), dan pinch di layar sentuh. Ukuran pin konstan saat zoom, label ID muncul pada zoom 2x ke atas.

**Data Pohon (menu sidebar):** satu halaman berisi peta (komponen peta yang sama, dipindahkan dari Dashboard) di atas dan tabel seluruh pohon di bawahnya.
- Tabel: kode, nama, nama Latin, lokasi, status (pil berwarna), kesehatan, aksi Ubah dan Hapus. Ada kolom cari (kode/nama), filter status, filter lokasi, dan tombol "Tambah Pohon".
- Klik baris menyorot dan men-zoom pin; klik pin menyorot barisnya.
- Form Tambah/Ubah (panel di kanan, non-modal agar peta tetap bisa diklik): nama (wajib), nama Latin, usia, daya resapan air (tingkat + liter/hari), jadwal pemangkasan, kesehatan 0-100 (wajib), status, lokasi (`taman`/`jalan`). Posisi pin dipilih dengan klik pada peta. Kode dibuat otomatis berurutan dan tidak boleh kembar. Judul tetap di atas, isi bisa digulir, tombol Simpan/Batal selalu terlihat.
- Hapus memakai konfirmasi dan peringatan bila pohon punya laporan (laporan ikut terhapus).
- Setelah tambah, ubah, atau hapus: tabel, peta, metrik, dan `taman.html` langsung ikut berubah.

**Daftar Laporan Warga:** daftar lengkap laporan dengan tombol aksi per laporan: Tinjau Detail (deskripsi lengkap dan foto), Verifikasi (1 ke 2), Tugaskan Tim Lapangan (2 ke 3, pilih tim), Mulai Pengerjaan dengan sub-tahap (3 ke 4), Tandai Selesai (4 ke 5). Tombol yang tidak sesuai tahap dinonaktifkan. Semua perubahan memperbarui metrik, peta, dan daftar tanpa memuat ulang halaman.

## 7. Desain

- Gaya minimalis, bersih, kartu sudut membulat, jarak lega, seperti aplikasi layanan publik (bukan futuristik, tanpa gradasi mencolok).
- Warna: hijau sage `#2D5A27`, hijau hutan gelap `#1B3B1A`, latar `#F8F9FA`, teks `#212529`. Dashboard: garis `#E5E7EB`, latar `#F3F4F6`.
- Badge: hijau `#E3F1E0` (teks `#1B3B1A`), kuning `#FFF3D1` (teks `#7A4B00`), merah `#FDE8E6` (teks `#9B1C1C`), biru `#E1EDF8` (teks `#1F4E79`).
- Font Plus Jakarta Sans (Google Fonts), fallback system-ui.
- Halaman publik dan kawasan mobile-first (nyaman di 390 px). Dashboard responsif sampai tablet.
- Aksesibel: kontras cukup, tombol minimal 44 px, label pada input, urutan Tab masuk akal.

## 8. Aturan kode

- Kode rapi, komentar singkat berbahasa Indonesia, fungsi kecil, tanpa duplikasi.
- Tanpa library eksternal kecuali Google Fonts.
- Tangani kondisi kosong dan error (kode pohon tidak ditemukan, `localStorage` kosong atau penuh).
- Akses data hanya lewat `window.SIPohon` agar mudah diganti ke backend nanti.

## 9. Selesai jika

Alur ini berjalan tanpa error: warga lapor di `index.html` (teks + foto kamera), laporan muncul di dashboard, petugas verifikasi, tugaskan, dan kerjakan, penanda bulatan di halaman publik ikut berubah, petugas tandai selesai, halaman publik kembali normal dan riwayat bertambah. Tambah, ubah, dan hapus pohon di menu Data Pohon juga berjalan, dan "Reset data demo" mengembalikan 13 pohon awal.

## 10. Pengembangan lanjutan (belum dikerjakan)

- Backend dan database (misalnya Supabase atau Firebase) agar laporan dari perangkat warga muncul di dashboard petugas, termasuk penyimpanan foto di server.
- Login petugas, pembatasan kiriman laporan (anti-spam), dan hosting HTTPS.
- QR asli per pohon dan per papan taman (berisi alamat situs yang sudah online).
- Peta sungguhan (Leaflet + OpenStreetMap), tampilan seluruh kota dengan pilihan kawasan.
- Halaman Jadwal Pemeliharaan dan Pengaturan.
