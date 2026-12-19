# Urban Tree Management System

**Sistem Informasi Pohon Perkotaan** - prototipe aplikasi web untuk mendata pohon di ruang kota, menampilkan informasinya kepada warga lewat QR, dan menerima laporan kondisi pohon secara anonim. Dirancang dengan Kota Yogyakarta sebagai acuan (konteks Smart City, Dinas Lingkungan Hidup).

Proyek tugas kuliah Sistem Informasi. Semua data pohon, laporan, dan koordinat di dalamnya adalah **data contoh** untuk demonstrasi, bukan data resmi instansi mana pun. Kawasan contohnya diberi nama **Taman Kota D** dan tidak merujuk pada taman tertentu.

**Situs demo:** https://nauraaziffa-dev.github.io/city-tree/

## Apa yang bisa dilakukan

**Warga (tanpa login)**
- Scan QR di pohon atau papan taman, lalu melihat info pohon: jenis, foto jenis, usia, daya resapan air, jadwal pemangkasan, tingkat kesehatan, dan riwayat pemeliharaan.
- Melapor secara **anonim** dengan teks dan **foto langsung dari kamera** (bukan dari galeri).
- Menerima **satu Kode Laporan** (contoh `LP-K7M2QR-9XRTBM`) untuk mengecek progres di halaman Cek Laporan, tanpa akun.
- Melihat daftar semua pohon di kawasan lewat QR papan taman (cadangan bila QR di batang rusak).

**Petugas (dengan login)**
- Dashboard: metrik, peta (Leaflet + OpenStreetMap), dan laporan terbaru. Data diperbarui otomatis tiap 30 detik.
- Data Pohon: tambah, ubah, hapus, dan pilih posisi dengan klik di peta.
- Jenis Pohon: kelola info tiap jenis (ciri, kegunaan, perawatan, manfaat) dan foto jenis beserta kreditnya.
- Daftar Laporan Warga: verifikasi, tugaskan tim, kerjakan, selesai (dengan catatan hasil), tandai duplikat atau tidak valid, tab **Aktif** dan **Arsip**, dan pembersihan foto lama.
- Jadwal Pemeliharaan: jadwal pemangkasan dan catatan pekerjaan rutin.
- Menu Pengaturan belum dikerjakan (tampil redup, "Segera hadir").

## Cara kerja alur laporan

| Tahap | Keterangan |
|---|---|
| 1 Laporan diterima | Warga mengirim teks dan foto, lalu menerima kode laporan |
| 2 Diverifikasi | Petugas memeriksa laporan |
| 3 Ditugaskan | Petugas memilih tim lapangan |
| 4 Dikerjakan | Sub-tahap: survei, pengerjaan, pemeriksaan akhir. Status pohon menjadi "dikerjakan" |
| 5 Selesai | Petugas wajib mengisi catatan hasil. Catatan itu masuk ke Riwayat Pemeliharaan (publik) dan status pohon kembali "aman" |

Aturan penting: maksimal 3 laporan menunggu per pohon, form lapor terkunci saat pohon sedang ditangani (tahap 2-4), dan maksimal 5 laporan per pohon per jam. Laporan selesai, duplikat, atau tidak valid yang berumur lebih dari 14 hari pindah ke Arsip.

## Arsitektur

```
Browser warga / petugas
   |  HTML + CSS + JavaScript statis (GitHub Pages, HTTPS)
   |  supabase-js memakai publishable key
   v
Supabase
   - PostgreSQL + Row Level Security (aturan akses per peran)
   - Fungsi database untuk operasi warga (buat_laporan, cek_laporan_kode, dst.)
   - Auth (email + password, hanya akun petugas buatan manual)
   - Storage: foto-laporan (privat) dan foto-jenis (publik)
```

Tidak ada server sendiri. Seluruh logika yang sensitif (pembuatan kode laporan, pengecekan kode, pembatasan laporan) dijalankan di database.

## Teknologi

- HTML, CSS, dan JavaScript murni (tanpa framework)
- Supabase (`supabase-js` 2.45.4) untuk database, autentikasi, dan penyimpanan
- Leaflet 1.9.4 dan peta OpenStreetMap (atribusi OpenStreetMap tampil di peta)
- Google Fonts (Plus Jakarta Sans)

## Struktur folder

```
index.html        halaman info satu pohon (hasil scan QR pohon) dan form lapor
taman.html        daftar pohon kawasan (hasil scan QR papan taman)
cek.html          cek progres laporan dengan kode laporan
login.html        login petugas
dashboard.html    dashboard petugas
css/style.css     gaya bersama
js/
  supabase-config.js   URL proyek dan publishable key
  data.js              satu-satunya pintu akses data (window.SIPohon)
  publik.js, taman.js, cek.js, login.js, dashboard.js, progres.js
assets/           logo dan foto profil
database/         skrip SQL berurutan untuk membangun database
SPEC.md           spesifikasi teknis lengkap
```

## Menjalankan sendiri

### 1. Siapkan Supabase
1. Buat proyek di [supabase.com](https://supabase.com) (paket gratis cukup).
2. Buka **SQL Editor** dan jalankan isi folder `database/` **berurutan**, satu berkas per satu kali Run:

| Berkas | Isi |
|---|---|
| `01-skema.sql` | Tabel, aturan akses (RLS), fungsi dasar, dan bucket foto laporan |
| `02-pembaruan-alur-laporan.sql` | Status duplikat/tidak valid, catatan hasil, riwayat pohon otomatis, batas laporan per pohon |
| `03-pembaruan-kode-laporan.sql` | Kode Laporan tunggal |
| `04-pembaruan-arsip.sql` | Dukungan arsip dan penghapusan foto oleh petugas |
| `05-pembaruan-foto-jenis.sql` | Kolom dan bucket publik untuk foto jenis pohon |
| `06-data-awal.sql` | 13 pohon contoh dan riwayat contoh |
| `07-pembaruan-jenis-pohon.sql` | Menyesuaikan daftar jenis dengan hasil survei lapangan |

Skrip aman dijalankan ulang, dan urutannya jangan diubah.

### 2. Akun petugas
1. Buka **Authentication, Sign In / Providers** dan **matikan** *Allow new users to sign up*, lalu simpan.
2. Buka **Authentication, Users, Add user, Create new user**, isi email dan sandi, dan centang *Auto Confirm User*.

Semua akun yang bisa login dianggap petugas dengan akses penuh, jadi buat akun hanya untuk orang yang memang perlu.

### 3. Konfigurasi aplikasi
Salin **Project URL** dan **publishable key** dari **Project Settings, API Keys** ke `js/supabase-config.js`:
```js
window.SUPABASE_CONFIG = {
  url: "https://PROYEK-KAMU.supabase.co",
  publishableKey: "sb_publishable_..."
};
```
Publishable key aman berada di kode dan GitHub. **Secret key, `service_role`, dan password database tidak boleh** masuk ke kode, GitHub, atau chat.

### 4. Jalankan
- **Lokal:** buka folder di VS Code dan jalankan *Live Server*. Kamera hanya berfungsi lewat `localhost` atau HTTPS.
- **Online:** aktifkan GitHub Pages (Settings, Pages, branch `main`, folder root).

### 5. QR
- QR pohon berisi `https://<alamat-situs>/index.html?id=PH-YOG-042` (ganti kode pohonnya).
- QR papan taman berisi `https://<alamat-situs>/taman.html`.

QR berisi alamat lengkap situs, jadi bila alamat atau nama berkas berubah, QR harus dibuat ulang.

## Keamanan dan privasi

- Warga hanya bisa **membaca** data pohon, jenis, dan riwayat. Tabel laporan tidak bisa dibaca atau diubah langsung oleh warga.
- Laporan dibuat dan dicek lewat fungsi database. Hanya **hash** sandi laporan yang disimpan. Kode salah lima kali mengunci ID itu selama 15 menit.
- Foto laporan disimpan di bucket **privat**, hanya petugas yang bisa melihatnya (lewat tautan sementara). Foto dikompres dan dibatasi 1 MB. Form meminta pengguna menghindari wajah dan pelat nomor, dan petugas dapat menghapus foto lama.
- Laporan bersifat anonim: tidak ada nama, email, atau nomor telepon yang diminta.
- Foto jenis pohon berada di bucket publik. Cantumkan kredit foto di editor Jenis Pohon (foto sendiri, atau foto berlisensi bebas dengan lisensinya).

## Batasan yang diketahui

- Seluruh data pohon, koordinat, laporan, dan riwayat adalah **data contoh**.
- Anti-spam masih sederhana (batas per pohon dan per jam). Untuk publik penuh perlu captcha.
- Foto laporan yatim di penyimpanan (misalnya bila pohon dihapus) belum dibersihkan otomatis.
- Paket gratis Supabase menjeda proyek yang tidak dipakai sekitar 7 hari. Buka aplikasinya menjelang demo.
- Peta membutuhkan koneksi internet.
- Foto jenis yang latarnya tidak dihapus belum punya tampilan bingkai khusus.

## Pengembangan lanjutan

- Menu Pengaturan (ubah sandi, daftar tim lapangan, batas arsip).
- Daftar email petugas yang diizinkan sebagai lapisan keamanan tambahan.
- Captcha dan pembersihan otomatis foto lama lewat fungsi terjadwal.
- Tampilan seluruh kota dengan pilihan kawasan.
- Mode bingkai untuk foto jenis.

## Kredit

- Peta: © kontributor OpenStreetMap.
- Foto jenis pohon: lihat kolom kredit pada tiap jenis di dashboard.
- Informasi jenis pohon disusun dari pengetahuan botani umum dan perlu diverifikasi ke sumber terpercaya sebelum dipakai sebagai rujukan resmi.
