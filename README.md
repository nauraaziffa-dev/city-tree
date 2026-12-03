# Sistem Informasi Pohon Perkotaan Yogyakarta

Prototipe web interaktif untuk proyek Smart City, Dinas Lingkungan Hidup Kota Yogyakarta. Aplikasi ini menampilkan informasi pohon, laporan warga anonim, dan dashboard petugas DLH dalam satu kawasan contoh, yaitu **Kawasan Taman Malioboro** (pohon di dalam taman dan di jalan sekitar).

Dibuat dengan HTML, CSS, dan JavaScript murni (vanilla). Tidak memakai framework, backend, maupun library peta. Data demo disimpan di `localStorage` browser.

## Progres

**Progres: Hal 1 selesai, Hal 2 selesai, Hal 3 selesai (termasuk tabel Data Pohon di dashboard).**

- Penamaan tampilan memakai "Kawasan" karena daftar mencakup pohon di dalam taman dan di jalan sekitar. Nama file `taman.html` dan nilai `lokasiTipe` (`taman`/`jalan`) tidak diubah.
- Data demo memakai `DATA_VERSION` 2 dan otomatis dimuat ulang dari `data.js` bila versi di `localStorage` berbeda.
- 13 pohon tersebar: 8 pohon di dalam Taman Malioboro dan 5 pohon di jalan sekeliling taman. Setiap pohon memiliki `lokasiTipe` (`taman` atau `jalan`).
- `taman.html` menampilkan **semua** pohon dalam dua bagian: "Di dalam taman (n)" dan "Di jalan sekitar taman (n)", dihitung otomatis dari `lokasiTipe`. Setiap pohon tetap dapat dibuka lewat `index.html?id=<kode>` dan dicari di dashboard.
- Peta SVG dapat di-zoom (1x–4x) dan digeser memakai tombol `+`/`-`/`Reset tampilan`, roda mouse, drag, atau pinch dua jari. Ukuran pin tetap, label ID muncul mulai zoom 2x, dan pencarian ID memusatkan peta ke pin.
- Dashboard petugas dapat menambah, mengubah, dan menghapus data pohon. Kode pohon dibuat otomatis berurutan, posisi pin dipilih dengan klik di peta, dan penghapusan memakai konfirmasi (disertai peringatan bila pohon masih punya laporan).
- Di bawah peta dashboard terdapat kartu **Data Pohon**: satu tabel seluruh pohon dengan kolom cari (kode/nama), filter status, filter lokasi, dan tombol Tambah Pohon. Klik baris menyorot dan memusatkan pin; klik pin menyorot barisnya. Tambah dan Ubah memakai dialog form yang sama (dibuka non-modal agar peta tetap bisa diklik untuk memilih pin).

## Menjalankan

1. Buka `index.html` langsung di browser, atau jalankan server statis sederhana dari folder ini:
   ```bash
   python -m http.server 8000
   ```
   lalu buka `http://localhost:8000`.
2. Halaman publik: `index.html?id=PH-YOG-042`.
3. Daftar pohon satu kawasan: `taman.html`.
4. Dashboard petugas: `dashboard.html`.

## Cara menguji

1. Buka `dashboard.html`, klik **Reset data demo**, lalu pastikan 13 pin tersebar: 8 di dalam area taman dan 5 di jalan sekeliling.
2. Uji zoom: klik `+` sampai batas 4x dan `-` sampai 1x, gunakan roda mouse di atas peta, drag untuk menggeser, dan cubit dua jari pada layar sentuh. Klik **Reset tampilan** untuk kembali ke 1x.
3. Pada zoom 2x ke atas, label ID pohon muncul. Klik salah satu pin untuk membuka panel detail (label "Kawasan" menampilkan nama kawasan).
4. Cari `PH-YOG-008` (pohon jalan) di kolom pencarian dashboard: peta harus memusatkan dan men-zoom ke pin tersebut, lalu panel detail terbuka.
5. Buka `taman.html`: kartu hijau berjudul "Kawasan Taman Malioboro", lalu dua bagian "Di dalam taman (8)" dan "Di jalan sekitar taman (5)" dengan total 13 pohon. Cari `PH-YOG-008` di kolom pencarian: pohon jalan itu harus muncul. Buka `index.html?id=PH-YOG-042` dan `index.html?id=PH-YOG-008`: keduanya harus menampilkan detail pohon, bukan pesan "Pohon tidak ditemukan".
6. **Tabel Data Pohon.** Di bawah peta, kartu **Data Pohon** menampilkan 13 baris dengan kolom kode, nama, nama Latin, lokasi (Di dalam taman / Di jalan sekitar taman), status (pil berwarna), tingkat kesehatan, dan aksi Ubah/Hapus. Ketik `PH-YOG-008` di kolom cari: tabel hanya menampilkan pohon itu. Kosongkan cari, lalu pilih filter **Lokasi = Di jalan sekitar taman**: tersisa 5 baris. Pilih filter **Status = Perlu Perhatian** dan pastikan baris sesuai. Klik salah satu baris: baris tersorot dan peta memusatkan/men-zoom ke pin pohon itu. Klik pin pohon lain di peta: baris pohon tersebut ikut tersorot di tabel. (Pada layar sempit, tabel dapat digeser horizontal.)
7. **Tambah Pohon.** Klik **Tambah Pohon** (di kepala dashboard atau di atas tabel). Isi minimal Nama (mis. "Pohon Uji") dan Tingkat kesehatan (mis. 80). Perhatikan kolom Kode terisi otomatis (`PH-YOG-043`) dan tidak bisa diubah. Klik pada peta untuk memilih posisi pin (muncul penanda pin sementara; peta tetap bisa di-zoom/geser karena dialog bersifat non-modal). Pilih Lokasi (`taman`/`jalan`), lalu klik **Simpan Pohon**: baris baru muncul di tabel, jumlah pohon dan metrik naik menjadi 14, pin baru muncul, dan panel detailnya terbuka.
8. **Validasi.** Klik **Tambah Pohon** lagi, biarkan Nama kosong dan isi kesehatan `150`, lalu **Simpan Pohon**: muncul pesan error pada kolom Nama dan Kesehatan dan data tidak tersimpan. Tutup dengan **Batal** (atau tombol Esc).
9. **Ubah & Hapus.** Cari `PH-YOG-043` di tabel, klik barisnya, lalu **Ubah**: ubah Nama dan Kesehatan, simpan, dan pastikan nilai di tabel berubah sedangkan kode tetap. Klik **Hapus**: muncul dialog konfirmasi; klik **Hapus Pohon** dan jumlah kembali 13.
10. **Peringatan laporan.** Cari `PH-YOG-003` (punya laporan `LAP-001`), klik **Hapus**: dialog menampilkan peringatan bahwa laporan warga ikut terhapus. Klik **Batal** agar data tidak berubah.
11. **Reset.** Klik **Reset data demo**: kembali ke 13 pohon dan 4 laporan, form tertutup, kolom cari dan filter dikosongkan, dan peta menampilkan 13 pin. Pohon baru (`PH-YOG-043`) juga dapat dibuka lewat `index.html?id=PH-YOG-043` dan tampil di `taman.html` pada bagian sesuai `lokasiTipe`.

## Halaman

- `index.html` — info satu pohon, riwayat pemeliharaan, progres laporan, dan form lapor anonim.
- `taman.html` — daftar pohon dalam satu kawasan (di dalam taman dan di jalan sekitar), pencarian kode, dan simulasi scan QR.
- `dashboard.html` — metrik, peta SVG satu kawasan, notifikasi laporan terbaru, menu Daftar Laporan Warga, dan kartu **Data Pohon** (tabel + cari/filter + kelola tambah/ubah/hapus).
- `css/style.css` — seluruh gaya tampilan.
- `js/data.js` — data contoh dan fungsi baca/tulis `localStorage`.
- `js/publik.js`, `js/taman.js`, `js/dashboard.js` — logika tiap halaman.
- `SPEC.md` — spesifikasi produk dan perilaku tiap halaman.

## Fitur utama

- Peta vektor SVG dengan area taman berlabel dan 13 pin pohon berwarna sesuai status (8 di dalam area taman, 5 di jalan sekeliling).
- Zoom dan geser peta tanpa library: tombol `+`/`-`, `Reset tampilan`, roda mouse, drag, dan pinch dua jari pada layar sentuh. Rentang zoom 1x–4x, ukuran pin tetap, label ID tampil pada zoom 2x ke atas.
- Pencarian ID pohon yang menyorot pin di peta dan memusatkan/men-zoom peta ke pin tersebut.
- Panel notifikasi "Laporan Terbaru": titik merah untuk laporan belum diverifikasi, titik kuning untuk yang sudah diproses.
- Alur penanganan laporan: Verifikasi → Tugaskan Tim Lapangan → Mulai Pengerjaan → Tandai Selesai.
- Detail laporan dengan deskripsi lengkap dan foto.
- Kelola data pohon dari dashboard: tambah pohon (form lengkap, kode otomatis berurutan, posisi pin dipilih lewat klik di peta), ubah data pohon, dan hapus pohon dengan dialog konfirmasi. Penghapusan pohon yang masih punya laporan menampilkan peringatan lebih dulu.
- Kartu **Data Pohon** di bawah peta: tabel seluruh pohon (kode, nama, nama Latin, lokasi, status, tingkat kesehatan, aksi) dengan kolom cari (kode/nama), filter status, filter lokasi, dan tombol Tambah Pohon. Klik baris menyorot dan memusatkan pin, klik pin menyorot barisnya, dan tabel dapat digeser horizontal di layar sempit.
- Data demo dapat direset dari sidebar dashboard (kembali ke 13 pohon dan 4 laporan).

## Pengembangan lanjutan

- **Tampilan seluruh kota**: perluas peta agar mencakup banyak taman dan ruas jalan di Kota Yogyakarta, dengan filter wilayah, status pohon, dan laporan. Metrik serta daftar pohon dapat diagregasi per kecamatan.
- **Pilihan taman**: tambahkan pemilih taman (dropdown atau daftar) sehingga petugas dapat berpindah fokus antar taman. Setiap taman memiliki area, data pohon, dan laporan sendiri.
- **Peta sungguhan dengan Leaflet**: ganti peta SVG dengan Leaflet dan penyedia tile map (misalnya OpenStreetMap). Gunakan koordinat lintang/bujur asli, marker berkelompok (marker cluster), serta popup detail pohon. Diperlukan koneksi internet dan data koordinat yang valid.

Pengembangan tersebut memerlukan backend dan basis data nyata agar data pohon, laporan, serta unggahan foto tersimpan permanen dan dapat diakses banyak petugas.
