# Sistem Informasi Pohon Perkotaan Yogyakarta

Prototipe web untuk proyek Smart City **Dinas Lingkungan Hidup (DLH) Kota Yogyakarta**. Warga bisa melihat informasi pohon lewat QR dan melapor secara anonim. Petugas DLH memantau pohon, menangani laporan, dan mengelola data pohon lewat dashboard.

Dibuat dengan HTML, CSS, dan JavaScript murni. **Tanpa backend**: semua data tersimpan di browser (`localStorage`).

## Fitur

**Halaman publik (`index.html?id=PH-YOG-042`)**
- Info pohon: nama, nama Latin, status berwarna, usia, daya resapan air, jadwal pemangkasan, tingkat kesehatan, manfaat, dan riwayat pemeliharaan.
- Lapor anonim tanpa login: tulis masalah dengan kata-kata sendiri (wajib) dan ambil foto langsung dari kamera (wajib).
- Penanda progres 5 bulatan saat pohon sedang dikerjakan. Setelah selesai, halaman kembali normal.

**Halaman kawasan (`taman.html`)**
- Daftar semua pohon di kawasan (di dalam taman dan di jalan sekitar taman), dengan pencarian kode. Dipakai saat QR di pohon rusak, lewat QR di papan informasi taman.

**Dashboard petugas (`dashboard.html`)**
- Metrik pohon, peta lokasi yang bisa di-zoom dan digeser, dan notifikasi laporan terbaru.
- **Data Pohon:** peta dan tabel dalam satu halaman. Tambah, ubah, dan hapus pohon, dengan posisi pin dipilih lewat klik di peta.
- **Daftar Laporan Warga:** verifikasi, tugaskan tim, mulai pengerjaan (Survei, Pengerjaan, Pemeriksaan akhir), lalu tandai selesai.

## Cara menjalankan

Butuh browser modern. Tidak perlu instalasi apa pun.

**Dengan VS Code (disarankan)**
1. Buka folder proyek di VS Code.
2. Pasang ekstensi **Live Server**.
3. Klik kanan `index.html`, lalu pilih **Open with Live Server**.

**Atau lewat terminal** (butuh Python)
```
python -m http.server 8000
```
lalu buka `http://localhost:8000`.

> **Penting:** buka lewat `localhost` atau `127.0.0.1`, jangan klik dua kali file `.html`. Browser hanya mengizinkan kamera di alamat yang aman (`https://` atau `localhost`).

Halaman yang dipakai: `index.html?id=PH-YOG-042`, `taman.html`, dan `dashboard.html`.

## Struktur folder

```
├── index.html        halaman publik
├── taman.html        daftar pohon kawasan
├── dashboard.html    dashboard petugas DLH
├── css/style.css     gaya bersama
├── js/
│   ├── data.js       data contoh + penyimpanan localStorage
│   ├── publik.js
│   ├── taman.js
│   └── dashboard.js
├── assets/
│   ├── DLHLog.png    logo (ganti file ini untuk mengganti logo)
│   └── Profile.jpg   foto profil petugas
├── SPEC.md           spesifikasi lengkap
└── README.md
```

## Skenario uji dan demo

1. Buka `index.html?id=PH-YOG-042`, tulis laporan, ambil foto, lalu kirim.
2. Buka `dashboard.html`: laporan muncul di "Laporan Terbaru" dan lencana menu bertambah.
3. Buka **Daftar Laporan Warga**: Verifikasi, Tugaskan Tim Lapangan, Mulai Pengerjaan (pilih sub-tahap).
4. Muat ulang halaman publik: penanda 5 bulatan menunjukkan tahap sekarang.
5. Kembali ke dashboard dan klik Tandai Selesai. Halaman publik kembali normal dan riwayat bertambah.
6. Buka **Data Pohon**: tambah pohon (klik peta untuk posisi), ubah, lalu hapus. Cek `taman.html`.
7. Klik **Reset data demo** (sidebar bawah) sebelum mengulang atau sebelum presentasi.

## Data dan penyimpanan

- Data awal: 13 pohon contoh di "Taman Denggung (Alun-Alun Denggung, Sleman)" (8 di dalam taman, 5 di jalan sekitar) dan beberapa laporan contoh. Semuanya **data fiktif untuk demo**.
- Perubahan disimpan di `localStorage` browser. Tombol **Reset data demo** mengembalikan data awal.
- Jika Anda mengubah isi atau struktur data di `js/data.js`, naikkan angka `DATA_VERSION` agar data lama di browser diganti otomatis.
- Mengganti logo: timpa `assets/DLHLog.png`. Gunakan logo resmi DLH dan pastikan penggunaannya diizinkan.

## Keterbatasan yang diketahui

- **Data hanya ada di satu browser.** Laporan yang dikirim dari HP warga **tidak muncul** di dashboard di perangkat lain. Setiap perangkat punya datanya sendiri.
- Foto laporan disimpan di `localStorage` yang berkapasitas kecil (sekitar 5 MB), jadi banyak foto bisa membuat penyimpanan penuh.
- Belum ada login petugas. Dashboard bisa dibuka siapa saja yang tahu alamatnya.
- Peta berupa gambar vektor sederhana, bukan peta sungguhan.
- Menu **Jadwal Pemeliharaan** dan **Pengaturan** masih berisi "Segera hadir".
- QR asli belum dibuat. Untuk demo tersedia tombol **Simulasi Scan QR**.
- Kamera hanya bekerja di `localhost` atau `https://`. Jika kamera tidak tersedia, aplikasi memakai input foto cadangan.

## Pengembangan lanjutan

Untuk dipakai publik dan dicoba di banyak perangkat (misalnya pameran), tahap berikutnya:
1. **Backend dan database** (misalnya Supabase atau Firebase) agar laporan dan foto dari HP warga masuk ke dashboard petugas. Karena seluruh akses data lewat `window.SIPohon` di `js/data.js`, perubahan terpusat di sana, dan banyak pemanggilan perlu diubah menjadi asinkron.
2. **Login petugas** dan pembatasan jumlah kiriman laporan (anti-spam).
3. **Hosting HTTPS** (misalnya GitHub Pages untuk halaman statis) dan **QR asli** per pohon dan per papan taman yang berisi alamat situs online.
4. **Peta sungguhan** (Leaflet + OpenStreetMap) dan tampilan seluruh kota dengan pilihan kawasan.
5. Halaman Jadwal Pemeliharaan dan Pengaturan.

## Catatan

Prototipe ini dibuat untuk keperluan tugas kuliah. Data pohon, laporan, dan nama petugas bersifat contoh.
