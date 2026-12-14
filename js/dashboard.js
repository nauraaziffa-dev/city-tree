(function () {
  'use strict';

  const DESKRIPSI_SEGERA = Object.freeze({
    pengaturan: 'Pengaturan akun dan preferensi akan tersedia pada versi berikutnya.'
  });

  const ZOOM_LABEL = 18;
  const ZOOM_FOKUS = 18;
  const ZOOM_RESET_MAKS = 17;
  const ZOOM_DEFAULT = 13;
  const PUSAT_DEFAULT = Object.freeze([-7.7956, 110.3695]);

  // Arsip hanya pemisahan tampilan: laporan tidak diubah di database.
  const HARI_ARSIP = 14;
  const HARI_FOTO = 30;
  const MS_PER_HARI = 24 * 60 * 60 * 1000;

  const el = {};
  let jamInterval = null;
  let toastTimer = null;
  let modePilihPosisi = false;
  let idPohonDiubah = null;
  let posisiPilih = null;
  let idTerpilih = null;
  let tampilanAktif = 'dashboard';
  let timerTutupSidebar = null;
  let lewatiBukaKarenaFokus = false;

  // Satu peta Leaflet dipakai bergantian di Dashboard dan Data Pohon.
  let peta = null;
  let lapisanPin = null;
  let lapisanLabel = null;
  let lapisanPosisi = null;
  let penandaPohon = new Map();
  let penandaSementara = null;
  let batasAwalPeta = null;
  let sudahAturTampilanAwal = false;
  let pilihPosisiKallback = null;

  // Dashboard membaca dan mengubah data Supabase. Data lokal di data.js tetap
  // dipakai halaman publik, bukan sebagai sumber di dashboard.
  let daftarPohon = [];
  let daftarLaporan = [];
  let daftarJenisPohon = [];
  let daftarJenisLengkap = [];
  let daftarJadwal = [];
  let daftarCatatan = [];
  let intervalMuatUlang = null;
  let janjiMuat = null;
  let sudahMuatAwal = false;
  let animasiAwalSelesai = false;
  const tampilanPernahDibuka = Object.create(null);
  const masukSudahDimainkan = Object.create(null);
  let urutanFotoLaporan = 0;
  let sedangMenyimpanLaporan = false;
  let sedangMenyimpanPohon = false;
  let sedangMenghapusPohon = false;
  let sedangMenyimpanJenis = false;
  let sedangSimpanJadwal = false;
  let sedangSimpanCatatan = false;
  let idHapusPohon = null;
  let idJenisDiubah = null;
  let bukaJenisDariPohon = false;
  let sedangMenghapusJenis = false;
  let fotoJenisBaru = null;
  let urlPratinjauFotoJenis = null;
  let fotoJenisLama = null;
  let hapusFotoJenis = false;
  let idPohonUbahJadwal = null;
  let laporanAksiAktif = null;
  let idLaporanDetailAktif = null;
  let tabLaporan = 'aktif';
  let idLaporanArsipDipilih = null;
  let sedangMenghapusArsip = false;
  let sedangBersihkanFoto = false;

  function ambilElemen() {
    el.tampilanDashboard = document.getElementById('tampilan-dashboard');
    el.tampilanLaporan = document.getElementById('tampilan-laporan');
    el.tampilanDataPohon = document.getElementById('tampilan-data-pohon');
    el.slotPetaData = document.getElementById('slot-peta-data');
    el.gridDasbor = document.getElementById('grid-dasbor');
    el.tampilanSegera = document.getElementById('tampilan-segera');
    el.deskripsiSegera = document.getElementById('deskripsi-segera');
    el.kembaliDasbor = document.getElementById('kembali-dasbor');
    el.sidebar = document.getElementById('sidebar-dasbor');
    el.pil = document.getElementById('pil-dasbor');
    el.pilBungkus = document.getElementById('pil-bungkus');
    el.tombolKeluar = document.getElementById('tombol-keluar');
    el.lapisanSidebar = document.getElementById('lapisan-sidebar');
    el.tombolMenu = document.getElementById('tombol-menu-dasbor');
    el.menu = Array.from(document.querySelectorAll('.menu-dasbor'));
    el.tombolReset = document.getElementById('tombol-reset-data');
    el.statusPemuatan = document.getElementById('status-pemuatan');
    el.pemuatanAwal = document.getElementById('pemuatan-dasbor');
    el.tombolCobaLagi = document.getElementById('tombol-coba-lagi');

    el.metrikTotal = document.getElementById('metrik-total');
    el.metrikAman = document.getElementById('metrik-aman');
    el.metrikPerhatian = document.getElementById('metrik-perhatian');
    el.metrikLaporan = document.getElementById('metrik-laporan');
    el.metrikTotalSub = document.getElementById('metrik-total-sub');
    el.metrikAmanSub = document.getElementById('metrik-aman-sub');
    el.metrikPerhatianSub = document.getElementById('metrik-perhatian-sub');
    el.metrikLaporanSub = document.getElementById('metrik-laporan-sub');
    el.lencanaLaporan = document.getElementById('lencana-laporan');
    el.jumlahLaporan = document.getElementById('jumlah-laporan');
    el.daftarLaporan = document.getElementById('daftar-laporan');
    el.daftarLaporanLengkap = document.getElementById('daftar-laporan-lengkap');
    el.ringkasanLaporan = document.getElementById('ringkasan-laporan');
    el.tombolLihatSemuaLaporan = document.getElementById('tombol-lihat-semua-laporan');

    el.tabLaporanAktif = document.getElementById('tab-laporan-aktif');
    el.tabLaporanArsip = document.getElementById('tab-laporan-arsip');
    el.panelLaporanAktif = document.getElementById('panel-laporan-aktif');
    el.panelLaporanArsip = document.getElementById('panel-laporan-arsip');
    el.formCariArsip = document.getElementById('form-cari-arsip');
    el.inputCariArsip = document.getElementById('cari-arsip');
    el.statusArsip = document.getElementById('status-arsip');
    el.isiTabelArsip = document.getElementById('isi-tabel-arsip');
    el.tombolBersihkanFoto = document.getElementById('tombol-bersihkan-foto-lama');

    el.dialogHapusFoto = document.getElementById('dialog-hapus-foto-arsip');
    el.hapusFotoKode = document.getElementById('hapus-foto-kode');
    el.tutupHapusFoto = document.getElementById('tutup-hapus-foto-arsip');
    el.batalHapusFoto = document.getElementById('batal-hapus-foto-arsip');
    el.konfirmasiHapusFoto = document.getElementById('konfirmasi-hapus-foto-arsip');
    el.errorHapusFoto = document.getElementById('error-hapus-foto-arsip');

    el.dialogHapusLaporan = document.getElementById('dialog-hapus-laporan-arsip');
    el.hapusLaporanKode = document.getElementById('hapus-laporan-kode');
    el.peringatanHapusLaporan = document.getElementById('peringatan-hapus-laporan-arsip');
    el.tutupHapusLaporan = document.getElementById('tutup-hapus-laporan-arsip');
    el.batalHapusLaporan = document.getElementById('batal-hapus-laporan-arsip');
    el.konfirmasiHapusLaporan = document.getElementById('konfirmasi-hapus-laporan-arsip');
    el.errorHapusLaporan = document.getElementById('error-hapus-laporan-arsip');

    el.dialogBersihkanFoto = document.getElementById('dialog-bersihkan-foto');
    el.jumlahFotoLama = document.getElementById('jumlah-foto-lama');
    el.pesanBersihkanFoto = document.getElementById('pesan-bersihkan-foto');
    el.ringkasanBersihkanFoto = document.getElementById('ringkasan-bersihkan-foto');
    el.tutupBersihkanFoto = document.getElementById('tutup-bersihkan-foto');
    el.batalBersihkanFoto = document.getElementById('batal-bersihkan-foto');
    el.konfirmasiBersihkanFoto = document.getElementById('konfirmasi-bersihkan-foto');
    el.errorBersihkanFoto = document.getElementById('error-bersihkan-foto');
    el.judulPeta = document.getElementById('judul-peta');
    el.jumlahPin = document.getElementById('jumlah-pin');
    el.peta = document.getElementById('peta-pohon');
    el.kartuPeta = document.querySelector('.kartu-peta');
    el.zoomReset = document.getElementById('zoom-reset');
    el.statusZoom = document.getElementById('status-zoom-peta');

    el.formCari = document.getElementById('form-cari-pohon');
    el.inputCari = document.getElementById('cari-pohon-dasbor');
    el.errorCari = document.getElementById('error-cari-dasbor');
    el.statusCari = document.getElementById('status-cari-dasbor');

    el.tanggal = document.getElementById('tanggal-dasbor');
    el.jam = document.getElementById('jam-dasbor');

    el.dialog = document.getElementById('dialog-pohon');
    el.tutupDialog = document.getElementById('tutup-detail-pohon');
    el.detailKode = document.getElementById('detail-kode');
    el.detailNama = document.getElementById('judul-detail-pohon');
    el.detailLatin = document.getElementById('detail-latin');
    el.detailBadge = document.getElementById('detail-badge');
    el.detailRincian = document.getElementById('detail-rincian');
    el.detailTautan = document.getElementById('detail-tautan');

    el.dialogLaporan = document.getElementById('dialog-laporan');
    el.tutupDialogLaporan = document.getElementById('tutup-detail-laporan');
    el.detailLaporanKode = document.getElementById('detail-laporan-kode');
    el.detailLaporanJudul = document.getElementById('judul-detail-laporan');
    el.detailLaporanMeta = document.getElementById('detail-laporan-meta');
    el.detailLaporanBadge = document.getElementById('detail-laporan-badge');
    el.detailLaporanDeskripsi = document.getElementById('detail-laporan-deskripsi');
    el.detailLaporanFotoWadah = document.getElementById('detail-laporan-foto-wadah');
    el.detailLaporanFoto = document.getElementById('detail-laporan-foto');
    el.detailLaporanRincian = document.getElementById('detail-laporan-rincian');
    el.detailLaporanTautan = document.getElementById('detail-laporan-tautan');
    el.formCatatanLaporan = document.getElementById('form-catatan-laporan');
    el.catatanPelapor = document.getElementById('catatan-pelapor');
    el.perkiraanSelesai = document.getElementById('perkiraan-selesai-laporan');
    el.errorCatatanLaporan = document.getElementById('error-catatan-laporan');
    el.simpanCatatanLaporan = document.getElementById('simpan-catatan-laporan');

    el.dialogSelesai = document.getElementById('dialog-selesai-laporan');
    el.selesaiKode = document.getElementById('selesai-kode-laporan');
    el.tutupSelesai = document.getElementById('tutup-selesai-laporan');
    el.formSelesai = document.getElementById('form-selesai-laporan');
    el.catatanHasil = document.getElementById('catatan-hasil-laporan');
    el.penghitungCatatanHasil = document.getElementById('penghitung-catatan-hasil');
    el.errorSelesai = document.getElementById('error-selesai-laporan');
    el.batalSelesai = document.getElementById('batal-selesai-laporan');

    el.dialogDuplikat = document.getElementById('dialog-duplikat-laporan');
    el.duplikatKode = document.getElementById('duplikat-kode-laporan');
    el.tutupDuplikat = document.getElementById('tutup-duplikat-laporan');
    el.formDuplikat = document.getElementById('form-duplikat-laporan');
    el.laporanUtamaPilihan = document.getElementById('laporan-utama-pilihan');
    el.bantuanLaporanUtama = document.getElementById('bantuan-laporan-utama');
    el.errorDuplikat = document.getElementById('error-duplikat-laporan');
    el.batalDuplikat = document.getElementById('batal-duplikat-laporan');

    el.dialogTidakValid = document.getElementById('dialog-tidak-valid-laporan');
    el.tidakValidKode = document.getElementById('tidak-valid-kode-laporan');
    el.tutupTidakValid = document.getElementById('tutup-tidak-valid-laporan');
    el.formTidakValid = document.getElementById('form-tidak-valid-laporan');
    el.alasanTidakValid = document.getElementById('alasan-tidak-valid');
    el.penghitungAlasanTidakValid = document.getElementById('penghitung-alasan-tidak-valid');
    el.errorTidakValid = document.getElementById('error-tidak-valid-laporan');
    el.batalTidakValid = document.getElementById('batal-tidak-valid-laporan');

    el.panelForm = document.getElementById('panel-form-pohon');
    el.judulForm = document.getElementById('judul-form-pohon');
    el.subForm = document.getElementById('sub-form-pohon');
    el.formPohon = document.getElementById('form-pohon');
    el.inputKode = document.getElementById('input-kode-pohon');
    el.inputJenis = document.getElementById('input-jenis-pohon');
    el.bantuanJenis = document.getElementById('bantuan-jenis-pohon');
    el.inputUsia = document.getElementById('input-usia-pohon');
    el.inputResapan = document.getElementById('input-resapan-pohon');
    el.inputLiter = document.getElementById('input-liter-pohon');
    el.inputPangkas = document.getElementById('input-pangkas-pohon');
    el.inputKesehatan = document.getElementById('input-kesehatan-pohon');
    el.inputStatus = document.getElementById('input-status-pohon');
    el.opsiDikerjakan = document.getElementById('opsi-status-dikerjakan');
    el.inputLokasi = document.getElementById('input-lokasi-pohon');
    el.tombolPilihPosisi = document.getElementById('tombol-pilih-posisi');
    el.wadahPosisi = document.getElementById('wadah-posisi-pohon');
    el.statusPosisi = document.getElementById('status-posisi-pohon');
    el.errorForm = document.getElementById('error-form-pohon');
    el.errorJenis = document.getElementById('error-jenis-pohon');
    el.errorUsia = document.getElementById('error-usia-pohon');
    el.errorResapan = document.getElementById('error-resapan-pohon');
    el.errorLiter = document.getElementById('error-liter-pohon');
    el.errorPangkas = document.getElementById('error-pangkas-pohon');
    el.errorKesehatan = document.getElementById('error-kesehatan-pohon');
    el.errorStatus = document.getElementById('error-status-pohon');
    el.errorLokasi = document.getElementById('error-lokasi-pohon');
    el.errorPosisi = document.getElementById('error-posisi-pohon');
    el.tutupForm = document.getElementById('tutup-form-pohon');
    el.batalForm = document.getElementById('batal-form-pohon');
    el.simpanForm = document.getElementById('simpan-form-pohon');
    el.tombolUbah = document.getElementById('tombol-ubah-pohon');
    el.tombolHapus = document.getElementById('tombol-hapus-pohon');

    el.dialogHapus = document.getElementById('dialog-hapus-pohon');
    el.hapusKode = document.getElementById('hapus-kode-pohon');
    el.judulHapus = document.getElementById('judul-hapus-pohon');
    el.pesanHapus = document.getElementById('pesan-hapus-pohon');
    el.peringatanHapus = document.getElementById('peringatan-hapus-pohon');
    el.tutupHapus = document.getElementById('tutup-hapus-pohon');
    el.batalHapus = document.getElementById('batal-hapus-pohon');
    el.konfirmasiHapus = document.getElementById('konfirmasi-hapus-pohon');

    el.kartuData = document.getElementById('kartu-data-pohon');
    el.jumlahTabel = document.getElementById('jumlah-tabel-pohon');
    el.formCariTabel = document.getElementById('form-cari-tabel');
    el.inputCariTabel = document.getElementById('cari-tabel-pohon');
    el.filterStatus = document.getElementById('filter-status-pohon');
    el.filterLokasi = document.getElementById('filter-lokasi-pohon');
    el.tombolTambahTabel = document.getElementById('tombol-tambah-pohon-tabel');
    el.isiTabel = document.getElementById('isi-tabel-pohon');
    el.statusTabel = document.getElementById('status-tabel-pohon');

    el.tombolJenisBaruDariPohon = document.getElementById('tombol-jenis-baru-dari-pohon');

    el.tampilanJenisPohon = document.getElementById('tampilan-jenis-pohon');
    el.jumlahTabelJenis = document.getElementById('jumlah-tabel-jenis');
    el.formCariJenis = document.getElementById('form-cari-jenis');
    el.inputCariJenis = document.getElementById('cari-tabel-jenis');
    el.tombolTambahJenis = document.getElementById('tombol-tambah-jenis');
    el.isiTabelJenis = document.getElementById('isi-tabel-jenis');
    el.statusTabelJenis = document.getElementById('status-tabel-jenis');

    el.panelFormJenis = document.getElementById('panel-form-jenis');
    el.judulFormJenis = document.getElementById('judul-form-jenis');
    el.subFormJenis = document.getElementById('sub-form-jenis');
    el.tutupFormJenis = document.getElementById('tutup-form-jenis');
    el.formJenis = document.getElementById('form-jenis');
    el.inputNamaJenis = document.getElementById('input-nama-jenis');
    el.inputNamaLatinJenis = document.getElementById('input-nama-latin-jenis');
    el.inputBentukTajukJenis = document.getElementById('input-bentuk-tajuk-jenis');
    el.inputAsalJenis = document.getElementById('input-asal-jenis');
    el.inputCiriJenis = document.getElementById('input-ciri-jenis');
    el.inputKegunaanJenis = document.getElementById('input-kegunaan-jenis');
    el.inputPerawatanJenis = document.getElementById('input-perawatan-jenis');
    el.inputManfaatLingkunganJenis = document.getElementById('input-manfaat-lingkungan-jenis');
    el.hitungNamaJenis = document.getElementById('hitung-nama-jenis');
    el.hitungAsalJenis = document.getElementById('hitung-asal-jenis');
    el.hitungCiriJenis = document.getElementById('hitung-ciri-jenis');
    el.hitungKegunaanJenis = document.getElementById('hitung-kegunaan-jenis');
    el.hitungPerawatanJenis = document.getElementById('hitung-perawatan-jenis');
    el.hitungManfaatLingkunganJenis = document.getElementById('hitung-manfaat-lingkungan-jenis');
    el.errorNamaJenis = document.getElementById('error-nama-jenis');
    el.errorNamaLatinJenis = document.getElementById('error-nama-latin-jenis');
    el.errorBentukTajukJenis = document.getElementById('error-bentuk-tajuk-jenis');
    el.errorAsalJenis = document.getElementById('error-asal-jenis');
    el.errorCiriJenis = document.getElementById('error-ciri-jenis');
    el.errorKegunaanJenis = document.getElementById('error-kegunaan-jenis');
    el.errorPerawatanJenis = document.getElementById('error-perawatan-jenis');
    el.errorManfaatLingkunganJenis = document.getElementById('error-manfaat-lingkungan-jenis');
    el.errorFormJenis = document.getElementById('error-form-jenis');
    el.batalFormJenis = document.getElementById('batal-form-jenis');
    el.simpanFormJenis = document.getElementById('simpan-form-jenis');
    el.inputFotoJenis = document.getElementById('input-foto-jenis');
    el.tombolPilihFotoJenis = document.getElementById('tombol-pilih-foto-jenis');
    el.tombolHapusFotoJenis = document.getElementById('tombol-hapus-foto-jenis');
    el.gambarPratinjauFotoJenis = document.getElementById('gambar-pratinjau-foto-jenis');
    el.placeholderFotoJenis = document.getElementById('placeholder-foto-jenis');
    el.inputKreditFotoJenis = document.getElementById('input-kredit-foto-jenis');
    el.hitungKreditFotoJenis = document.getElementById('hitung-kredit-foto-jenis');
    el.statusFotoJenis = document.getElementById('status-foto-jenis');
    el.errorFotoJenis = document.getElementById('error-foto-jenis');

    el.tampilanJadwal = document.getElementById('tampilan-jadwal');
    el.jumlahJadwalPangkas = document.getElementById('jumlah-jadwal-pangkas');
    el.formCariJadwal = document.getElementById('form-cari-jadwal');
    el.inputCariJadwal = document.getElementById('cari-jadwal');
    el.filterJadwal = document.getElementById('filter-jadwal');
    el.isiTabelJadwal = document.getElementById('isi-tabel-jadwal');

    el.dialogUbahJadwal = document.getElementById('dialog-ubah-jadwal');
    el.ubahJadwalKode = document.getElementById('ubah-jadwal-kode');
    el.ubahJadwalNama = document.getElementById('ubah-jadwal-nama');
    el.tutupUbahJadwal = document.getElementById('tutup-ubah-jadwal');
    el.formUbahJadwal = document.getElementById('form-ubah-jadwal');
    el.inputUbahJadwal = document.getElementById('input-ubah-jadwal');
    el.errorUbahJadwal = document.getElementById('error-ubah-jadwal');
    el.batalUbahJadwal = document.getElementById('batal-ubah-jadwal');
    el.simpanUbahJadwal = document.getElementById('simpan-ubah-jadwal');

    el.formCatatanRutin = document.getElementById('form-catatan-rutin');
    el.inputCariPohonCatatan = document.getElementById('input-cari-pohon-catatan');
    el.inputPohonCatatan = document.getElementById('input-pohon-catatan');
    el.inputJenisPekerjaanCatatan = document.getElementById('input-jenis-pekerjaan-catatan');
    el.inputTanggalCatatan = document.getElementById('input-tanggal-catatan');
    el.inputOlehCatatan = document.getElementById('input-oleh-catatan');
    el.grupJadwalBerikutnya = document.getElementById('grup-jadwal-berikutnya');
    el.inputJadwalBerikutnya = document.getElementById('input-jadwal-berikutnya');
    el.inputKeteranganCatatan = document.getElementById('input-keterangan-catatan');
    el.hitungKeteranganCatatan = document.getElementById('hitung-keterangan-catatan');
    el.errorPohonCatatan = document.getElementById('error-pohon-catatan');
    el.errorJenisPekerjaanCatatan = document.getElementById('error-jenis-pekerjaan-catatan');
    el.errorTanggalCatatan = document.getElementById('error-tanggal-catatan');
    el.errorOlehCatatan = document.getElementById('error-oleh-catatan');
    el.errorJadwalBerikutnyaCatatan = document.getElementById('error-jadwal-berikutnya-catatan');
    el.errorKeteranganCatatan = document.getElementById('error-keterangan-catatan');
    el.errorFormCatatan = document.getElementById('error-form-catatan');
    el.simpanCatatanRutin = document.getElementById('simpan-catatan-rutin');
    el.filterPohonCatatan = document.getElementById('filter-pohon-catatan');
    el.isiTabelCatatan = document.getElementById('isi-tabel-catatan');
  }

  // Utilitas kecil

  function esc(nilai) {
    const peta = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };
    return String(nilai === null || nilai === undefined ? '' : nilai)
      .replace(/[&<>"']/g, (karakter) => peta[karakter]);
  }

  function teksAman(nilai) {
    return nilai === null || nilai === undefined ? '' : String(nilai);
  }

  function kelasStatus(status) {
    return ['aman', 'perhatian', 'kritis', 'dikerjakan'].includes(status)
      ? status
      : 'perhatian';
  }

  function labelStatus(status) {
    return window.SIPohon.LABEL_STATUS[status] || 'Status tidak dikenal';
  }

  function kodeKueri(teks) {
    const rapat = String(teks || '').trim().toUpperCase().replace(/\s+/g, '');
    if (/^\d{1,3}$/.test(rapat)) return 'PH-YOG-' + rapat.padStart(3, '0');
    return rapat;
  }

  function teksAngka(nilai) {
    return String(Number(nilai) || 0);
  }

  function batasNilai(nilai, minimum, maksimum) {
    return Math.min(maksimum, Math.max(minimum, nilai));
  }

  function angkaDesimal(nilai) {
    return Number(nilai).toFixed(2).replace(/\.?0+$/, '');
  }

  function tampilkanToast(pesan) {
    let toast = document.getElementById('toast-dasbor');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast-dasbor';
      toast.className = 'toast-dasbor';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = pesan;
    toast.classList.add('tampil');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('tampil');
    }, 3400);
  }

  // Membuka/menutup <dialog> dengan fallback untuk browser lama.
  function bukaDialog(dialog) {
    if (!dialog || dialog.open) return;
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
      dialog.classList.add('panel-terbuka');
    }
  }

  function tutupDialog(dialog) {
    if (!dialog) return;
    if (dialog.open && typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      dialog.classList.remove('panel-terbuka');
    }
  }

  // ---------------------------------------------------------------------------
  // Data dari Supabase (hasil sudah dipetakan ke camelCase di data.js)
  // ---------------------------------------------------------------------------

  function cariPohon(id) {
    const kode = String(id || '').trim().toUpperCase();
    return daftarPohon.find((pohon) => pohon.id === kode) || null;
  }

  function cariLaporan(id) {
    return daftarLaporan.find((laporan) => String(laporan.id) === String(id)) || null;
  }

  function kodeLaporan(laporan) {
    return laporan && laporan.kode ? laporan.kode : String((laporan || {}).id || '');
  }

  // ---------------------------------------------------------------------------
  // Arsip laporan — aturan murni di tampilan, tanpa menulis ke database.
  // ---------------------------------------------------------------------------

  function waktuPenutupLaporan(laporan) {
    // Arsip selalu dihitung dari diperbarui_pada, bukan dari waktu dibuat.
    const tanggal = new Date(laporan.diperbaruiPada);
    return Number.isFinite(tanggal.getTime()) ? tanggal.getTime() : 0;
  }

  function lebihTuaDari(laporan, hari) {
    const waktu = waktuPenutupLaporan(laporan);
    if (!waktu) return false;
    const selisihHari = (Date.now() - waktu) / MS_PER_HARI;
    return selisihHari > hari;
  }

  function adalahArsip(laporan) {
    const tahap = Number(laporan.tahap) || 1;
    const status = laporan.status || 'aktif';
    const sudahDitutup = tahap === 5 || status === 'duplikat' || status === 'tidak_valid';
    return sudahDitutup && lebihTuaDari(laporan, HARI_ARSIP);
  }

  function laporanAktif() {
    return daftarLaporan.filter((laporan) => !adalahArsip(laporan));
  }

  function laporanArsip() {
    return daftarLaporan.filter(adalahArsip);
  }

  function hasilArsip(laporan) {
    const status = laporan.status || 'aktif';
    if (status === 'duplikat') return 'Duplikat';
    if (status === 'tidak_valid') return 'Tidak valid';
    if (Number(laporan.tahap) === 5) return 'Selesai';
    return labelStatusLaporan(status);
  }

  function statusFoto(laporan) {
    return laporan.fotoDihapusPada || !laporan.fotoPath ? 'Dihapus' : 'Ada';
  }

  function tanggalPenutup(laporan) {
    const nilai = laporan.diperbaruiPada;
    return nilai ? window.SIPohon.formatTanggalIndonesia(nilai) : '-';
  }

  function fotoLamaArsip() {
    return laporanArsip().filter((laporan) =>
      statusFoto(laporan) === 'Ada' && lebihTuaDari(laporan, HARI_FOTO)
    );
  }

  function kodePohonBerikutnyaDariServer() {
    const nomor = daftarPohon
      .map((pohon) => parseInt(String(pohon.id).replace('PH-YOG-', ''), 10))
      .filter((angka) => Number.isFinite(angka));
    const berikutnya = (nomor.length ? Math.max.apply(null, nomor) : 0) + 1;
    return 'PH-YOG-' + String(berikutnya).padStart(3, '0');
  }

  function metrikDariServer() {
    const jumlah = (status) => daftarPohon.filter((pohon) => pohon.status === status).length;
    // Metrik laporan hanya menghitung yang berada di tab Aktif.
    const aktif = laporanAktif();
    return {
      totalPohon: daftarPohon.length,
      aman: jumlah('aman'),
      perhatian: jumlah('perhatian'),
      kritis: jumlah('kritis'),
      dikerjakan: jumlah('dikerjakan'),
      // Laporan baru hanya yang masih aktif di tahap 1.
      laporanBaru: aktif.filter((laporan) =>
        laporan.status === 'aktif' && Number(laporan.tahap) === 1
      ).length,
      laporanBerjalan: aktif.filter((laporan) => Number(laporan.tahap) < 5).length
    };
  }

  function jamSingkatWIB(tanggal) {
    const bagian = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(tanggal);
    const jam = bagian.find((item) => item.type === 'hour');
    const menit = bagian.find((item) => item.type === 'minute');
    return (jam ? jam.value : '00') + ':' + (menit ? menit.value : '00');
  }

  function alihkanKeLogin() {
    window.location.replace('login.html');
  }

  function aturStatusPemuatan(teks, gagal) {
    if (!el.statusPemuatan) return;
    el.statusPemuatan.textContent = teks;
    el.statusPemuatan.classList.toggle('pemuatan-gagal', Boolean(gagal));
  }

  function tampilkanPemuatanAwal() {
    if (el.tombolCobaLagi) el.tombolCobaLagi.hidden = true;
    aturStatusPemuatan('Memuat data dari Supabase…');
  }

  function bersihkanKerangka() {
    if (!el.tampilanDashboard) return;

    // Kerangka adalah elemen terpisah, bukan kelas pada konten asli. Hapus
    // dari DOM agar tidak ada sisa kotak abu yang menumpuk dengan kartu.
    el.tampilanDashboard.querySelectorAll('[data-skeleton]').forEach((node) => {
      node.remove();
    });

    // Kartu metrik asli disembunyikan selama memuat dan baru ditampilkan
    // setelah kerangkanya dihapus.
    el.tampilanDashboard.querySelectorAll('[data-konten-metrik]').forEach((node) => {
      node.hidden = false;
    });
  }

  // Animasi hanya diputar pada muat awal, bukan pada pembaruan otomatis.
  function mainkanMasukAwal() {
    if (animasiAwalSelesai || !el.tampilanDashboard) return;
    animasiAwalSelesai = true;

    const kelompok = [
      ...el.tampilanDashboard.querySelectorAll('.kartu-metrik'),
      el.tampilanDashboard.querySelector('.kartu-peta'),
      el.tampilanDashboard.querySelector('.kartu-laporan')
    ].filter(Boolean);

    kelompok.slice(0, 6).forEach((node, urutan) => {
      node.classList.add('masuk');
      node.style.setProperty('--jeda-masuk', String(urutan));
    });
  }

  // Animasi masuk hanya diputar sekali saat menu pertama kali dibuka. Render
  // ulang (pembaruan 30 detik atau pindah tab) tidak memanggil fungsi ini.
  function mainkanMasukMenu(nama, akar, selektor) {
    if (masukSudahDimainkan[nama] || !akar) return;
    const kelompok = Array.from(akar.querySelectorAll(selektor));
    if (!kelompok.length) return;

    masukSudahDimainkan[nama] = true;
    kelompok.slice(0, 6).forEach((node, urutan) => {
      node.classList.add('masuk');
      node.style.setProperty('--jeda-masuk', String(urutan));
    });
  }

  function selesaikanPemuatanAwal() {
    if (el.pemuatanAwal) el.pemuatanAwal.hidden = true;
    if (el.tombolCobaLagi) el.tombolCobaLagi.hidden = true;
    if (el.tampilanDashboard) el.tampilanDashboard.setAttribute('aria-busy', 'false');
    bersihkanKerangka();
    mainkanMasukAwal();
    aturStatusPemuatan('Terakhir diperbarui ' + jamSingkatWIB(new Date()) + ' WIB');
  }

  function tampilkanGagalPemuatan(kesalahan) {
    const pesan = kesalahan && kesalahan.pesan
      ? kesalahan.pesan
      : 'Data dashboard gagal dimuat. Silakan coba lagi beberapa saat.';
    if (el.pemuatanAwal) el.pemuatanAwal.hidden = false;
    if (el.tombolCobaLagi) el.tombolCobaLagi.hidden = false;
    aturStatusPemuatan(pesan, true);
  }

  // Pemuatan otomatis dan pemuatan setelah aksi petugas tidak boleh saling
  // menimpa. `paksa` dipakai setelah simpan agar data terbaru tetap diambil.
  async function muatDataServer(paksa) {
    if (janjiMuat) {
      if (!paksa) return janjiMuat;
      try {
        await janjiMuat;
      } catch (kesalahan) {
        // Gagal muat sebelumnya tidak menghalangi percobaan baru.
      }
      if (janjiMuat) return muatDataServer(false);
    }

    const proses = (async () => {
      if (!sudahMuatAwal) tampilkanPemuatanAwal();
      else aturStatusPemuatan('Memuat ulang data…');

      try {
        const api = window.SIPohon;
        if (!api || typeof api.muatSemuaPohonServer !== 'function' ||
          typeof api.muatLaporanServer !== 'function') {
          throw new Error('API Supabase belum tersedia.');
        }
        const [pohon, laporan] = await Promise.all([
          api.muatSemuaPohonServer(),
          api.muatLaporanServer()
        ]);
        daftarPohon = Array.isArray(pohon) ? pohon : [];
        daftarLaporan = Array.isArray(laporan) ? laporan : [];
        sudahMuatAwal = true;
        renderSemua();
        selesaikanPemuatanAwal();
      } catch (kesalahan) {
        if (kesalahan && kesalahan.kode === 'sessie') {
          alihkanKeLogin();
          return;
        }
        tampilkanGagalPemuatan(kesalahan);
      }
    })();

    janjiMuat = proses;
    try {
      return await proses;
    } finally {
      if (janjiMuat === proses) janjiMuat = null;
    }
  }

  // ---------------------------------------------------------------------------
  // Metrik
  // ---------------------------------------------------------------------------

  function renderMetrik() {
    const metrik = metrikDariServer();
    const persenAman = metrik.totalPohon
      ? Math.round((metrik.aman / metrik.totalPohon) * 100)
      : 0;
    const totalPerhatian = metrik.perhatian + metrik.kritis;

    el.metrikTotal.textContent = teksAngka(metrik.totalPohon);
    el.metrikAman.textContent = teksAngka(metrik.aman);
    el.metrikPerhatian.textContent = teksAngka(totalPerhatian);
    el.metrikLaporan.textContent = teksAngka(metrik.laporanBaru);

    el.metrikTotalSub.textContent = 'Pohon terdata';
    el.metrikAmanSub.textContent = persenAman + '% dari total pohon';
    el.metrikPerhatianSub.textContent = metrik.kritis
      ? metrik.perhatian + ' perhatian · ' + metrik.kritis + ' kritis'
      : 'Perlu pemantauan';
    el.metrikLaporanSub.textContent = metrik.laporanBaru
      ? 'Menunggu verifikasi'
      : 'Tidak ada laporan baru';

    el.jumlahLaporan.textContent = metrik.laporanBaru + ' baru';
    el.lencanaLaporan.textContent = metrik.laporanBaru;
    el.lencanaLaporan.hidden = metrik.laporanBaru === 0;

    // Lencana berupa titik, jadi jumlah laporan tetap diumumkan lewat label.
    const menuLaporan = el.menu.find((tombol) => tombol.dataset.tampilan === 'laporan');
    if (menuLaporan) {
      const label = metrik.laporanBaru
        ? 'Daftar Laporan Warga — ' + metrik.laporanBaru + ' laporan baru'
        : 'Daftar Laporan Warga';
      menuLaporan.setAttribute('aria-label', label);
      menuLaporan.setAttribute('title', label);
    }
  }

  // ---------------------------------------------------------------------------
  // Peta Leaflet + OpenStreetMap
  // ---------------------------------------------------------------------------

  function koordinatPohon(pohon) {
    if (!pohon) return null;
    const lat = Number(pohon.lat);
    const lng = Number(pohon.lng);
    return Number.isFinite(lat) && Number.isFinite(lng) ? L.latLng(lat, lng) : null;
  }

  function titikPusatPeta() {
    if (!peta) return { lat: PUSAT_DEFAULT[0], lng: PUSAT_DEFAULT[1] };
    const tengah = peta.getCenter();
    return { lat: tengah.lat, lng: tengah.lng };
  }

  // Leaflet perlu ukuran dihitung ulang setelah elemen peta dipindah/ditampilkan.
  function mintaUkuranPeta(sesudah) {
    if (!peta) return;
    const jalankan = () => {
      peta.invalidateSize();
      if (typeof sesudah === 'function') sesudah();
    };
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(jalankan);
    } else {
      jalankan();
    }
  }

  function initPeta() {
    if (peta || !el.peta) return;
    if (typeof L === 'undefined') {
      if (el.statusZoom) el.statusZoom.textContent = 'Peta tidak dapat dimuat. Periksa koneksi internet.';
      return;
    }

    peta = L.map(el.peta, {
      zoomControl: true,
      attributionControl: true,
      maxZoom: 19
    }).setView(PUSAT_DEFAULT, ZOOM_DEFAULT);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
    }).addTo(peta);

    lapisanPin = L.layerGroup().addTo(peta);
    lapisanLabel = L.layerGroup();
    lapisanPosisi = L.layerGroup().addTo(peta);

    peta.on('zoomend', perbaruiLabelPeta);
    peta.on('click', (peristiwa) => {
      if (!modePilihPosisi) return;
      terimaPosisi(peristiwa.latlng);
    });

    if (el.zoomReset) el.zoomReset.addEventListener('click', () => resetTampilanPeta());
  }

  function ikonPin(pohon) {
    const kelas = kelasStatus(pohon.status);
    const nomor = String(pohon.id).slice(-3);
    return L.divIcon({
      className: 'pin-leaflet pin-' + kelas,
      html: '<span class="pin-leaflet-tombol" aria-hidden="true">' + esc(nomor) + '</span>',
      iconSize: [34, 34],
      iconAnchor: [17, 17]
    });
  }

  function ikonLabel(pohon) {
    const kode = String(pohon.id);
    const lebar = Math.round(Math.max(64, kode.length * 7 + 16));
    return L.divIcon({
      className: 'label-id-pohon-ikon',
      html: '<span>' + esc(kode) + '</span>',
      iconSize: [lebar, 20],
      iconAnchor: [lebar / 2, 38]
    });
  }

  function ikonPosisi() {
    return L.divIcon({
      className: 'pin-pilih-leaflet',
      html: '<span></span>',
      iconSize: [26, 26],
      iconAnchor: [13, 13]
    });
  }

  function bukaPinDariPeta(idPohon) {
    if (modePilihPosisi) return;
    const kode = String(idPohon);
    if (!cariPohon(kode)) return;
    idTerpilih = kode;
    sorotPin(kode);
    sorotBaris(kode);
    bukaDetail(kode);
  }

  function renderPeta() {
    el.jumlahPin.textContent = daftarPohon.length + ' pohon';
    if (!peta) {
      if (el.statusZoom && !el.statusZoom.textContent) {
        el.statusZoom.textContent = 'Peta tidak tersedia.';
      }
      return;
    }

    lapisanPin.clearLayers();
    lapisanLabel.clearLayers();
    penandaPohon = new Map();

    const titik = [];
    daftarPohon.forEach((pohon) => {
      const latLng = koordinatPohon(pohon);
      if (!latLng) return;
      titik.push(latLng);

      const kode = String(pohon.id);
      const penanda = L.marker(latLng, {
        icon: ikonPin(pohon),
        title: kode + ' — ' + pohon.nama,
        alt: kode + ', ' + labelStatus(pohon.status) + '. Buka detail pohon.'
      }).addTo(lapisanPin);

      const node = penanda.getElement();
      if (node) {
        node.setAttribute('role', 'button');
        node.setAttribute('tabindex', '0');
        node.setAttribute('aria-label', kode + ', ' + pohon.nama + ', ' + labelStatus(pohon.status) + '. Buka detail pohon.');
        node.addEventListener('keydown', (peristiwa) => {
          if (peristiwa.key !== 'Enter' && peristiwa.key !== ' ') return;
          peristiwa.preventDefault();
          if (modePilihPosisi) terimaPosisi(latLng);
          else bukaPinDariPeta(kode);
        });
      }

      penanda.on('click', (peristiwa) => {
        if (modePilihPosisi) {
          if (peristiwa.originalEvent) L.DomEvent.stopPropagation(peristiwa.originalEvent);
          terimaPosisi(peristiwa.latlng || latLng);
          return;
        }
        bukaPinDariPeta(kode);
      });
      penandaPohon.set(kode, penanda);
    });

    batasAwalPeta = titik.length ? L.latLngBounds(titik) : null;
    perbaruiLabelPeta();
    renderPosisiPilih();

    if (!titik.length && el.statusZoom) {
      el.statusZoom.textContent = 'Belum ada pohon dengan koordinat yang valid.';
    }

    if (!sudahAturTampilanAwal) {
      sudahAturTampilanAwal = true;
      resetTampilanPeta();
    }
  }

  // Label ID hanya dipasang pada zoom tinggi agar peta tidak penuh sesak.
  function perbaruiLabelPeta() {
    if (!peta || !lapisanLabel) return;
    if (peta.getZoom() < ZOOM_LABEL) {
      if (peta.hasLayer(lapisanLabel)) peta.removeLayer(lapisanLabel);
      return;
    }
    if (!peta.hasLayer(lapisanLabel)) lapisanLabel.addTo(peta);
    lapisanLabel.clearLayers();
    daftarPohon.forEach((pohon) => {
      const latLng = koordinatPohon(pohon);
      if (!latLng) return;
      lapisanLabel.addLayer(L.marker(latLng, {
        icon: ikonLabel(pohon),
        interactive: false
      }));
    });
  }

  function resetTampilanPeta() {
    if (!peta) return;
    mintaUkuranPeta(() => {
      if (batasAwalPeta) {
        peta.fitBounds(batasAwalPeta, { padding: [36, 36], maxZoom: ZOOM_RESET_MAKS });
      } else {
        peta.setView(PUSAT_DEFAULT, ZOOM_DEFAULT);
      }
      perbaruiLabelPeta();
      if (el.statusZoom && batasAwalPeta) {
        el.statusZoom.textContent = 'Tampilan peta dikembalikan ke seluruh pohon.';
      }
    });
  }

  function pusatkanKePin(pohon) {
    const latLng = koordinatPohon(pohon);
    if (!peta || !latLng) return;
    mintaUkuranPeta(() => {
      peta.panTo(latLng, { animate: true });
      if (peta.getZoom() < ZOOM_FOKUS) peta.setZoom(ZOOM_FOKUS, { animate: true });
      if (el.statusZoom) {
        el.statusZoom.textContent = 'Peta dipusatkan ke ' + pohon.id + ' pada zoom ' + ZOOM_FOKUS + '.';
      }
    });
  }

  function hapusSorotan() {
    penandaPohon.forEach((penanda) => {
      const node = penanda.getElement();
      if (node) node.classList.remove('pin-sorot', 'pin-redup');
    });
  }

  function sorotPin(idPohon) {
    hapusSorotan();
    const kode = String(idPohon);
    const target = penandaPohon.get(kode);
    if (!target) return false;
    const node = target.getElement();
    if (node) node.classList.add('pin-sorot');
    penandaPohon.forEach((penanda, kunci) => {
      if (kunci === kode) return;
      const elemen = penanda.getElement();
      if (elemen) elemen.classList.add('pin-redup');
    });
    return true;
  }

  function fokusPin(idPohon) {
    const target = penandaPohon.get(String(idPohon));
    if (!target) return;
    const node = target.getElement();
    if (!node || typeof node.focus !== 'function') return;
    try {
      node.focus({ preventScroll: true });
    } catch (err) {
      node.focus();
    }
  }

  function renderPosisiPilih() {
    if (!peta || !lapisanPosisi) return;
    const lat = Number((posisiPilih || {}).lat);
    const lng = Number((posisiPilih || {}).lng);
    if (!modePilihPosisi || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      if (penandaSementara) {
        lapisanPosisi.removeLayer(penandaSementara);
        penandaSementara = null;
      }
      return;
    }
    const titik = L.latLng(lat, lng);
    if (!penandaSementara) {
      penandaSementara = L.marker(titik, {
        icon: ikonPosisi(),
        interactive: false
      }).addTo(lapisanPosisi);
    } else {
      penandaSementara.setLatLng(titik);
    }
  }

  function setPosisiPilih(lat, lng) {
    posisiPilih = { lat: Number(lat), lng: Number(lng) };
    renderPosisiPilih();
    if (el.statusPosisi) {
      el.statusPosisi.textContent = 'Posisi dipilih: lat ' +
        Number(posisiPilih.lat).toFixed(5).replace('.', ',') + ', lng ' +
        Number(posisiPilih.lng).toFixed(5).replace('.', ',') + '.';
    }
  }

  function terimaPosisi(latlng) {
    if (!latlng) return;
    setPosisiPilih(latlng.lat, latlng.lng);
    if (typeof pilihPosisiKallback !== 'function') return;
    try {
      pilihPosisiKallback({ lat: Number(latlng.lat), lng: Number(latlng.lng) });
    } catch (err) {
      if (el.statusPosisi) el.statusPosisi.textContent = 'Posisi dipilih, tetapi form gagal diperbarui.';
    }
  }

  // Disiapkan untuk tahap berikutnya: aktifkan mode klik peta, taruh penanda
  // sementara, lalu panggil callback({ lat, lng }).
  function pilihPosisi(callback) {
    if (!peta) return false;
    batalPilihPosisi();
    modePilihPosisi = true;
    pilihPosisiKallback = typeof callback === 'function' ? callback : null;
    const wadah = peta.getContainer();
    if (wadah) wadah.classList.add('sedang-milih-posisi');
    mintaUkuranPeta();
    return true;
  }

  function batalPilihPosisi() {
    modePilihPosisi = false;
    pilihPosisiKallback = null;
    if (peta) {
      const wadah = peta.getContainer();
      if (wadah) wadah.classList.remove('sedang-milih-posisi');
    }
    if (penandaSementara && lapisanPosisi) {
      lapisanPosisi.removeLayer(penandaSementara);
      penandaSementara = null;
    }
    if (el.statusPosisi) el.statusPosisi.textContent = '';
  }

  // ---------------------------------------------------------------------------
  // Panel detail pohon
  // ---------------------------------------------------------------------------

  function barisRincian(label, nilai) {
    return '<div class="baris-rincian"><dt>' + esc(label) + '</dt><dd>' + nilai + '</dd></div>';
  }

  function kelasKesehatan(nilai) {
    if (nilai >= 75) return 'baik';
    if (nilai >= 60) return 'sedang';
    return 'rendah';
  }

  function rincianHtml(pohon) {
    const kesehatan = Math.max(0, Math.min(100, Number(pohon.kesehatan) || 0));
    const resapan = pohon.resapanAir || { tingkat: '-', liter: 0 };
    const jadwal = window.SIPohon.formatTanggalIndonesia(pohon.jadwalPangkas);

    const kesehatanHtml =
      '<span class="nilai-kesehatan">' +
        '<span class="bar-kesehatan bar-' + kelasKesehatan(kesehatan) + '">' +
          '<span style="width:' + kesehatan + '%"></span>' +
        '</span>' +
        '<strong>' + kesehatan + '%</strong>' +
      '</span>';

    return [
      barisRincian('Kawasan', esc(pohon.kawasan || window.SIPohon.NAMA_TAMAN)),
      barisRincian('Estimasi usia', esc(pohon.usia) + ' tahun'),
      barisRincian(
        'Daya resapan air',
        esc(resapan.tingkat) + ' <span class="teks-redup">(~' + esc(resapan.liter) + ' L/hari)</span>'
      ),
      barisRincian('Jadwal pemangkasan', esc(jadwal)),
      barisRincian('Tingkat kesehatan', kesehatanHtml)
    ].join('');
  }

  // Tautan publik selalu relatif agar berjalan di lokal dan GitHub Pages.
  function tautanPublikHtml(idPohon, teks) {
    const alamat = 'index.html?id=' + encodeURIComponent(idPohon || '');
    return '<a class="tombol-teks-kecil" href="' + esc(alamat) +
      '" target="_blank" rel="noopener" aria-label="Lihat halaman publik pohon ' + esc(idPohon) + '">' +
      esc(teks || 'Lihat halaman publik') + '</a>';
  }

  function bukaDetail(idPohon) {
    const pohon = cariPohon(idPohon);
    if (!pohon) return false;

    const kelas = kelasStatus(pohon.status);
    el.detailKode.textContent = pohon.id;
    el.detailNama.textContent = pohon.nama;
    el.detailLatin.textContent = pohon.namaLatin || '-';
    el.detailBadge.className = 'badge badge-' + kelas;
    el.detailBadge.textContent = labelStatus(pohon.status);
    el.detailRincian.innerHTML = rincianHtml(pohon);
    el.detailTautan.href = 'index.html?id=' + encodeURIComponent(pohon.id);
    el.detailTautan.target = '_blank';
    el.detailTautan.rel = 'noopener';
    el.detailTautan.textContent = 'Lihat halaman publik';

    bukaDialog(el.dialog);

    return true;
  }

  function tutupDetail() {
    tutupDialog(el.dialog);
  }

  function pasangPanelDetail() {
    // Klik dan keyboard pada penanda ditangani di renderPeta(), langsung pada
    // marker Leaflet. Di sini hanya pemasangan penutup dialog detail.
    el.tutupDialog.addEventListener('click', tutupDetail);

    el.dialog.addEventListener('click', (peristiwa) => {
      if (peristiwa.target === el.dialog) tutupDetail();
    });
  }

  // ---------------------------------------------------------------------------
  // Daftar laporan warga
  // ---------------------------------------------------------------------------

  function kelasTahap(tahap) {
    if (tahap >= 5) return 'badge-aman';
    if (tahap >= 3) return 'badge-dikerjakan';
    return 'badge-perhatian';
  }

  function pilihanLaporanHtml(id, jenis, daftar, terpilih, labelKosong, nonaktif) {
    const opsi = daftar.map((item) => {
      const nilai = typeof item === 'string' ? item : item.nilai;
      const label = typeof item === 'string' ? item : item.label;
      return '<option value="' + esc(nilai) + '"' +
        (String(nilai) === String(terpilih || '') ? ' selected' : '') + '>' +
        esc(label) + '</option>';
    }).join('');

    return (
      '<select class="pilihan pilihan-laporan" id="' + esc(id) + '" data-pilih="' + jenis + '"' +
        (nonaktif ? ' disabled' : '') + '>' +
        '<option value="">' + esc(labelKosong) + '</option>' +
        opsi +
      '</select>'
    );
  }

  function tombolNonaktif(nonaktif, alasan) {
    return nonaktif ? ' disabled title="' + esc(alasan) + '"' : '';
  }

  function laporanKartuHtml(laporan) {
    const tahap = Number(laporan.tahap) || 1;
    const status = laporan.status || 'aktif';
    const aktif = status === 'aktif';
    const pohon = cariPohon(laporan.idPohon);
    const label = window.SIPohon.labelTahapLengkap(tahap, laporan.subTahap);
    const kode = kodeLaporan(laporan);
    const kunci = esc(laporan.id);
    const idTim = 'tim-' + laporan.id;
    const idSub = 'subtahap-' + laporan.id;
    const opsiSub = window.SIPohon.SUB_TAHAP_SERVER.map((nilai) => ({
      nilai,
      label: window.SIPohon.labelSubTahap(nilai)
    }));
    const alasanNonaktif = 'Hanya untuk laporan aktif pada tahap yang sesuai.';
    const statusBadge = aktif
      ? ''
      : '<span class="badge badge-perhatian">' + esc(labelStatusLaporan(status)) + '</span>';

    return `
      <article class="laporan-kartu" data-laporan="${kunci}">
        <div class="laporan-kepala">
          <div>
            <p class="laporan-kode">${esc(kode)}</p>
            <p class="laporan-pohon">${esc(laporan.idPohon)} · ${esc(pohon ? pohon.nama : 'Pohon tidak ditemukan')}${laporan.idPohon ? ' · ' + tautanPublikHtml(laporan.idPohon) : ''}</p>
          </div>
          <div class="laporan-badge-grup">
            <span class="badge ${kelasTahap(tahap)}">${esc(label)}</span>
            ${statusBadge}
          </div>
        </div>
        <p class="laporan-cuplikan">${esc(laporan.deskripsi)}</p>
        <p class="laporan-meta">Anonim (${esc(window.SIPohon.waktuRelatif(laporan.waktu))})</p>
        <div class="laporan-aksi">
          <button class="tombol tombol-sekunder tombol-kecil" type="button" data-aksi="detail">Tinjau Detail</button>
          <button class="tombol tombol-sekunder tombol-kecil" type="button" data-aksi="verifikasi"${tombolNonaktif(!aktif || tahap !== 1, alasanNonaktif)}>Verifikasi</button>
          <div class="laporan-aksi-grup">
            <label class="sr-only" for="${esc(idTim)}">Tim lapangan untuk ${esc(kode)}</label>
            ${pilihanLaporanHtml(idTim, 'tim', window.SIPohon.TIM, laporan.tim, 'Pilih tim...', !aktif || tahap !== 2)}
            <button class="tombol tombol-sekunder tombol-kecil" type="button" data-aksi="tugaskan"${tombolNonaktif(!aktif || tahap !== 2, alasanNonaktif)}>Tugaskan Tim Lapangan</button>
          </div>
          <div class="laporan-aksi-grup">
            <label class="sr-only" for="${esc(idSub)}">Sub-tahap pengerjaan untuk ${esc(kode)}</label>
            ${pilihanLaporanHtml(idSub, 'subtahap', opsiSub, laporan.subTahap, 'Pilih sub-tahap...', !aktif || (tahap !== 3 && tahap !== 4))}
            <button class="tombol tombol-sekunder tombol-kecil" type="button" data-aksi="mulai"${tombolNonaktif(!aktif || (tahap !== 3 && tahap !== 4), alasanNonaktif)}>${tahap === 4 ? 'Simpan Sub-tahap' : 'Mulai Pengerjaan'}</button>
          </div>
          <button class="tombol tombol-sekunder tombol-kecil" type="button" data-aksi="selesai"${tombolNonaktif(!aktif || tahap !== 4, alasanNonaktif)}>Tandai Selesai</button>
          <button class="tombol tombol-sekunder tombol-kecil" type="button" data-aksi="duplikat"${tombolNonaktif(!aktif || tahap !== 1, alasanNonaktif)}>Tandai Duplikat</button>
          <button class="tombol tombol-sekunder tombol-kecil" type="button" data-aksi="tidak-valid"${tombolNonaktif(!aktif || (tahap !== 1 && tahap !== 2), alasanNonaktif)}>Tandai Tidak Valid</button>
          ${aktif ? '' : '<p class="laporan-segera">Laporan ' + esc(labelStatusLaporan(status)) + ' — tidak ada tindak lanjut.</p>'}
          <p class="pesan-error laporan-pesan" data-pesan role="alert" hidden></p>
        </div>
      </article>
    `;
  }

  function laporanKosongHtml() {
    return `
      <div class="keadaan-kosong laporan-kosong">
        <h3>Belum ada laporan warga</h3>
        <p class="teks-redup">Laporan baru dari halaman publik akan muncul di sini.</p>
      </div>
    `;
  }

  function notifikasiLaporanHtml(laporan) {
    const tahap = Number(laporan.tahap) || 1;
    const pohon = cariPohon(laporan.idPohon);
    const kelasTitik = tahap === 1 ? 'notif-baru' : 'notif-diproses';

    return `
      <button class="notif-laporan" type="button" data-buka-laporan title="${esc(laporan.deskripsi)}">
        <span class="notif-titik ${kelasTitik}" aria-hidden="true"></span>
        <span class="notif-isi">
          <span class="notif-kepala">
            <span class="notif-pohon">${esc(laporan.idPohon)}${pohon ? ' · ' + esc(pohon.nama) : ''}</span>
            <span class="notif-waktu">Anonim (${esc(window.SIPohon.waktuRelatif(laporan.waktu))})</span>
          </span>
          <span class="notif-cuplikan">${esc(laporan.deskripsi)}</span>
        </span>
      </button>
    `;
  }

  function notifikasiKosongHtml() {
    return `
      <div class="notif-kosong">
        <p>Belum ada laporan warga.</p>
      </div>
    `;
  }

  function renderLaporan() {
    const aktif = laporanAktif();
    const arsip = laporanArsip();

    // Panel "Laporan Terbaru" dan metrik hanya memakai laporan Aktif.
    if (el.daftarLaporan) {
      el.daftarLaporan.innerHTML = aktif.length
        ? aktif.slice(0, 5).map(notifikasiLaporanHtml).join('')
        : notifikasiKosongHtml();
    }

    if (el.daftarLaporanLengkap) {
      el.daftarLaporanLengkap.innerHTML = aktif.length
        ? aktif.map(laporanKartuHtml).join('')
        : laporanKosongHtml();
    }

    if (el.tabLaporanAktif) {
      el.tabLaporanAktif.textContent = 'Aktif (' + aktif.length + ')';
      el.tabLaporanAktif.classList.toggle('aktif', tabLaporan === 'aktif');
      el.tabLaporanAktif.setAttribute('aria-selected', String(tabLaporan === 'aktif'));
      el.tabLaporanAktif.tabIndex = tabLaporan === 'aktif' ? 0 : -1;
    }
    if (el.tabLaporanArsip) {
      el.tabLaporanArsip.textContent = 'Arsip (' + arsip.length + ')';
      el.tabLaporanArsip.classList.toggle('aktif', tabLaporan === 'arsip');
      el.tabLaporanArsip.setAttribute('aria-selected', String(tabLaporan === 'arsip'));
      el.tabLaporanArsip.tabIndex = tabLaporan === 'arsip' ? 0 : -1;
    }
    if (el.panelLaporanAktif) el.panelLaporanAktif.hidden = tabLaporan !== 'aktif';
    if (el.panelLaporanArsip) el.panelLaporanArsip.hidden = tabLaporan !== 'arsip';

    renderTabelArsip(arsip);

    if (el.ringkasanLaporan) {
      const berjalan = aktif.filter((laporan) => Number(laporan.tahap) < 5).length;
      el.ringkasanLaporan.textContent = aktif.length + ' laporan · ' + berjalan + ' berjalan';
    }
  }

  // Kerangka daftar laporan memakai grid yang sama dengan kartu akhir. Begitu
  // renderLaporan() mengisi wadahnya, seluruh kerangka otomatis terhapus.
  function kerangkaLaporanHtml() {
    return `
      <div class="laporan-kartu kerangka-laporan" data-skeleton aria-hidden="true">
        <div class="kerangka-laporan-kepala">
          <div class="kerangka-laporan-teks">
            <div class="skeleton skeleton-laporan-kode"></div>
            <div class="skeleton skeleton-laporan-pohon"></div>
          </div>
          <div class="skeleton skeleton-laporan-badge"></div>
        </div>
        <div class="skeleton skeleton-laporan-cuplikan"></div>
        <div class="skeleton skeleton-laporan-meta"></div>
        <div class="laporan-aksi">
          <div class="skeleton skeleton-laporan-tombol"></div>
          <div class="skeleton skeleton-laporan-tombol"></div>
          <div class="skeleton skeleton-laporan-grup"></div>
          <div class="skeleton skeleton-laporan-grup"></div>
          <div class="skeleton skeleton-laporan-tombol"></div>
          <div class="skeleton skeleton-laporan-tombol"></div>
          <div class="skeleton skeleton-laporan-tombol"></div>
        </div>
      </div>
    `;
  }

  function tampilkanKerangkaLaporan() {
    if (!el.daftarLaporanLengkap) return false;
    el.daftarLaporanLengkap.innerHTML = Array.from({ length: 5 }, kerangkaLaporanHtml).join('');
    return true;
  }

  function bukaLaporanPertama() {
    const adaKerangka = tampilkanKerangkaLaporan();
    const tampilkanIsi = () => {
      renderLaporan();
      mainkanMasukMenu('laporan', el.daftarLaporanLengkap, '.laporan-kartu, .laporan-kosong');
    };

    if (!adaKerangka) {
      tampilkanIsi();
      return;
    }

    // Tunggu pemuatan data yang sedang berjalan, lalu beri satu frame agar
    // kerangka sempat tampil sebelum diganti isi sebenarnya.
    const tungguData = janjiMuat
      ? Promise.resolve(janjiMuat).catch(() => {})
      : Promise.resolve();
    const beriSatuFrame = () => new Promise((selesai) => {
      if (typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(() => window.requestAnimationFrame(selesai));
      } else {
        window.setTimeout(selesai, 16);
      }
    });

    tungguData.then(beriSatuFrame).then(tampilkanIsi);
  }

  function labelStatusLaporan(status) {
    const peta = { aktif: 'Aktif', duplikat: 'Duplikat', tidak_valid: 'Tidak valid' };
    return peta[status] || status || '-';
  }

  function laporanArsipTersaring(arsip) {
    const kueri = teksAman(el.inputCariArsip && el.inputCariArsip.value)
      .trim().toLowerCase();
    if (!kueri) return arsip;

    return arsip.filter((laporan) => {
      const pohon = cariPohon(laporan.idPohon);
      return [
        laporan.id,
        kodeLaporan(laporan),
        laporan.idPohon,
        pohon ? pohon.nama : ''
      ].some((nilai) => teksAman(nilai).toLowerCase().includes(kueri));
    });
  }

  function barisArsipHtml(laporan) {
    const pohon = cariPohon(laporan.idPohon);
    const deskripsi = teksAman(laporan.deskripsi);
    const cuplikan = deskripsi.length > 90
      ? deskripsi.slice(0, 87) + '…'
      : deskripsi;
    const foto = statusFoto(laporan);
    const kelasHasil = hasilArsip(laporan) === 'Selesai'
      ? 'badge-aman'
      : 'badge-perhatian';

    return `
      <tr class="baris-arsip" data-laporan="${esc(laporan.id)}">
        <td class="sel-kode">${esc(kodeLaporan(laporan))}</td>
        <td>${esc(laporan.idPohon)}${pohon
          ? '<br><span class="teks-redup">' + esc(pohon.nama) + '</span>'
          : ''}</td>
        <td>${esc(cuplikan)}</td>
        <td><span class="badge ${kelasHasil}">${esc(hasilArsip(laporan))}</span></td>
        <td>${esc(tanggalPenutup(laporan))}</td>
        <td><span class="badge ${foto === 'Ada' ? 'badge-dikerjakan' : 'badge-belum'}">${foto}</span></td>
        <td>
          <div class="aksi-tabel">
            <button class="tombol tombol-sekunder tombol-kecil" type="button" data-aksi="detail-arsip">Lihat detail</button>
            ${foto === 'Ada'
              ? '<button class="tombol tombol-sekunder tombol-kecil" type="button" data-aksi="hapus-foto">Hapus foto</button>'
              : ''}
            <button class="tombol tombol-bahaya tombol-kecil" type="button" data-aksi="hapus-laporan">Hapus laporan</button>
          </div>
        </td>
      </tr>
    `;
  }

  function renderTabelArsip(arsip) {
    if (!el.isiTabelArsip) return;
    const daftar = laporanArsipTersaring(arsip);

    el.isiTabelArsip.innerHTML = daftar.length
      ? daftar.map(barisArsipHtml).join('')
      : '<tr><td colspan="7"><div class="keadaan-kosong"><p class="teks-redup">Tidak ada laporan arsip yang cocok.</p></div></td></tr>';

    if (el.statusArsip) {
      el.statusArsip.textContent = daftar.length === arsip.length
        ? arsip.length + ' laporan di arsip.'
        : daftar.length + ' dari ' + arsip.length + ' laporan di arsip.';
    }

    // Pemuatan otomatis tidak boleh membuka kembali tombol saat aksi berjalan.
    if (sedangMenghapusArsip || sedangBersihkanFoto) {
      el.isiTabelArsip.querySelectorAll('[data-aksi]').forEach((tombol) => {
        tombol.disabled = true;
      });
    }
  }

  function isiDetailLaporan(laporan) {
    const pohon = cariPohon(laporan.idPohon);
    const tahap = Number(laporan.tahap) || 1;
    const kode = kodeLaporan(laporan);
    const label = window.SIPohon.labelTahapLengkap(tahap, laporan.subTahap);
    const waktu = window.SIPohon.waktuRelatif(laporan.waktu);
    const tanggal = window.SIPohon.formatTanggalIndonesia(laporan.waktu);
    const status = laporan.status || 'aktif';
    const statusHtml = '<span class="badge ' +
      (status === 'aktif' ? 'badge-aman' : 'badge-perhatian') + '">' +
      esc(labelStatusLaporan(status)) + '</span>';

    el.detailLaporanKode.textContent = kode;
    el.detailLaporanJudul.textContent = 'Detail Laporan Warga';
    el.detailLaporanMeta.textContent =
      laporan.idPohon + (pohon ? ' · ' + pohon.nama : '') + ' · Anonim (' + waktu + ')';
    el.detailLaporanBadge.className = 'badge ' + kelasTahap(tahap);
    el.detailLaporanBadge.textContent = label;
    el.detailLaporanDeskripsi.textContent = laporan.deskripsi;

    // Foto memakai signed URL 5 menit, jadi diisi setelah dialog dibuka.
    el.detailLaporanFoto.removeAttribute('src');
    el.detailLaporanFoto.alt = 'Foto laporan ' + kode;
    el.detailLaporanFotoWadah.hidden = statusFoto(laporan) !== 'Ada';

    el.detailLaporanRincian.innerHTML = [
      barisRincian('Status laporan', statusHtml),
      status !== 'aktif' && laporan.alasanStatus
        ? barisRincian('Alasan status', esc(laporan.alasanStatus))
        : '',
      barisRincian('Tahap saat ini', esc(label)),
      barisRincian('Tim lapangan', laporan.tim
        ? esc(laporan.tim)
        : '<span class="teks-redup">Belum ditugaskan</span>'),
      barisRincian('Sub-tahap', laporan.subTahap
        ? esc(window.SIPohon.labelSubTahap(laporan.subTahap))
        : '<span class="teks-redup">Belum ada</span>'),
      barisRincian('Catatan pelapor', laporan.catatanPelapor
        ? esc(laporan.catatanPelapor)
        : '<span class="teks-redup">Tidak ada</span>'),
      barisRincian('Catatan hasil', laporan.catatanHasil
        ? esc(laporan.catatanHasil)
        : '<span class="teks-redup">Belum ada</span>'),
      barisRincian('Status foto', statusFoto(laporan)),
      barisRincian('Terakhir diperbarui', esc(tanggalPenutup(laporan))),
      barisRincian('Waktu laporan', esc(tanggal)),
      barisRincian('Perkiraan selesai', esc(window.SIPohon.perkiraanSelesai(laporan)))
    ].filter(Boolean).join('');

    el.detailLaporanTautan.href = 'index.html?id=' + encodeURIComponent(laporan.idPohon);
    el.detailLaporanTautan.target = '_blank';
    el.detailLaporanTautan.rel = 'noopener';
    el.detailLaporanTautan.textContent = 'Lihat halaman publik';

    // Kolom opsional pada panel detail diisi dari data terbaru.
    if (el.catatanPelapor) el.catatanPelapor.value = laporan.catatanPelapor || '';
    if (el.perkiraanSelesai) {
      el.perkiraanSelesai.value = /^\d{4}-\d{2}-\d{2}$/.test(laporan.perkiraanSelesai || '')
        ? laporan.perkiraanSelesai
        : '';
    }
    if (el.errorCatatanLaporan) {
      el.errorCatatanLaporan.textContent = '';
      el.errorCatatanLaporan.hidden = true;
    }
  }

  async function muatFotoDetailLaporan(laporan) {
    if (!el.detailLaporanFotoWadah) return;
    const urutan = ++urutanFotoLaporan;
    const kode = kodeLaporan(laporan);

    if (!laporan.fotoPath || statusFoto(laporan) !== 'Ada') {
      el.detailLaporanFoto.removeAttribute('src');
      el.detailLaporanFotoWadah.hidden = true;
      return;
    }

    el.detailLaporanFoto.removeAttribute('src');
    el.detailLaporanFoto.alt = 'Foto laporan ' + kode;
    el.detailLaporanFotoWadah.hidden = false;
    el.detailLaporanFotoWadah.classList.add('foto-memuat');

    try {
      const tautan = await window.SIPohon.urlFotoLaporan(laporan.fotoPath);
      // Tautan lama tidak boleh menimpa foto laporan lain setelah refresh.
      if (urutan !== urutanFotoLaporan || !el.dialogLaporan.open) return;
      if (el.detailLaporanKode.textContent !== kode) return;
      el.detailLaporanFoto.src = tautan;
    } catch (kesalahan) {
      if (urutan !== urutanFotoLaporan) return;
      el.detailLaporanFoto.removeAttribute('src');
      el.detailLaporanFotoWadah.hidden = true;
      if (kesalahan && kesalahan.kode === 'sessie') {
        alihkanKeLogin();
      } else {
        tampilkanToast('Foto laporan belum dapat ditampilkan. Buka detail laporan kembali untuk mencoba.');
      }
    } finally {
      el.detailLaporanFotoWadah.classList.remove('foto-memuat');
    }
  }

  async function bukaDetailLaporan(idLaporan) {
    const laporan = cariLaporan(idLaporan);
    if (!laporan) return false;

    idLaporanDetailAktif = laporan.id;
    isiDetailLaporan(laporan);
    bukaDialog(el.dialogLaporan);
    await muatFotoDetailLaporan(laporan);

    return true;
  }

  function tutupDetailLaporan() {
    tutupDialog(el.dialogLaporan);
    idLaporanDetailAktif = null;
  }

  function tampilkanPesanLaporan(kartu, pesan) {
    if (!kartu) return;
    const wadah = kartu.querySelector('[data-pesan]');
    if (!wadah) return;
    wadah.textContent = pesan;
    wadah.hidden = false;
  }

  function bersihkanPesanLaporan(kartu) {
    if (!kartu) return;
    const wadah = kartu.querySelector('[data-pesan]');
    if (!wadah) return;
    wadah.textContent = '';
    wadah.hidden = true;
  }

  function cariKartuLaporan(id) {
    if (!el.daftarLaporanLengkap) return null;
    return Array.from(el.daftarLaporanLengkap.querySelectorAll('.laporan-kartu'))
      .find((kartu) => kartu.getAttribute('data-laporan') === String(id)) || null;
  }

  function tampilkanErrorDialog(wadah, pesan) {
    if (!wadah) return;
    wadah.textContent = pesan;
    wadah.hidden = false;
  }

  function bersihkanErrorDialog(wadah) {
    if (!wadah) return;
    wadah.textContent = '';
    wadah.hidden = true;
  }

  function perbaruiPenghitung(textarea, wadah) {
    if (!textarea || !wadah) return;
    const batas = Number(textarea.getAttribute('maxlength')) || 300;
    wadah.textContent = textarea.value.length + ' dari ' + batas + ' karakter';
  }

  function pasangPenghitung(textarea, wadah) {
    if (!textarea) return;
    perbaruiPenghitung(textarea, wadah);
    textarea.addEventListener('input', () => perbaruiPenghitung(textarea, wadah));
  }

  // Kunci seluruh tombol aksi selama permintaan berjalan untuk mencegah klik ganda.
  function kunciTombolAksiLaporan() {
    const sasaran = '.laporan-kartu [data-aksi], .laporan-kartu [data-pilih], ' +
      '.tabel-arsip [data-aksi], [data-simpan-laporan]';
    document.querySelectorAll(sasaran).forEach((elemen) => {
      elemen.disabled = true;
    });
  }

  function bukaKunciTombolAksiLaporan() {
    document.querySelectorAll('[data-simpan-laporan]').forEach((tombol) => {
      tombol.disabled = false;
    });
    // Kartu dibangun ulang sehingga status tombol kembali sesuai tahap terkini.
    renderLaporan();
  }

  function validasiAksiLaporan(laporan, aksi) {
    const status = laporan.status || 'aktif';
    const tahap = Number(laporan.tahap) || 1;
    if (status !== 'aktif') {
      return 'Laporan ' + labelStatusLaporan(status) + ' tidak dapat dilanjutkan.';
    }
    const tahapDiizinkan = {
      verifikasi: [1],
      tugaskan: [2],
      mulai: [3, 4],
      selesai: [4],
      duplikat: [1],
      'tidak-valid': [1, 2]
    }[aksi] || [];
    if (!tahapDiizinkan.includes(tahap)) {
      return 'Aksi ini tidak tersedia pada tahap laporan saat ini. Muat ulang daftar bila perlu.';
    }
    return null;
  }

  async function jalankanPerubahanLaporan(laporan, perubahan, tahapLama, kartu, dialog, wadahError) {
    if (sedangMenyimpanLaporan) return false;
    sedangMenyimpanLaporan = true;
    kunciTombolAksiLaporan();
    bersihkanErrorDialog(wadahError);
    bersihkanPesanLaporan(kartu);

    let pesanKesalahan = '';
    try {
      const api = window.SIPohon;
      if (!api || typeof api.ubahLaporanServer !== 'function') {
        throw new Error('Layanan penyimpanan laporan belum tersedia.');
      }
      await api.ubahLaporanServer(laporan.id, perubahan, tahapLama);
      // Daftar, metrik, dan peta semuanya berasal dari satu pemuatan ulang ini.
      await muatDataServer(true);
      if (dialog && dialog.open) tutupDialog(dialog);
      if (el.dialogLaporan && el.dialogLaporan.open && idLaporanDetailAktif !== null) {
        const terbaru = cariLaporan(idLaporanDetailAktif);
        if (terbaru) isiDetailLaporan(terbaru);
      }
      tampilkanToast('Berhasil');
      return true;
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode === 'sessie') {
        alihkanKeLogin();
        return false;
      }
      pesanKesalahan = kesalahan && kesalahan.pesan
        ? kesalahan.pesan
        : 'Perubahan laporan gagal disimpan. Silakan coba lagi.';
      return false;
    } finally {
      sedangMenyimpanLaporan = false;
      bukaKunciTombolAksiLaporan();
      if (pesanKesalahan) {
        tampilkanErrorDialog(wadahError, pesanKesalahan);
        tampilkanPesanLaporan(cariKartuLaporan(laporan.id) || kartu, pesanKesalahan);
      }
    }
  }

  function verifikasiLaporan(laporan, kartu) {
    const pesan = validasiAksiLaporan(laporan, 'verifikasi');
    if (pesan) {
      tampilkanPesanLaporan(kartu, pesan);
      return;
    }
    jalankanPerubahanLaporan(laporan, { tahap: 2 }, 1, kartu, null, null);
  }

  function tugaskanLaporan(laporan, kartu) {
    const pesan = validasiAksiLaporan(laporan, 'tugaskan');
    if (pesan) {
      tampilkanPesanLaporan(kartu, pesan);
      return;
    }
    const pilihan = kartu ? kartu.querySelector('[data-pilih="tim"]') : null;
    const tim = pilihan ? String(pilihan.value || '').trim() : '';
    if (!window.SIPohon.TIM.includes(tim)) {
      tampilkanPesanLaporan(kartu, 'Pilih tim lapangan terlebih dahulu.');
      return;
    }
    jalankanPerubahanLaporan(laporan, { tahap: 3, tim }, 2, kartu, null, null);
  }

  function mulaiLaporan(laporan, kartu) {
    const pesan = validasiAksiLaporan(laporan, 'mulai');
    if (pesan) {
      tampilkanPesanLaporan(kartu, pesan);
      return;
    }
    const pilihan = kartu ? kartu.querySelector('[data-pilih="subtahap"]') : null;
    const subTahap = pilihan ? String(pilihan.value || '').trim() : '';
    const urutan = window.SIPohon.SUB_TAHAP_SERVER.indexOf(subTahap);
    if (urutan === -1) {
      tampilkanPesanLaporan(kartu, 'Pilih sub-tahap pengerjaan terlebih dahulu.');
      return;
    }

    const tahap = Number(laporan.tahap) || 1;
    if (tahap === 4) {
      const saatIni = window.SIPohon.SUB_TAHAP_SERVER.indexOf(laporan.subTahap);
      if (saatIni >= 0 && urutan <= saatIni) {
        tampilkanPesanLaporan(kartu, 'Pilih sub-tahap berikutnya.');
        return;
      }
      jalankanPerubahanLaporan(laporan, { subTahap }, 4, kartu, null, null);
      return;
    }
    jalankanPerubahanLaporan(laporan, { tahap: 4, subTahap }, 3, kartu, null, null);
  }

  function bukaDialogSelesai(laporan) {
    laporanAksiAktif = laporan;
    el.selesaiKode.textContent = kodeLaporan(laporan);
    el.catatanHasil.value = '';
    perbaruiPenghitung(el.catatanHasil, el.penghitungCatatanHasil);
    bersihkanErrorDialog(el.errorSelesai);
    bukaDialog(el.dialogSelesai);
    el.catatanHasil.focus();
  }

  async function kirimSelesai(peristiwa) {
    peristiwa.preventDefault();
    const laporan = laporanAksiAktif;
    if (!laporan) return;
    const teks = String(el.catatanHasil.value || '').trim();
    if (teks.length < 5 || teks.length > 300) {
      tampilkanErrorDialog(el.errorSelesai, 'Catatan hasil wajib 5 sampai 300 karakter.');
      el.catatanHasil.focus();
      return;
    }
    const berhasil = await jalankanPerubahanLaporan(
      laporan,
      { tahap: 5, catatanHasil: teks },
      4,
      cariKartuLaporan(laporan.id),
      el.dialogSelesai,
      el.errorSelesai
    );
    if (berhasil) laporanAksiAktif = null;
  }

  function bukaDialogDuplikat(laporan) {
    laporanAksiAktif = laporan;
    el.duplikatKode.textContent = kodeLaporan(laporan);
    const kandidat = daftarLaporan.filter((item) =>
      String(item.id) !== String(laporan.id) &&
      item.idPohon === laporan.idPohon &&
      (item.status || 'aktif') === 'aktif'
    );
    const opsi = kandidat.map((item) =>
      '<option value="' + esc(item.id) + '">' + esc(kodeLaporan(item)) + '</option>'
    ).join('');
    el.laporanUtamaPilihan.innerHTML = '<option value="">Tidak ada (opsional)</option>' + opsi;
    el.bantuanLaporanUtama.textContent = kandidat.length
      ? 'Opsional. Pilih laporan aktif lain pada pohon yang sama agar pelapor mengikuti progresnya.'
      : 'Belum ada laporan aktif lain pada pohon ini. Biarkan pilihan kosong.';
    bersihkanErrorDialog(el.errorDuplikat);
    bukaDialog(el.dialogDuplikat);
    el.laporanUtamaPilihan.focus();
  }

  async function kirimDuplikat(peristiwa) {
    peristiwa.preventDefault();
    const laporan = laporanAksiAktif;
    if (!laporan) return;
    const utama = String(el.laporanUtamaPilihan.value || '').trim();
    const berhasil = await jalankanPerubahanLaporan(
      laporan,
      { status: 'duplikat', laporanUtamaId: utama || null },
      Number(laporan.tahap) || 1,
      cariKartuLaporan(laporan.id),
      el.dialogDuplikat,
      el.errorDuplikat
    );
    if (berhasil) laporanAksiAktif = null;
  }

  function bukaDialogTidakValid(laporan) {
    laporanAksiAktif = laporan;
    el.tidakValidKode.textContent = kodeLaporan(laporan);
    el.alasanTidakValid.value = '';
    perbaruiPenghitung(el.alasanTidakValid, el.penghitungAlasanTidakValid);
    bersihkanErrorDialog(el.errorTidakValid);
    bukaDialog(el.dialogTidakValid);
    el.alasanTidakValid.focus();
  }

  async function kirimTidakValid(peristiwa) {
    peristiwa.preventDefault();
    const laporan = laporanAksiAktif;
    if (!laporan) return;
    const alasan = String(el.alasanTidakValid.value || '').trim();
    if (alasan.length < 5 || alasan.length > 300) {
      tampilkanErrorDialog(el.errorTidakValid, 'Alasan wajib 5 sampai 300 karakter.');
      el.alasanTidakValid.focus();
      return;
    }
    const berhasil = await jalankanPerubahanLaporan(
      laporan,
      { status: 'tidak_valid', alasanStatus: alasan },
      Number(laporan.tahap) || 1,
      cariKartuLaporan(laporan.id),
      el.dialogTidakValid,
      el.errorTidakValid
    );
    if (berhasil) laporanAksiAktif = null;
  }

  async function kirimCatatanDetail(peristiwa) {
    peristiwa.preventDefault();
    const laporan = cariLaporan(idLaporanDetailAktif);
    if (!laporan) return;
    const catatanPelapor = String(el.catatanPelapor.value || '').trim();
    const perkiraanSelesai = String(el.perkiraanSelesai.value || '').trim();
    await jalankanPerubahanLaporan(
      laporan,
      { catatanPelapor, perkiraanSelesai },
      Number(laporan.tahap) || 1,
      cariKartuLaporan(laporan.id),
      null,
      el.errorCatatanLaporan
    );
  }

  function jalankanAksiLaporan(kartu, aksi) {
    const id = kartu.getAttribute('data-laporan');
    const laporan = cariLaporan(id);
    if (!laporan) return;

    if (aksi === 'detail') {
      bukaDetailLaporan(id);
      return;
    }
    if (aksi === 'duplikat' || aksi === 'tidak-valid' || aksi === 'selesai') {
      const pesan = validasiAksiLaporan(laporan, aksi);
      if (pesan) {
        tampilkanPesanLaporan(kartu, pesan);
        return;
      }
      if (aksi === 'duplikat') bukaDialogDuplikat(laporan);
      else if (aksi === 'tidak-valid') bukaDialogTidakValid(laporan);
      else bukaDialogSelesai(laporan);
      return;
    }

    const pesan = validasiAksiLaporan(laporan, aksi);
    if (pesan) {
      tampilkanPesanLaporan(kartu, pesan);
      return;
    }
    if (aksi === 'verifikasi') verifikasiLaporan(laporan, kartu);
    else if (aksi === 'tugaskan') tugaskanLaporan(laporan, kartu);
    else if (aksi === 'mulai') mulaiLaporan(laporan, kartu);
  }

  function bukaMenuLaporan() {
    tutupDetail();
    tutupSemuaDialogLaporan();
    tampilkanTampilan('laporan');
    tutupSidebar(false);
  }

  function pasangDaftarLaporan() {
    if (el.daftarLaporan) {
      el.daftarLaporan.addEventListener('click', (peristiwa) => {
        const baris = peristiwa.target instanceof Element
          ? peristiwa.target.closest('[data-buka-laporan]')
          : null;
        if (baris) bukaMenuLaporan();
      });
    }

    if (el.tombolLihatSemuaLaporan) {
      el.tombolLihatSemuaLaporan.addEventListener('click', bukaMenuLaporan);
    }

    if (!el.daftarLaporanLengkap) return;

    el.daftarLaporanLengkap.addEventListener('click', (peristiwa) => {
      const tombol = peristiwa.target instanceof Element
        ? peristiwa.target.closest('[data-aksi]')
        : null;
      if (!tombol || tombol.disabled) return;
      const kartu = tombol.closest('.laporan-kartu');
      if (!kartu) return;
      jalankanAksiLaporan(kartu, tombol.getAttribute('data-aksi'));
    });
  }

  function tutupDialogAksi(dialog) {
    tutupDialog(dialog);
    laporanAksiAktif = null;
  }

  function tutupSemuaDialogLaporan() {
    tutupDialog(el.dialogLaporan);
    tutupDialog(el.dialogSelesai);
    tutupDialog(el.dialogDuplikat);
    tutupDialog(el.dialogTidakValid);
    tutupDialog(el.dialogHapusFoto);
    tutupDialog(el.dialogHapusLaporan);
    tutupDialog(el.dialogBersihkanFoto);
    idLaporanDetailAktif = null;
    idLaporanArsipDipilih = null;
    laporanAksiAktif = null;
  }

  function pasangTutupDialogAksi(dialog, tombolTutup, tombolBatal) {
    if (tombolTutup) tombolTutup.addEventListener('click', () => tutupDialogAksi(dialog));
    if (tombolBatal) tombolBatal.addEventListener('click', () => tutupDialogAksi(dialog));
    if (dialog) {
      dialog.addEventListener('click', (peristiwa) => {
        if (peristiwa.target === dialog) tutupDialogAksi(dialog);
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Arsip: tab, tabel, konfirmasi, dan pembersihan foto lama
  // ---------------------------------------------------------------------------

  function pesanRamahArsip(kesalahan, cadangan) {
    return kesalahan && (kesalahan.pesan || kesalahan.message)
      ? String(kesalahan.pesan || kesalahan.message)
      : cadangan;
  }

  function kunciTombolArsip() {
    document.querySelectorAll(
      '#isi-tabel-arsip [data-aksi], #tombol-bersihkan-foto-lama, [data-konfirmasi-arsip]'
    ).forEach((elemen) => {
      elemen.disabled = true;
    });
  }

  function bukaKunciTombolArsip() {
    document.querySelectorAll(
      '#tombol-bersihkan-foto-lama, [data-konfirmasi-arsip]'
    ).forEach((elemen) => {
      const selesaiBersihkan = elemen === el.konfirmasiBersihkanFoto &&
        el.ringkasanBersihkanFoto && !el.ringkasanBersihkanFoto.hidden;
      if (!selesaiBersihkan) elemen.disabled = false;
    });
    renderLaporan();
  }

  function pilihTabLaporan(nama) {
    tabLaporan = nama === 'arsip' ? 'arsip' : 'aktif';
    renderLaporan();
  }

  function bukaHapusFotoArsip(laporan) {
    if (statusFoto(laporan) !== 'Ada') return;
    idLaporanArsipDipilih = laporan.id;
    el.hapusFotoKode.textContent = kodeLaporan(laporan);
    bersihkanErrorDialog(el.errorHapusFoto);
    bukaDialog(el.dialogHapusFoto);
  }

  function bukaHapusLaporanArsip(laporan) {
    idLaporanArsipDipilih = laporan.id;
    el.hapusLaporanKode.textContent = kodeLaporan(laporan);

    const duplikat = daftarLaporan.filter((item) =>
      (item.status || 'aktif') === 'duplikat' &&
      String(item.laporanUtamaId) === String(laporan.id)
    );
    if (duplikat.length) {
      el.peringatanHapusLaporan.textContent =
        'Peringatan: laporan ini menjadi laporan utama bagi ' + duplikat.length +
        ' laporan duplikat. Laporan duplikat tetap ada, tetapi tidak lagi memiliki laporan utama.';
      el.peringatanHapusLaporan.hidden = false;
    } else {
      el.peringatanHapusLaporan.textContent = '';
      el.peringatanHapusLaporan.hidden = true;
    }

    bersihkanErrorDialog(el.errorHapusLaporan);
    bukaDialog(el.dialogHapusLaporan);
  }

  function bukaBersihkanFoto() {
    const daftar = fotoLamaArsip();
    if (!daftar.length) {
      tampilkanToast('Tidak ada foto arsip yang lebih tua dari ' + HARI_FOTO + ' hari.');
      return;
    }

    el.jumlahFotoLama.textContent = daftar.length + ' foto';
    el.pesanBersihkanFoto.textContent =
      'Ada ' + daftar.length + ' foto laporan arsip yang lebih tua dari ' + HARI_FOTO +
      ' hari. Foto akan dihapus permanen; teks laporan tetap tersimpan.';
    el.ringkasanBersihkanFoto.textContent = '';
    el.ringkasanBersihkanFoto.hidden = true;
    el.konfirmasiBersihkanFoto.hidden = false;
    bersihkanErrorDialog(el.errorBersihkanFoto);
    bukaDialog(el.dialogBersihkanFoto);
  }

  async function konfirmasiHapusArsip(jenis) {
    if (sedangMenghapusArsip) return;
    const laporan = cariLaporan(idLaporanArsipDipilih);
    if (!laporan) return;

    const dialog = jenis === 'foto' ? el.dialogHapusFoto : el.dialogHapusLaporan;
    const wadahError = jenis === 'foto' ? el.errorHapusFoto : el.errorHapusLaporan;
    const cadangan = jenis === 'foto'
      ? 'Foto laporan gagal dihapus. Silakan coba lagi.'
      : 'Laporan gagal dihapus. Silakan coba lagi.';
    const api = window.SIPohon;
    const fungsi = jenis === 'foto'
      ? api && api.hapusFotoLaporanServer
      : api && api.hapusLaporanServer;
    if (typeof fungsi !== 'function') {
      tampilkanErrorDialog(wadahError, 'Layanan penghapusan belum tersedia. Silakan muat ulang halaman.');
      return;
    }

    sedangMenghapusArsip = true;
    kunciTombolArsip();
    bersihkanErrorDialog(wadahError);

    try {
      await fungsi.call(api, laporan.id);
      // Pemuatan ulang memperbarui tab, metrik, dan panel tanpa refresh halaman.
      await muatDataServer(true);
      tutupDialog(dialog);
      idLaporanArsipDipilih = null;
      tampilkanToast('Berhasil');
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode === 'sessie') {
        alihkanKeLogin();
        return;
      }
      tampilkanErrorDialog(wadahError, pesanRamahArsip(kesalahan, cadangan));
    } finally {
      sedangMenghapusArsip = false;
      bukaKunciTombolArsip();
    }
  }

  async function konfirmasiBersihkanFoto() {
    if (sedangBersihkanFoto) return;
    const daftar = fotoLamaArsip();
    if (!daftar.length) {
      el.konfirmasiBersihkanFoto.hidden = true;
      el.ringkasanBersihkanFoto.textContent = 'Tidak ada foto lama yang perlu dibersihkan.';
      el.ringkasanBersihkanFoto.hidden = false;
      return;
    }

    const api = window.SIPohon;
    if (!api || typeof api.hapusFotoLaporanServer !== 'function') {
      tampilkanErrorDialog(el.errorBersihkanFoto, 'Layanan penghapusan foto belum tersedia. Silakan muat ulang halaman.');
      return;
    }

    sedangBersihkanFoto = true;
    kunciTombolArsip();
    bersihkanErrorDialog(el.errorBersihkanFoto);
    el.ringkasanBersihkanFoto.hidden = true;

    let berhasil = 0;
    let gagal = 0;
    try {
      for (const laporan of daftar) {
        try {
          await api.hapusFotoLaporanServer(laporan.id);
          berhasil += 1;
        } catch (kesalahan) {
          if (kesalahan && kesalahan.kode === 'sessie') {
            alihkanKeLogin();
            return;
          }
          gagal += 1;
        }
      }

      await muatDataServer(true);
      el.konfirmasiBersihkanFoto.hidden = true;
      el.ringkasanBersihkanFoto.textContent = 'Selesai: ' + berhasil + ' foto berhasil dihapus' +
        (gagal ? ', ' + gagal + ' gagal' : '') + '.';
      el.ringkasanBersihkanFoto.hidden = false;

      if (gagal) {
        tampilkanErrorDialog(
          el.errorBersihkanFoto,
          'Sebagian foto gagal dihapus. Periksa jaringan lalu coba lagi.'
        );
        tampilkanToast(berhasil + ' berhasil, ' + gagal + ' gagal');
      } else {
        tampilkanToast('Berhasil');
      }
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode === 'sessie') {
        alihkanKeLogin();
        return;
      }
      tampilkanErrorDialog(
        el.errorBersihkanFoto,
        pesanRamahArsip(kesalahan, 'Pembersihan foto gagal. Silakan coba lagi.')
      );
    } finally {
      sedangBersihkanFoto = false;
      bukaKunciTombolArsip();
    }
  }

  function pasangTutupDialogArsip(dialog, tombolTutup, tombolBatal, wadahError) {
    const tutup = () => {
      tutupDialog(dialog);
      idLaporanArsipDipilih = null;
      bersihkanErrorDialog(wadahError);
    };
    if (tombolTutup) tombolTutup.addEventListener('click', tutup);
    if (tombolBatal) tombolBatal.addEventListener('click', tutup);
    if (dialog) {
      dialog.addEventListener('click', (peristiwa) => {
        if (peristiwa.target === dialog) tutup();
      });
    }
  }

  function pasangArsip() {
    if (el.tabLaporanAktif) {
      el.tabLaporanAktif.addEventListener('click', () => pilihTabLaporan('aktif'));
    }
    if (el.tabLaporanArsip) {
      el.tabLaporanArsip.addEventListener('click', () => pilihTabLaporan('arsip'));
    }

    const tab = [el.tabLaporanAktif, el.tabLaporanArsip].filter(Boolean);
    tab.forEach((tombol, indeks) => {
      tombol.addEventListener('keydown', (peristiwa) => {
        const kunci = peristiwa.key;
        if (kunci !== 'ArrowLeft' && kunci !== 'ArrowRight' &&
            kunci !== 'Home' && kunci !== 'End') return;
        peristiwa.preventDefault();
        const berikut = kunci === 'Home'
          ? 0
          : kunci === 'End'
            ? tab.length - 1
            : (indeks + (kunci === 'ArrowRight' ? 1 : -1) + tab.length) % tab.length;
        tab[berikut].focus();
        pilihTabLaporan(tab[berikut].dataset.tabLaporan);
      });
    });

    if (el.formCariArsip) {
      el.formCariArsip.addEventListener('submit', (peristiwa) => peristiwa.preventDefault());
    }
    if (el.inputCariArsip) {
      el.inputCariArsip.addEventListener('input', () => renderTabelArsip(laporanArsip()));
    }
    if (el.tombolBersihkanFoto) {
      el.tombolBersihkanFoto.addEventListener('click', bukaBersihkanFoto);
    }

    if (el.isiTabelArsip) {
      el.isiTabelArsip.addEventListener('click', (peristiwa) => {
        const tombol = peristiwa.target instanceof Element
          ? peristiwa.target.closest('[data-aksi]')
          : null;
        if (!tombol || tombol.disabled) return;
        const baris = tombol.closest('.baris-arsip');
        const laporan = cariLaporan(baris && baris.getAttribute('data-laporan'));
        if (!laporan) return;

        const aksi = tombol.getAttribute('data-aksi');
        if (aksi === 'detail-arsip') bukaDetailLaporan(laporan.id);
        else if (aksi === 'hapus-foto') bukaHapusFotoArsip(laporan);
        else if (aksi === 'hapus-laporan') bukaHapusLaporanArsip(laporan);
      });
    }
  }

  function pasangDialogLaporan() {
    if (!el.dialogLaporan) return;

    el.tutupDialogLaporan.addEventListener('click', tutupDetailLaporan);

    el.dialogLaporan.addEventListener('click', (peristiwa) => {
      if (peristiwa.target === el.dialogLaporan) tutupDetailLaporan();
    });

    if (el.formCatatanLaporan) {
      el.formCatatanLaporan.addEventListener('submit', kirimCatatanDetail);
    }

    pasangTutupDialogAksi(el.dialogSelesai, el.tutupSelesai, el.batalSelesai);
    pasangTutupDialogAksi(el.dialogDuplikat, el.tutupDuplikat, el.batalDuplikat);
    pasangTutupDialogAksi(el.dialogTidakValid, el.tutupTidakValid, el.batalTidakValid);

    pasangTutupDialogArsip(el.dialogHapusFoto, el.tutupHapusFoto, el.batalHapusFoto, el.errorHapusFoto);
    pasangTutupDialogArsip(
      el.dialogHapusLaporan, el.tutupHapusLaporan, el.batalHapusLaporan, el.errorHapusLaporan
    );
    pasangTutupDialogArsip(
      el.dialogBersihkanFoto, el.tutupBersihkanFoto, el.batalBersihkanFoto, el.errorBersihkanFoto
    );
    if (el.konfirmasiHapusFoto) {
      el.konfirmasiHapusFoto.addEventListener('click', () => konfirmasiHapusArsip('foto'));
    }
    if (el.konfirmasiHapusLaporan) {
      el.konfirmasiHapusLaporan.addEventListener('click', () => konfirmasiHapusArsip('laporan'));
    }
    if (el.konfirmasiBersihkanFoto) {
      el.konfirmasiBersihkanFoto.addEventListener('click', konfirmasiBersihkanFoto);
    }

    if (el.formSelesai) el.formSelesai.addEventListener('submit', kirimSelesai);
    if (el.formDuplikat) el.formDuplikat.addEventListener('submit', kirimDuplikat);
    if (el.formTidakValid) el.formTidakValid.addEventListener('submit', kirimTidakValid);

    pasangPenghitung(el.catatanHasil, el.penghitungCatatanHasil);
    pasangPenghitung(el.alasanTidakValid, el.penghitungAlasanTidakValid);
  }

  // ---------------------------------------------------------------------------
  // Pencarian ID pohon
  // ---------------------------------------------------------------------------

  function bersihkanErrorCari() {
    el.errorCari.hidden = true;
    el.errorCari.textContent = '';
    el.inputCari.removeAttribute('aria-invalid');
  }

  function tampilkanErrorCari(pesan) {
    el.errorCari.textContent = pesan;
    el.errorCari.hidden = false;
    el.inputCari.setAttribute('aria-invalid', 'true');
    el.inputCari.focus();
  }

  function pasangPencarian() {
    el.formCari.addEventListener('submit', (peristiwa) => {
      peristiwa.preventDefault();
      const masukan = el.inputCari.value.trim();

      if (!masukan) {
        tampilkanErrorCari('Masukkan ID pohon terlebih dahulu.');
        return;
      }

      const kode = kodeKueri(masukan);
      const pohon = cariPohon(kode);

      if (!pohon) {
        tampilkanErrorCari('ID pohon "' + kode + '" tidak ditemukan. Periksa kembali kode pada papan pohon.');
        return;
      }

      bersihkanErrorCari();
      if (tampilanAktif !== 'data-pohon') tampilkanTampilan('dashboard');
      pusatkanKePin(pohon);
      sorotPin(pohon.id);
      idTerpilih = pohon.id;
      sorotBaris(pohon.id);
      fokusPin(pohon.id);
      el.statusCari.textContent = 'Pin ' + pohon.id + ' disorot di peta.';
      if (el.kartuPeta && typeof el.kartuPeta.scrollIntoView === 'function') {
        el.kartuPeta.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      bukaDetail(pohon.id);
    });

    el.inputCari.addEventListener('input', () => {
      bersihkanErrorCari();
      const masukan = el.inputCari.value.trim();

      if (!masukan) {
        idTerpilih = null;
        hapusSorotan();
        hapusSorotanBaris();
        el.statusCari.textContent = '';
        return;
      }

      const pohon = cariPohon(kodeKueri(masukan));
      if (!pohon) {
        idTerpilih = null;
        hapusSorotan();
        hapusSorotanBaris();
        el.statusCari.textContent = '';
        return;
      }

      sorotPin(pohon.id);
      idTerpilih = pohon.id;
      sorotBaris(pohon.id);
      el.statusCari.textContent = 'Pin ' + pohon.id + ' disorot di peta. Tekan Enter untuk membuka detail.';
    });
  }

  // ---------------------------------------------------------------------------
  // Jam dan tanggal WIB
  // ---------------------------------------------------------------------------

  function perbaruiWaktu() {
    const sekarang = new Date();
    el.tanggal.textContent = window.SIPohon.formatTanggalLengkapWIB(sekarang);
    el.jam.textContent = window.SIPohon.formatJamWIB(sekarang);
  }

  function mulaiWaktu() {
    perbaruiWaktu();
    if (jamInterval) window.clearInterval(jamInterval);
    jamInterval = window.setInterval(perbaruiWaktu, 1000);
  }

  // ---------------------------------------------------------------------------
  // Navigasi sidebar dan tampilan
  // ---------------------------------------------------------------------------

  function menuAktif(nama) {
    el.menu.forEach((tombol) => {
      const aktif = tombol.dataset.tampilan === nama;
      tombol.classList.toggle('aktif', aktif);
      if (aktif) tombol.setAttribute('aria-current', 'page');
      else tombol.removeAttribute('aria-current');
    });
  }

  // Satu peta dipakai bersama: berada di Dashboard, dan dipindah ke halaman
  // Data Pohon agar posisi pohon baru bisa dipilih di peta yang sama.
  function pindahkanPeta(keDataPohon) {
    if (!el.kartuPeta) return;
    let dipindah = false;
    if (keDataPohon) {
      if (el.slotPetaData && el.kartuPeta.parentElement !== el.slotPetaData) {
        el.slotPetaData.appendChild(el.kartuPeta);
        dipindah = true;
      }
    } else if (el.gridDasbor && el.kartuPeta.parentElement !== el.gridDasbor) {
      el.gridDasbor.insertBefore(el.kartuPeta, el.gridDasbor.firstChild);
      dipindah = true;
    }
    if (dipindah) mintaUkuranPeta();
  }

  function tampilkanTampilan(nama) {
    const tampilDashboard = nama === 'dashboard';
    const tampilLaporan = nama === 'laporan';
    const tampilData = nama === 'data-pohon';
    const tampilJenis = nama === 'jenis-pohon';
    const tampilJadwal = nama === 'jadwal';
    const tampilSegera = !tampilDashboard && !tampilLaporan && !tampilData && !tampilJenis && !tampilJadwal;
    const pertamaDibuka = !tampilanPernahDibuka[nama];

    tampilanAktif = nama;
    tampilanPernahDibuka[nama] = true;
    pindahkanPeta(tampilData);

    el.tampilanDashboard.hidden = !tampilDashboard;
    el.tampilanLaporan.hidden = !tampilLaporan;
    if (el.tampilanDataPohon) el.tampilanDataPohon.hidden = !tampilData;
    if (el.tampilanJenisPohon) el.tampilanJenisPohon.hidden = !tampilJenis;
    if (el.tampilanJadwal) el.tampilanJadwal.hidden = !tampilJadwal;
    el.tampilanSegera.hidden = !tampilSegera;

    // Peta sempat tersembunyi di halaman lain; ukur ulang setelah tampil.
    if (tampilDashboard || tampilData) mintaUkuranPeta();

    if (tampilLaporan) {
      if (pertamaDibuka) bukaLaporanPertama();
      else renderLaporan();
    }
    if (tampilJenis) {
      muatDanRenderJenis(true).then(() => {
        if (pertamaDibuka) {
          mainkanMasukMenu('jenis', el.tampilanJenisPohon, '.tabel-gulir');
        }
      });
    }
    if (tampilJadwal) {
      muatDanRenderJadwal(true).then(() => {
        if (pertamaDibuka) {
          mainkanMasukMenu('jadwal', el.tampilanJadwal, '.tabel-gulir');
        }
      });
    }

    if (tampilSegera) {
      el.deskripsiSegera.textContent = DESKRIPSI_SEGERA[nama] || 'Fitur ini akan tersedia pada versi berikutnya.';
    }

    menuAktif(nama);
  }

  function sidebarTerbuka() {
    return Boolean(el.sidebar && el.sidebar.classList.contains('terbuka'));
  }

  function layarSempitAtauSentuh() {
    if (window.innerWidth < 1024) return true;
    if (typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(hover: none)').matches ||
      window.matchMedia('(pointer: coarse)').matches;
  }

  function bukaSidebar() {
    if (!el.sidebar) return;
    if (timerTutupSidebar) {
      window.clearTimeout(timerTutupSidebar);
      timerTutupSidebar = null;
    }
    el.sidebar.classList.add('terbuka');
    if (el.tombolMenu) el.tombolMenu.setAttribute('aria-expanded', 'true');
  }

  function tutupSidebar(kembalikanFokus) {
    if (timerTutupSidebar) {
      window.clearTimeout(timerTutupSidebar);
      timerTutupSidebar = null;
    }
    if (el.sidebar) el.sidebar.classList.remove('terbuka');
    if (el.tombolMenu) el.tombolMenu.setAttribute('aria-expanded', 'false');
    if (kembalikanFokus) {
      // Di layar lebar tombol hamburger tersembunyi, jadi fokus kembali ke menu.
      const tombolMenuTerlihat = el.tombolMenu && el.tombolMenu.offsetParent !== null;
      if (tombolMenuTerlihat) {
        el.tombolMenu.focus();
      } else if (el.menu.length) {
        const aktif = el.menu.find((tombol) => tombol.classList.contains('aktif'));
        const tujuan = aktif || el.menu[0];
        if (document.activeElement === tujuan) {
          lewatiBukaKarenaFokus = false;
        } else {
          // Cegah fokus balik ini langsung membuka label lagi.
          lewatiBukaKarenaFokus = true;
          tujuan.focus();
        }
      }
    }
  }

  // Kursor yang keluar dari pil baru menutup label setelah jeda singkat.
  function jadwalkanTutupSidebar() {
    if (timerTutupSidebar) window.clearTimeout(timerTutupSidebar);
    timerTutupSidebar = window.setTimeout(() => {
      timerTutupSidebar = null;
      tutupSidebar(false);
    }, 300);
  }

  function pasangNavigasi() {
    // Fokus karena sentuhan tidak boleh membuka label sebelum ketukan pertama
    // sempat ditangani oleh tombol menu. Fokus dari keyboard tetap membuka.
    let inputKeyboardTerakhir = false;
    document.addEventListener('keydown', () => {
      inputKeyboardTerakhir = true;
    }, true);
    document.addEventListener('pointerdown', () => {
      inputKeyboardTerakhir = false;
    }, true);

    el.menu.forEach((tombol) => {
      tombol.addEventListener('click', (peristiwa) => {
        // Di layar sentuh/sempit, ketukan pertama membuka nama menu lebih dulu.
        if (peristiwa.detail !== 0 && layarSempitAtauSentuh() && !sidebarTerbuka()) {
          peristiwa.preventDefault();
          bukaSidebar();
          return;
        }

        const target = tombol.dataset.tampilan;
        tutupDetail();
        tutupSemuaDialogLaporan();
        tutupFormPohon();
        tutupFormJenis();
        tampilkanTampilan(target);
        if (layarSempitAtauSentuh()) tutupSidebar(false);
      });
    });

    const tautanPublik = el.sidebar
      ? el.sidebar.querySelector('.rail-tautan')
      : null;
    if (tautanPublik) {
      tautanPublik.addEventListener('click', (peristiwa) => {
        if (peristiwa.detail !== 0 && layarSempitAtauSentuh() && !sidebarTerbuka()) {
          peristiwa.preventDefault();
          bukaSidebar();
          return;
        }
        if (layarSempitAtauSentuh()) tutupSidebar(false);
      });
    }

    if (el.tombolKeluar) {
      el.tombolKeluar.addEventListener('click', (peristiwa) => {
        if (peristiwa.detail !== 0 && layarSempitAtauSentuh() && !sidebarTerbuka()) {
          peristiwa.preventDefault();
          peristiwa.stopImmediatePropagation();
          bukaSidebar();
        }
      }, true);
    }

    // Logo kini bagian dari oval: di layar sentuh ketukan pertama membuka oval lebih dulu.
    const tautanLogo = el.sidebar ? el.sidebar.querySelector('.rel-logo') : null;
    if (tautanLogo) {
      tautanLogo.addEventListener('click', (peristiwa) => {
        if (peristiwa.detail !== 0 && layarSempitAtauSentuh() && !sidebarTerbuka()) {
          peristiwa.preventDefault();
          bukaSidebar();
        }
      });
    }

    // Seluruh oval (logo, menu, keluar) menjadi satu area hover.
    const areaInteraktif = [el.sidebar].filter(Boolean);
    areaInteraktif.forEach((area) => {
      area.addEventListener('pointerenter', (peristiwa) => {
        if (peristiwa.pointerType !== 'touch') bukaSidebar();
      });

      area.addEventListener('pointerleave', (peristiwa) => {
        if (peristiwa.pointerType !== 'touch') jadwalkanTutupSidebar();
      });
    });

    if (el.sidebar) {
      el.sidebar.addEventListener('focusin', (peristiwa) => {
        if (lewatiBukaKarenaFokus) {
          lewatiBukaKarenaFokus = false;
          return;
        }
        if (el.tombolKeluar && el.tombolKeluar.contains(peristiwa.target)) {
          if (inputKeyboardTerakhir) bukaSidebar();
          return;
        }
        if (el.pil && el.pil.contains(peristiwa.target) && inputKeyboardTerakhir) {
          bukaSidebar();
        }
        if (peristiwa.target instanceof Element && peristiwa.target.closest('.rel-logo') && inputKeyboardTerakhir) {
          bukaSidebar();
        }
      });

      el.sidebar.addEventListener('focusout', (peristiwa) => {
        const tujuan = peristiwa.relatedTarget;
        const masihDiSidebar = el.sidebar.contains(tujuan);
        const masihDiArea = areaInteraktif.some((area) => area.contains(tujuan));
        if (!masihDiSidebar || !masihDiArea) {
          // Tutup jika fokus benar-benar keluar dari pil/keluar.
          const fokusKeluar = !areaInteraktif.some((area) => area.contains(tujuan));
          if (fokusKeluar) jadwalkanTutupSidebar();
        }
      });
    }

    el.kembaliDasbor.addEventListener('click', () => {
      tutupDetail();
      tutupSemuaDialogLaporan();
      tutupFormPohon();
      tutupFormJenis();
      tampilkanTampilan('dashboard');
      const menuDashboard = el.menu.find((tombol) => tombol.dataset.tampilan === 'dashboard');
      if (menuDashboard) menuDashboard.focus();
    });

    el.tombolMenu.addEventListener('click', (peristiwa) => {
      if (sidebarTerbuka()) {
        tutupSidebar(true);
        return;
      }
      bukaSidebar();
      if (peristiwa.detail === 0) {
        const pertama = el.sidebar.querySelector('.menu-dasbor');
        if (pertama) pertama.focus();
      }
    });

    document.addEventListener('pointerdown', (peristiwa) => {
      if (!sidebarTerbuka() || !el.sidebar) return;
      const target = peristiwa.target;
      if (target instanceof Node && el.sidebar.contains(target)) return;
      if (el.tombolMenu && target instanceof Node && el.tombolMenu.contains(target)) return;
      if (layarSempitAtauSentuh()) tutupSidebar(false);
    });

    document.addEventListener('keydown', (peristiwa) => {
      if (peristiwa.key === 'Escape' && sidebarTerbuka()) {
        tutupSidebar(true);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1024 && sidebarTerbuka()) {
        tutupSidebar(false);
      }
      mintaUkuranPeta();
    });
  }

  // ---------------------------------------------------------------------------
  // Tabel Data Pohon — satu tempat pengelolaan pohon
  // ---------------------------------------------------------------------------

  function labelLokasi(lokasiTipe) {
    return lokasiTipe === 'jalan' ? 'Di jalan sekitar taman' : 'Di dalam taman';
  }

  function barisTabelHtml(pohon) {
    const kelas = kelasStatus(pohon.status);
    const kesehatan = Math.max(0, Math.min(100, Number(pohon.kesehatan) || 0));
    const id = esc(pohon.id);
    const aria = pohon.id + ', ' + pohon.nama + ', ' + labelStatus(pohon.status) +
      '. Klik untuk menyorot pin di peta.';

    return `
      <tr class="baris-tabel" data-id="${id}" tabindex="0" aria-label="${esc(aria)}">
        <td class="sel-kode">${id}</td>
        <td class="sel-nama">${esc(pohon.nama)}</td>
        <td class="sel-latin">${esc(pohon.namaLatin || '-')}</td>
        <td class="sel-lokasi">${esc(labelLokasi(pohon.lokasiTipe))}</td>
        <td class="sel-status"><span class="badge badge-${kelas}">${esc(labelStatus(pohon.status))}</span></td>
        <td class="sel-kesehatan">
          <span class="nilai-kesehatan nilai-kesehatan-tabel">
            <span class="bar-kesehatan bar-${kelasKesehatan(kesehatan)}"><span style="width:${kesehatan}%"></span></span>
            <strong>${kesehatan}%</strong>
          </span>
        </td>
        <td class="sel-aksi">
          <div class="aksi-tabel">
            <button class="tombol tombol-sekunder tombol-kecil" type="button" data-aksi="ubah" data-id="${id}">Ubah</button>
            <button class="tombol tombol-bahaya tombol-kecil" type="button" data-aksi="hapus" data-id="${id}">Hapus</button>
            ${tautanPublikHtml(pohon.id)}
          </div>
        </td>
      </tr>
    `;
  }

  // Menyaring daftar pohon sesuai kolom cari (kode/nama) dan filter status/lokasi.
  function pohonTabelTersaring() {
    const mentah = el.inputCariTabel ? el.inputCariTabel.value.trim() : '';
    const kueri = mentah.toLowerCase();
    const kode = kodeKueri(mentah).toLowerCase();
    const status = el.filterStatus ? el.filterStatus.value : '';
    const lokasi = el.filterLokasi ? el.filterLokasi.value : '';

    return daftarPohon.filter((pohon) => {
      if (status && pohon.status !== status) return false;
      if (lokasi && (pohon.lokasiTipe || 'taman') !== lokasi) return false;
      if (kueri) {
        const cocokKode = pohon.id.toLowerCase().includes(kode);
        const cocokNama = pohon.nama.toLowerCase().includes(kueri);
        const cocokLatin = String(pohon.namaLatin || '').toLowerCase().includes(kueri);
        if (!cocokKode && !cocokNama && !cocokLatin) return false;
      }
      return true;
    });
  }

  function renderTabelPohon() {
    if (!el.isiTabel) return;
    const total = daftarPohon.length;
    const daftar = pohonTabelTersaring();

    if (el.jumlahTabel) {
      el.jumlahTabel.textContent = daftar.length === total
        ? total + ' pohon'
        : daftar.length + ' dari ' + total + ' pohon';
    }

    el.isiTabel.innerHTML = daftar.length
      ? daftar.map(barisTabelHtml).join('')
      : '<tr class="baris-kosong"><td colspan="7">Tidak ada pohon yang cocok dengan pencarian atau filter.</td></tr>';

    if (idTerpilih) sorotBaris(idTerpilih);
  }

  function sorotBaris(id) {
    if (!el.isiTabel) return;
    el.isiTabel.querySelectorAll('.baris-tabel').forEach((baris) => {
      baris.classList.toggle('baris-terpilih', baris.getAttribute('data-id') === id);
    });
  }

  function hapusSorotanBaris() {
    sorotBaris(null);
  }

  // Klik baris: sorot baris + pin dan pusatkan (zoom) peta ke pin.
  function pilihBaris(id) {
    const pohon = cariPohon(id);
    if (!pohon) return;
    idTerpilih = id;
    sorotBaris(id);
    sorotPin(id);
    pusatkanKePin(pohon);
    if (el.statusTabel) {
      el.statusTabel.textContent = 'Pohon ' + id + ' dipilih. Peta dipusatkan ke pin.';
    }
    if (el.kartuPeta && typeof el.kartuPeta.scrollIntoView === 'function') {
      el.kartuPeta.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function pasangTabelPohon() {
    if (el.formCariTabel) {
      el.formCariTabel.addEventListener('submit', (peristiwa) => {
        peristiwa.preventDefault();
        renderTabelPohon();
      });
    }
    if (el.inputCariTabel) el.inputCariTabel.addEventListener('input', renderTabelPohon);
    if (el.filterStatus) el.filterStatus.addEventListener('change', renderTabelPohon);
    if (el.filterLokasi) el.filterLokasi.addEventListener('change', renderTabelPohon);

    if (el.tombolTambahTabel) {
      el.tombolTambahTabel.addEventListener('click', () => {
        bukaFormPohon(null);
      });
    }

    if (!el.isiTabel) return;

    el.isiTabel.addEventListener('click', (peristiwa) => {
      const target = peristiwa.target instanceof Element ? peristiwa.target : null;
      if (!target || target.closest('a')) return;

      const tombol = target.closest('[data-aksi]');
      if (tombol) {
        if (tombol.disabled) return;
        peristiwa.stopPropagation();
        const id = tombol.getAttribute('data-id');
        if (tombol.getAttribute('data-aksi') === 'ubah') {
          const pohon = cariPohon(id);
          if (pohon) bukaFormPohon(pohon);
        } else if (tombol.getAttribute('data-aksi') === 'hapus') {
          bukaHapusPohon(id);
        }
        return;
      }

      const baris = target.closest('.baris-tabel');
      if (baris) pilihBaris(baris.getAttribute('data-id'));
    });

    el.isiTabel.addEventListener('keydown', (peristiwa) => {
      if (peristiwa.key !== 'Enter' && peristiwa.key !== ' ') return;
      const target = peristiwa.target instanceof Element ? peristiwa.target : null;
      if (!target || target.closest('a') || target.closest('[data-aksi]')) return;
      const baris = target.closest('.baris-tabel');
      if (!baris) return;
      peristiwa.preventDefault();
      pilihBaris(baris.getAttribute('data-id'));
    });
  }

  // ---------------------------------------------------------------------------
  // Kelola data pohon
  // ---------------------------------------------------------------------------

  // ---------------------------------------------------------------------------
  // Kelola data pohon
  // ---------------------------------------------------------------------------

  function petakanErrorForm() {
    return {
      jenis: { input: el.inputJenis, wadah: el.errorJenis },
      usia: { input: el.inputUsia, wadah: el.errorUsia },
      resapan: { input: el.inputResapan, wadah: el.errorResapan },
      liter: { input: el.inputLiter, wadah: el.errorLiter },
      pangkas: { input: el.inputPangkas, wadah: el.errorPangkas },
      kesehatan: { input: el.inputKesehatan, wadah: el.errorKesehatan },
      status: { input: el.inputStatus, wadah: el.errorStatus },
      lokasi: { input: el.inputLokasi, wadah: el.errorLokasi },
      posisi: { input: el.tombolPilihPosisi, wadah: el.errorPosisi }
    };
  }

  function tulisError(wadah, pesan) {
    if (!wadah) return;
    wadah.textContent = pesan;
    wadah.hidden = false;
  }

  // Pesan validasi tampil tepat di bawah kolom yang bermasalah.
  function tampilkanErrorForm(kolom, pesan) {
    const peta = petakanErrorForm();
    const target = kolom && kolom !== 'umum' ? peta[kolom] : null;
    if (target) {
      tulisError(target.wadah, pesan);
      if (target.input) target.input.setAttribute('aria-invalid', 'true');
      if (kolom === 'posisi' && el.wadahPosisi) el.wadahPosisi.classList.add('punya-error');
      return;
    }
    tulisError(el.errorForm, pesan);
  }

  function bersihkanErrorForm() {
    const peta = petakanErrorForm();
    Object.keys(peta).forEach((kunci) => {
      const wadah = peta[kunci].wadah;
      if (wadah) {
        wadah.hidden = true;
        wadah.textContent = '';
      }
      if (peta[kunci].input) peta[kunci].input.removeAttribute('aria-invalid');
    });
    if (el.errorForm) {
      el.errorForm.hidden = true;
      el.errorForm.textContent = '';
    }
    if (el.wadahPosisi) el.wadahPosisi.classList.remove('punya-error');
  }

  function tampilkanPosisiTerpilih() {
    if (!el.statusPosisi) return;
    const lat = Number((posisiPilih || {}).lat);
    const lng = Number((posisiPilih || {}).lng);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      el.statusPosisi.textContent = 'Posisi dipilih: lat ' +
        lat.toFixed(5).replace('.', ',') + ', lng ' +
        lng.toFixed(5).replace('.', ',') + '.';
    } else {
      el.statusPosisi.textContent = 'Posisi belum dipilih.';
    }
  }

  function perbaruiBantuanJenis() {
    if (!el.inputJenis || !el.bantuanJenis) return;
    const jenis = daftarJenisPohon.find(
      (item) => String(item.id) === String(el.inputJenis.value)
    );
    el.bantuanJenis.textContent = jenis && jenis.namaLatin
      ? 'Nama Latin: ' + jenis.namaLatin + '. Nama pohon diambil dari jenis ini.'
      : 'Nama dan nama Latin mengikuti jenis yang dipilih.';
  }

  async function isiPilihanJenis() {
    const api = window.SIPohon;
    if (!api || typeof api.muatJenisServer !== 'function') {
      daftarJenisPohon = [];
      tulisError(el.errorJenis, 'Daftar jenis pohon belum tersedia. Hubungi petugas DLH.');
      return false;
    }
    try {
      const hasil = await api.muatJenisServer();
      daftarJenisPohon = Array.isArray(hasil) ? hasil : [];
      const pilihan = ['<option value="">Pilih jenis pohon</option>'];
      daftarJenisPohon.forEach((jenis) => {
        pilihan.push('<option value="' + esc(jenis.id) + '">' + esc(jenis.nama) + '</option>');
      });
      if (el.inputJenis) el.inputJenis.innerHTML = pilihan.join('');
      return true;
    } catch (kesalahan) {
      daftarJenisPohon = [];
      tulisError(
        el.errorJenis,
        kesalahan && kesalahan.pesan
          ? kesalahan.pesan
          : 'Daftar jenis pohon gagal dimuat. Silakan coba lagi.'
      );
      return false;
    }
  }

  // Mengisi form dari data pohon. Tanpa argumen berarti mode tambah pohon.
  function isiFormPohon(pohon) {
    const resapan = (pohon && pohon.resapanAir) || {};

    // "dikerjakan" hanya tampil bila pohonnya memang sedang berstatus itu.
    // Buka pilihannya dulu agar select.value bisa diisi dengan aman.
    if (el.opsiDikerjakan) {
      el.opsiDikerjakan.hidden = !(pohon && pohon.status === 'dikerjakan');
    }

    if (!pohon) {
      el.judulForm.textContent = 'Tambah Pohon';
      el.subForm.textContent = 'Isi data pohon, lalu klik "Pilih posisi di peta".';
      el.formPohon.reset();
      el.inputKode.value = kodePohonBerikutnyaDariServer();
      el.inputJenis.value = '';
      el.inputUsia.value = 0;
      el.inputResapan.value = 'sedang';
      el.inputLiter.value = 0;
      el.inputPangkas.value = '';
      el.inputKesehatan.value = 75;
      el.inputStatus.value = 'aman';
      el.inputLokasi.value = 'taman';
      posisiPilih = null;
    } else {
      el.judulForm.textContent = 'Ubah Pohon ' + pohon.id;
      el.subForm.textContent = 'Perbarui data pohon. Klik "Pilih posisi di peta" bila ingin memindahkan pin.';
      el.inputKode.value = pohon.id;

      const cocokId = daftarJenisPohon.find(
        (jenis) => String(jenis.id) === String(pohon.jenisId)
      );
      const cocokNama = daftarJenisPohon.find((jenis) => jenis.nama === pohon.nama);
      el.inputJenis.value = cocokId
        ? String(cocokId.id)
        : cocokNama ? String(cocokNama.id) : '';

      el.inputUsia.value = Number.isFinite(Number(pohon.usia)) ? pohon.usia : 0;
      const tingkat = String(resapan.tingkat || 'sedang').toLowerCase();
      el.inputResapan.value = ['rendah', 'sedang', 'tinggi'].includes(tingkat) ? tingkat : 'sedang';
      el.inputLiter.value = Number.isFinite(Number(resapan.liter)) ? resapan.liter : 0;
      el.inputPangkas.value = /^\d{4}-\d{2}-\d{2}$/.test(pohon.jadwalPangkas || '')
        ? pohon.jadwalPangkas
        : '';
      el.inputKesehatan.value = Number.isFinite(Number(pohon.kesehatan)) ? pohon.kesehatan : 0;
      const status = ['aman', 'perhatian', 'kritis', 'dikerjakan'].includes(pohon.status)
        ? pohon.status
        : 'aman';
      el.inputStatus.value = status;
      el.inputLokasi.value = pohon.lokasiTipe === 'jalan' ? 'jalan' : 'taman';
      posisiPilih = koordinatPohon(pohon)
        ? { lat: Number(pohon.lat), lng: Number(pohon.lng) }
        : null;
    }

    perbaruiBantuanJenis();
    tampilkanPosisiTerpilih();
  }

  async function bukaFormPohon(pohon) {
    if (!el.panelForm) return;
    if (tampilanAktif !== 'data-pohon') tampilkanTampilan('data-pohon');
    if (el.tampilanDataPohon) el.tampilanDataPohon.classList.add('form-terbuka');
    idPohonDiubah = pohon ? pohon.id : null;
    batalPilihPosisi();
    bersihkanErrorForm();

    // Dialog dibuka non-modal agar peta di belakangnya tetap bisa diklik.
    if (typeof el.panelForm.show === 'function') {
      if (!el.panelForm.open) el.panelForm.show();
    } else {
      el.panelForm.setAttribute('open', '');
    }

    await isiPilihanJenis();
    isiFormPohon(pohon);

    // Mode klik peta hanya aktif setelah tombol "Pilih posisi di peta" ditekan.
    if (el.kartuPeta && typeof el.kartuPeta.scrollIntoView === 'function') {
      el.kartuPeta.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    if (el.inputJenis) window.setTimeout(() => el.inputJenis.focus({ preventScroll: true }), 40);
    mintaUkuranPeta();
  }

  function tutupFormPohon() {
    if (!el.panelForm) return;
    if (el.tampilanDataPohon) el.tampilanDataPohon.classList.remove('form-terbuka');
    batalPilihPosisi();
    idPohonDiubah = null;
    posisiPilih = null;
    if (el.panelForm.open && typeof el.panelForm.close === 'function') {
      el.panelForm.close();
    } else {
      el.panelForm.removeAttribute('open');
    }
    mintaUkuranPeta();
  }

  function aktifkanPilihPosisi() {
    if (!window.SIPohon || typeof window.SIPohon.pilihPosisi !== 'function') {
      tampilkanErrorForm('posisi', 'Peta belum siap. Coba lagi beberapa saat.');
      return;
    }
    window.SIPohon.pilihPosisi((titik) => {
      posisiPilih = { lat: Number(titik.lat), lng: Number(titik.lng) };
      tampilkanPosisiTerpilih();
      if (el.errorPosisi) {
        el.errorPosisi.hidden = true;
        el.errorPosisi.textContent = '';
      }
      if (el.wadahPosisi) el.wadahPosisi.classList.remove('punya-error');
      if (el.tombolPilihPosisi) el.tombolPilihPosisi.removeAttribute('aria-invalid');
    });
    // pilihPosisi() mengaktifkan mode dan menimpa teks posisi; tampilkan lagi.
    tampilkanPosisiTerpilih();
    if (el.statusZoom) el.statusZoom.textContent = 'Klik pada peta untuk menentukan posisi pin.';
  }

  function validasiFormPohon() {
    bersihkanErrorForm();
    let valid = true;
    const gagal = (kolom, pesan) => {
      tampilkanErrorForm(kolom, pesan);
      valid = false;
    };

    const jenisId = el.inputJenis ? String(el.inputJenis.value).trim() : '';
    if (!jenisId) gagal('jenis', 'Pilih jenis pohon terlebih dahulu.');

    const usia = Number(el.inputUsia ? el.inputUsia.value : 0);
    if (!Number.isInteger(usia) || usia < 0) gagal('usia', 'Usia harus angka 0 atau lebih.');

    const tingkat = el.inputResapan ? el.inputResapan.value : 'sedang';
    if (!['rendah', 'sedang', 'tinggi'].includes(tingkat)) {
      gagal('resapan', 'Pilih tingkat daya resapan air.');
    }

    const liter = Number(el.inputLiter ? el.inputLiter.value : 0);
    if (!Number.isFinite(liter) || liter < 0) {
      gagal('liter', 'Perkiraan resapan harus angka 0 atau lebih.');
    }

    const pangkas = el.inputPangkas ? String(el.inputPangkas.value).trim() : '';
    if (pangkas && !/^\d{4}-\d{2}-\d{2}$/.test(pangkas)) {
      gagal('pangkas', 'Isi jadwal pemangkasan dengan tanggal yang benar.');
    }

    const teksSehatan = el.inputKesehatan ? String(el.inputKesehatan.value).trim() : '';
    const kesehatan = Number(teksSehatan);
    if (!teksSehatan || !Number.isInteger(kesehatan) || kesehatan < 0 || kesehatan > 100) {
      gagal('kesehatan', 'Kesehatan wajib berupa angka 0 sampai 100.');
    }

    const status = el.inputStatus ? el.inputStatus.value : 'aman';
    if (!['aman', 'perhatian', 'kritis', 'dikerjakan'].includes(status)) {
      gagal('status', 'Pilih status pohon.');
    }
    if (status === 'dikerjakan' && !idPohonDiubah) {
      gagal('status', 'Status "Sedang Dikerjakan" hanya untuk pohon yang sedang ditangani.');
    }

    const lokasi = el.inputLokasi ? el.inputLokasi.value : 'taman';
    if (!['taman', 'jalan'].includes(lokasi)) gagal('lokasi', 'Pilih lokasi pohon.');

    const lat = Number((posisiPilih || {}).lat);
    const lng = Number((posisiPilih || {}).lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      gagal('posisi', 'Klik "Pilih posisi di peta" untuk menentukan posisi pin.');
    }

    if (!valid) return null;

    const pohonLama = idPohonDiubah ? cariPohon(idPohonDiubah) : null;
    const kawasan = (pohonLama && pohonLama.kawasan) ||
      (daftarPohon[0] && daftarPohon[0].kawasan) ||
      window.SIPohon.NAMA_TAMAN;

    return {
      jenisId,
      kawasan,
      lokasiTipe: lokasi,
      lat,
      lng,
      usia,
      resapanAir: { tingkat, liter },
      jadwalPangkas: pangkas,
      kesehatan,
      status
    };
  }

  async function kirimFormPohon(peristiwa) {
    peristiwa.preventDefault();
    if (sedangMenyimpanPohon) return;

    const data = validasiFormPohon();
    if (!data) return;

    sedangMenyimpanPohon = true;
    if (el.simpanForm) el.simpanForm.disabled = true;
    try {
      const api = window.SIPohon;
      if (!api || typeof api.simpanPohonServer !== 'function') {
        throw new Error('Layanan penyimpanan pohon belum tersedia');
      }
      await api.simpanPohonServer(data, idPohonDiubah);
      tutupFormPohon();
      // Tabel, peta, dan metrik semuanya berasal dari satu pemuatan ulang ini.
      await muatDataServer(true);
      tampilkanToast('Berhasil');
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode === 'sessie') {
        alihkanKeLogin();
        return;
      }
      tampilkanErrorForm(
        kesalahan && kesalahan.kolom ? kesalahan.kolom : 'umum',
        kesalahan && kesalahan.pesan
          ? kesalahan.pesan
          : 'Data pohon gagal disimpan. Silakan coba lagi.'
      );
    } finally {
      sedangMenyimpanPohon = false;
      if (el.simpanForm) el.simpanForm.disabled = false;
    }
  }

  async function bukaHapusPohon(idMinta) {
    const id = idMinta || (el.detailKode ? String(el.detailKode.textContent).trim() : '');
    const pohon = cariPohon(id);
    if (!pohon) return;

    idHapusPohon = pohon.id;
    if (el.hapusKode) el.hapusKode.textContent = pohon.id;
    if (el.pesanHapus) {
      el.pesanHapus.textContent = 'Yakin ingin menghapus pohon ' + pohon.id +
        ' (' + pohon.nama + ')? Tindakan ini tidak dapat dibatalkan.';
    }
    if (el.peringatanHapus) {
      el.peringatanHapus.hidden = true;
      el.peringatanHapus.textContent = '';
    }
    if (el.konfirmasiHapus) el.konfirmasiHapus.disabled = true;
    bukaDialog(el.dialogHapus);

    try {
      const api = window.SIPohon;
      if (!api || typeof api.hitungLaporanPohonServer !== 'function') {
        throw new Error('Jumlah laporan belum dapat dicek');
      }
      const jumlah = await api.hitungLaporanPohonServer(pohon.id);
      if (!el.dialogHapus || !el.dialogHapus.open || idHapusPohon !== pohon.id) return;
      if (Number(jumlah) > 0 && el.peringatanHapus) {
        el.peringatanHapus.textContent = 'Pohon ini punya ' + Number(jumlah) +
          ' laporan. Laporan dan riwayatnya ikut terhapus permanen.';
        el.peringatanHapus.hidden = false;
      }
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode === 'sessie') {
        tutupDialog(el.dialogHapus);
        alihkanKeLogin();
        return;
      }
      if (el.peringatanHapus && el.dialogHapus && el.dialogHapus.open) {
        el.peringatanHapus.textContent = kesalahan && kesalahan.pesan
          ? kesalahan.pesan
          : 'Jumlah laporan gagal dicek. Buka kembali dialog ini untuk mencoba.';
        el.peringatanHapus.hidden = false;
      }
    } finally {
      if (el.konfirmasiHapus && el.dialogHapus && el.dialogHapus.open) {
        el.konfirmasiHapus.disabled = false;
      }
    }
  }

  async function konfirmasiHapusPohon() {
    if (sedangMenghapusPohon || !idHapusPohon) return;
    sedangMenghapusPohon = true;
    if (el.konfirmasiHapus) el.konfirmasiHapus.disabled = true;
    const id = idHapusPohon;

    try {
      const api = window.SIPohon;
      if (!api || typeof api.hapusPohonServer !== 'function') {
        throw new Error('Layanan penghapusan pohon belum tersedia');
      }
      await api.hapusPohonServer(id);
      tutupDialog(el.dialogHapus);
      if (idTerpilih === id) idTerpilih = null;
      // Tabel, peta, dan metrik diperbarui tanpa memuat ulang halaman.
      await muatDataServer(true);
      tampilkanToast('Berhasil');
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode === 'sessie') {
        tutupDialog(el.dialogHapus);
        alihkanKeLogin();
        return;
      }
      if (el.peringatanHapus) {
        el.peringatanHapus.textContent = kesalahan && kesalahan.pesan
          ? kesalahan.pesan
          : 'Pohon gagal dihapus. Silakan coba lagi.';
        el.peringatanHapus.hidden = false;
      }
    } finally {
      sedangMenghapusPohon = false;
      if (el.konfirmasiHapus) el.konfirmasiHapus.disabled = false;
    }
  }

  // ---------------------------------------------------------------------------
  // Jenis Pohon
  // ---------------------------------------------------------------------------

  const BENTUK_TAJUK_LABEL = Object.freeze({
    bulat: 'Bulat',
    kerucut: 'Kerucut',
    melebar: 'Melebar',
    payung: 'Payung'
  });

  function labelBentukTajuk(nilai) {
    const kunci = String(nilai || '').trim().toLowerCase();
    return BENTUK_TAJUK_LABEL[kunci] || (kunci ? kunci.charAt(0).toUpperCase() + kunci.slice(1) : '-');
  }

  function tulisErrorJenis(kolom, pesan) {
    const peta = {
      nama: el.errorNamaJenis,
      namaLatin: el.errorNamaLatinJenis,
      bentukTajuk: el.errorBentukTajukJenis,
      asal: el.errorAsalJenis,
      ciri: el.errorCiriJenis,
      kegunaan: el.errorKegunaanJenis,
      perawatan: el.errorPerawatanJenis,
      manfaatLingkungan: el.errorManfaatLingkunganJenis,
      foto: el.errorFotoJenis,
      umum: el.errorFormJenis
    };
    const wadah = peta[kolom] || el.errorFormJenis;
    if (!wadah) return;
    wadah.textContent = pesan;
    wadah.hidden = !pesan;
  }

  function bersihkanErrorJenis() {
    [
      el.errorNamaJenis, el.errorNamaLatinJenis, el.errorBentukTajukJenis,
      el.errorAsalJenis, el.errorCiriJenis, el.errorKegunaanJenis,
      el.errorPerawatanJenis, el.errorManfaatLingkunganJenis, el.errorFotoJenis,
      el.errorFormJenis
    ].forEach((wadah) => {
      if (!wadah) return;
      wadah.textContent = '';
      wadah.hidden = true;
    });
  }

  function perbaruiHitungJenis(input, wadah, maks) {
    if (!input || !wadah) return;
    const panjang = String(input.value || '').length;
    wadah.textContent = panjang + ' / ' + maks + ' karakter';
  }

  function perbaruiSemuaHitungJenis() {
    perbaruiHitungJenis(el.inputNamaJenis, el.hitungNamaJenis, 60);
    perbaruiHitungJenis(el.inputAsalJenis, el.hitungAsalJenis, 600);
    perbaruiHitungJenis(el.inputCiriJenis, el.hitungCiriJenis, 600);
    perbaruiHitungJenis(el.inputKegunaanJenis, el.hitungKegunaanJenis, 600);
    perbaruiHitungJenis(el.inputPerawatanJenis, el.hitungPerawatanJenis, 600);
    perbaruiHitungJenis(el.inputManfaatLingkunganJenis, el.hitungManfaatLingkunganJenis, 600);
    perbaruiHitungJenis(el.inputKreditFotoJenis, el.hitungKreditFotoJenis, 200);
  }

  function lepasUrlPratinjauFotoJenis() {
    if (!urlPratinjauFotoJenis) return;
    try {
      URL.revokeObjectURL(urlPratinjauFotoJenis);
    } catch (kesalahan) {
      // URL sementara tidak wajib dilepas bila browser menolak.
    }
    urlPratinjauFotoJenis = null;
  }

  function perbaruiTombolFotoJenis() {
    const adaFoto = Boolean(fotoJenisBaru || (fotoJenisLama && !hapusFotoJenis));
    if (el.tombolHapusFotoJenis) {
      el.tombolHapusFotoJenis.disabled = sedangMenyimpanJenis || !adaFoto;
    }
    if (el.tombolPilihFotoJenis) el.tombolPilihFotoJenis.disabled = sedangMenyimpanJenis;
    if (el.inputFotoJenis) el.inputFotoJenis.disabled = sedangMenyimpanJenis;
    if (el.inputKreditFotoJenis) el.inputKreditFotoJenis.disabled = sedangMenyimpanJenis;
  }

  function tampilkanPratinjauFotoJenis() {
    let sumber = '';
    if (fotoJenisBaru && urlPratinjauFotoJenis) sumber = urlPratinjauFotoJenis;
    else if (fotoJenisLama && !hapusFotoJenis) sumber = fotoJenisLama.url || '';

    if (el.gambarPratinjauFotoJenis) {
      if (sumber) {
        el.gambarPratinjauFotoJenis.src = sumber;
        el.gambarPratinjauFotoJenis.alt = fotoJenisBaru
          ? 'Pratinjau foto jenis pohon yang dipilih'
          : 'Foto jenis pohon tersimpan';
        el.gambarPratinjauFotoJenis.hidden = false;
      } else {
        el.gambarPratinjauFotoJenis.removeAttribute('src');
        el.gambarPratinjauFotoJenis.hidden = true;
      }
    }

    if (el.placeholderFotoJenis) {
      el.placeholderFotoJenis.hidden = Boolean(sumber);
      if (hapusFotoJenis) {
        el.placeholderFotoJenis.textContent = 'Foto akan dihapus saat disimpan.';
      } else if (fotoJenisLama) {
        el.placeholderFotoJenis.textContent = 'Foto tersimpan (pratinjau tidak tersedia).';
      } else {
        el.placeholderFotoJenis.textContent = 'Belum ada foto.';
      }
    }
    perbaruiTombolFotoJenis();
  }

  function bersihkanFotoJenisForm() {
    lepasUrlPratinjauFotoJenis();
    fotoJenisBaru = null;
    fotoJenisLama = null;
    hapusFotoJenis = false;
    if (el.inputFotoJenis) el.inputFotoJenis.value = '';
    if (el.inputKreditFotoJenis) el.inputKreditFotoJenis.value = '';
    if (el.statusFotoJenis) el.statusFotoJenis.textContent = '';
    perbaruiHitungJenis(el.inputKreditFotoJenis, el.hitungKreditFotoJenis, 200);
    tampilkanPratinjauFotoJenis();
  }

  function siapkanFotoJenisForm(jenis) {
    lepasUrlPratinjauFotoJenis();
    fotoJenisBaru = null;
    hapusFotoJenis = false;
    const path = jenis ? teksAman(jenis.fotoPath).trim() : '';
    fotoJenisLama = path
      ? {
          path,
          url: teksAman(jenis.fotoUrl),
          kredit: teksAman(jenis.fotoKredit)
        }
      : null;
    if (el.inputFotoJenis) el.inputFotoJenis.value = '';
    if (el.inputKreditFotoJenis) {
      el.inputKreditFotoJenis.value = fotoJenisLama ? fotoJenisLama.kredit : '';
    }
    if (el.statusFotoJenis) el.statusFotoJenis.textContent = '';
    perbaruiHitungJenis(el.inputKreditFotoJenis, el.hitungKreditFotoJenis, 200);
    tampilkanPratinjauFotoJenis();
  }

  function tanganiPilihFotoJenis() {
    const berkas = el.inputFotoJenis && el.inputFotoJenis.files
      ? el.inputFotoJenis.files[0]
      : null;
    if (!berkas) return;

    const tipe = teksAman(berkas.type).trim().toLowerCase();
    const tipeSah = ['image/png', 'image/webp', 'image/jpeg', 'image/jpg'].includes(tipe);
    if (!tipeSah) {
      if (el.inputFotoJenis) el.inputFotoJenis.value = '';
      tulisErrorJenis('foto', 'Pilih foto berformat PNG, WebP, atau JPEG.');
      return;
    }

    tulisErrorJenis('foto', '');
    lepasUrlPratinjauFotoJenis();
    fotoJenisBaru = berkas;
    hapusFotoJenis = false;
    try {
      urlPratinjauFotoJenis = URL.createObjectURL(berkas);
    } catch (kesalahan) {
      fotoJenisBaru = null;
      tulisErrorJenis('foto', 'Foto tidak dapat dibaca. Coba foto lain.');
      tampilkanPratinjauFotoJenis();
      return;
    }
    if (el.statusFotoJenis) el.statusFotoJenis.textContent = 'Foto siap diunggah saat disimpan.';
    tampilkanPratinjauFotoJenis();
  }

  function hapusFotoJenisDipilih() {
    if (!fotoJenisBaru && (!fotoJenisLama || hapusFotoJenis)) return;
    const adaLama = Boolean(fotoJenisLama && !hapusFotoJenis);
    if (adaLama) {
      const ok = window.confirm('Hapus foto jenis pohon ini? Foto akan dihapus saat disimpan.');
      if (!ok) return;
    }

    lepasUrlPratinjauFotoJenis();
    fotoJenisBaru = null;
    hapusFotoJenis = adaLama;
    if (el.inputFotoJenis) el.inputFotoJenis.value = '';
    if (el.inputKreditFotoJenis) el.inputKreditFotoJenis.value = '';
    perbaruiHitungJenis(el.inputKreditFotoJenis, el.hitungKreditFotoJenis, 200);
    if (el.statusFotoJenis) {
      el.statusFotoJenis.textContent = adaLama
        ? 'Foto akan dihapus saat disimpan.'
        : 'Pilihan foto dibatalkan.';
    }
    tampilkanPratinjauFotoJenis();
  }

  function isiFormJenis(jenis) {
    if (el.inputNamaJenis) el.inputNamaJenis.value = jenis ? teksAman(jenis.nama) : '';
    if (el.inputNamaLatinJenis) el.inputNamaLatinJenis.value = jenis ? teksAman(jenis.namaLatin) : '';
    if (el.inputBentukTajukJenis) el.inputBentukTajukJenis.value = jenis ? teksAman(jenis.bentukTajuk).toLowerCase() : '';
    if (el.inputAsalJenis) el.inputAsalJenis.value = jenis ? teksAman(jenis.asal) : '';
    if (el.inputCiriJenis) el.inputCiriJenis.value = jenis ? teksAman(jenis.ciri) : '';
    if (el.inputKegunaanJenis) el.inputKegunaanJenis.value = jenis ? teksAman(jenis.kegunaan) : '';
    if (el.inputPerawatanJenis) el.inputPerawatanJenis.value = jenis ? teksAman(jenis.perawatan) : '';
    if (el.inputManfaatLingkunganJenis) el.inputManfaatLingkunganJenis.value = jenis ? teksAman(jenis.manfaatLingkungan) : '';
    siapkanFotoJenisForm(jenis || null);
    perbaruiSemuaHitungJenis();
  }

  function bukaFormJenis(jenis, dariPohon) {
    if (!el.panelFormJenis) return;
    idJenisDiubah = jenis ? jenis.id : null;
    bukaJenisDariPohon = Boolean(dariPohon);
    bersihkanErrorJenis();
    if (el.judulFormJenis) el.judulFormJenis.textContent = jenis ? 'Ubah Jenis Pohon' : 'Tambah Jenis Pohon';
    if (el.subFormJenis) {
      el.subFormJenis.textContent = jenis
        ? 'Perbarui data jenis pohon. Isi teks sebaiknya diverifikasi ke sumber terpercaya.'
        : 'Lengkapi data jenis pohon. Isi teks sebaiknya diverifikasi ke sumber terpercaya.';
    }
    isiFormJenis(jenis || null);
    if (typeof el.panelFormJenis.showModal === 'function') {
      if (!el.panelFormJenis.open) el.panelFormJenis.showModal();
    } else if (typeof el.panelFormJenis.show === 'function') {
      if (!el.panelFormJenis.open) el.panelFormJenis.show();
    } else {
      el.panelFormJenis.setAttribute('open', '');
    }
    window.setTimeout(() => {
      if (el.inputNamaJenis) el.inputNamaJenis.focus();
    }, 40);
  }

  function tutupFormJenis() {
    if (!el.panelFormJenis) return;
    bersihkanFotoJenisForm();
    if (el.panelFormJenis.open && typeof el.panelFormJenis.close === 'function') el.panelFormJenis.close();
    else el.panelFormJenis.removeAttribute('open');
    idJenisDiubah = null;
    bukaJenisDariPohon = false;
    bersihkanErrorJenis();
  }

  function validasiFormJenis() {
    bersihkanErrorJenis();
    let valid = true;
    const nama = teksAman(el.inputNamaJenis ? el.inputNamaJenis.value : '').trim();
    if (!nama) { tulisErrorJenis('nama', 'Nama jenis pohon wajib diisi.'); valid = false; }
    else if (nama.length > 60) { tulisErrorJenis('nama', 'Nama jenis pohon maksimal 60 karakter.'); valid = false; }

    const bentukTajuk = teksAman(el.inputBentukTajukJenis ? el.inputBentukTajukJenis.value : '').trim().toLowerCase();
    if (!['bulat', 'kerucut', 'melebar', 'payung'].includes(bentukTajuk)) {
      tulisErrorJenis('bentukTajuk', 'Pilih bentuk tajuk.'); valid = false;
    }

    const ambilTeks = (input, kolom, label) => {
      const nilai = teksAman(input ? input.value : '').trim();
      if (nilai.length > 600) {
        tulisErrorJenis(kolom, label + ' maksimal 600 karakter.');
        valid = false;
      }
      return nilai;
    };

    const namaLatin = teksAman(el.inputNamaLatinJenis ? el.inputNamaLatinJenis.value : '').trim();
    const asal = ambilTeks(el.inputAsalJenis, 'asal', 'Asal');
    const ciri = ambilTeks(el.inputCiriJenis, 'ciri', 'Ciri');
    const kegunaan = ambilTeks(el.inputKegunaanJenis, 'kegunaan', 'Kegunaan');
    const perawatan = ambilTeks(el.inputPerawatanJenis, 'perawatan', 'Perawatan');
    const manfaatLingkungan = ambilTeks(el.inputManfaatLingkunganJenis, 'manfaatLingkungan', 'Manfaat lingkungan');
    const fotoKredit = teksAman(el.inputKreditFotoJenis ? el.inputKreditFotoJenis.value : '').trim();
    if (fotoKredit.length > 200) {
      tulisErrorJenis('foto', 'Kredit foto maksimal 200 karakter.');
      valid = false;
    }
    const adaFoto = Boolean(fotoJenisBaru || (fotoJenisLama && !hapusFotoJenis));
    if (fotoKredit && !adaFoto) {
      tulisErrorJenis('foto', 'Isi kredit foto hanya jika ada foto jenis.');
      valid = false;
    }

    if (!valid) return null;
    return {
      nama,
      namaLatin,
      bentukTajuk,
      asal,
      ciri,
      kegunaan,
      perawatan,
      manfaatLingkungan,
      fotoKredit
    };
  }

  async function kirimFormJenis(peristiwa) {
    peristiwa.preventDefault();
    if (sedangMenyimpanJenis) return;
    const data = validasiFormJenis();
    if (!data) return;

    const fotoBaru = fotoJenisBaru;
    const perluHapusFoto = hapusFotoJenis;
    sedangMenyimpanJenis = true;
    if (el.simpanFormJenis) el.simpanFormJenis.disabled = true;
    perbaruiTombolFotoJenis();
    const dariPohon = bukaJenisDariPohon;
    try {
      const api = window.SIPohon;
      if (!api || typeof api.simpanJenisServer !== 'function') {
        throw new Error('Layanan penyimpanan jenis pohon belum tersedia');
      }
      const tersimpan = await api.simpanJenisServer(data, idJenisDiubah);
      const idTersimpan = tersimpan && tersimpan.id !== undefined && tersimpan.id !== null
        ? String(tersimpan.id)
        : String(idJenisDiubah || '');
      if (!idTersimpan) {
        throw new Error('Jenis pohon baru belum bisa disimpan. Coba lagi.');
      }
      // Langkah foto memakai id hasil simpan; penting untuk jenis baru.
      idJenisDiubah = idTersimpan;

      if (fotoBaru) {
        if (typeof api.unggahFotoJenisServer !== 'function') {
          throw new Error('Layanan unggah foto jenis belum tersedia');
        }
        await api.unggahFotoJenisServer(idTersimpan, fotoBaru, data.fotoKredit);
      } else if (perluHapusFoto) {
        if (typeof api.hapusFotoJenisServer !== 'function') {
          throw new Error('Layanan hapus foto jenis belum tersedia');
        }
        await api.hapusFotoJenisServer(idTersimpan);
      }

      tutupFormJenis();
      await muatDanRenderJenis(true);
      const nilaiJenisSebelum = el.inputJenis ? String(el.inputJenis.value || '') : '';
      await isiPilihanJenis();
      if (el.inputJenis) {
        if (dariPohon) {
          el.inputJenis.value = idTersimpan;
        } else {
          el.inputJenis.value = nilaiJenisSebelum;
        }
        perbaruiBantuanJenis();
      }
      tampilkanToast('Berhasil');
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode === 'sessie') {
        alihkanKeLogin();
        return;
      }
      tulisErrorJenis(kesalahan && kesalahan.kolom ? kesalahan.kolom : 'umum',
        kesalahan && kesalahan.pesan ? kesalahan.pesan : 'Data jenis pohon gagal disimpan. Silakan coba lagi.');
    } finally {
      sedangMenyimpanJenis = false;
      if (el.simpanFormJenis) el.simpanFormJenis.disabled = false;
      perbaruiTombolFotoJenis();
    }
  }

  async function hapusJenis(id, nama) {
    if (sedangMenghapusJenis) return;
    const api = window.SIPohon;
    const jenis = daftarJenisLengkap.find((item) => String(item.id) === String(id));
    const jumlah = jenis ? Number(jenis.jumlahPohon) || 0 : 0;
    if (jumlah > 0) return;
    const ok = window.confirm('Hapus jenis pohon "' + teksAman(nama) + '"? Tindakan ini tidak dapat dibatalkan.');
    if (!ok) return;
    sedangMenghapusJenis = true;
    try {
      if (!api || typeof api.hapusJenisServer !== 'function') throw new Error('Layanan penghapusan jenis belum tersedia');
      await api.hapusJenisServer(id);
      await muatDanRenderJenis(true);
      const nilaiJenisSebelum = el.inputJenis ? String(el.inputJenis.value || '') : '';
      await isiPilihanJenis();
      if (el.inputJenis) {
        el.inputJenis.value = String(id) === nilaiJenisSebelum ? '' : nilaiJenisSebelum;
        perbaruiBantuanJenis();
      }
      tampilkanToast('Berhasil');
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode === 'sessie') { alihkanKeLogin(); return; }
      window.alert(kesalahan && kesalahan.pesan ? kesalahan.pesan : 'Jenis pohon gagal dihapus. Silakan coba lagi.');
    } finally {
      sedangMenghapusJenis = false;
    }
  }

  function barisJenisHtml(jenis) {
    const jumlah = Number(jenis.jumlahPohon) || 0;
    const hapusDisabled = jumlah > 0;
    const hapusAttr = hapusDisabled ? ' disabled aria-disabled="true"' : '';
    const hapusKet = hapusDisabled
      ? '<span class="bantuan" style="margin:4px 0 0;font-size:11px">Masih dipakai ' + jumlah + ' pohon</span>'
      : '';
    const fotoHtml = jenis.fotoUrl
      ? '<img class="foto-jenis-thumb" src="' + esc(jenis.fotoUrl) + '" alt="Foto ' +
        esc(jenis.nama) + '" loading="lazy" title="' +
        esc(jenis.fotoKredit || ('Foto jenis ' + jenis.nama)) + '">'
      : '<span class="teks-redup">Belum ada</span>';
    return `
      <tr>
        <td><strong>${esc(jenis.nama)}</strong></td>
        <td>${esc(jenis.namaLatin || '-')}</td>
        <td>${fotoHtml}</td>
        <td>${esc(labelBentukTajuk(jenis.bentukTajuk))}</td>
        <td>${jumlah}</td>
        <td class="kolom-aksi">
          <div class="aksi-tabel">
            <button class="tombol tombol-sekunder tombol-kecil" type="button" data-ubah-jenis="${esc(String(jenis.id))}">Ubah</button>
            <div style="display:inline-flex;flex-direction:column;align-items:flex-start">
              <button class="tombol tombol-bahaya tombol-kecil" type="button" data-hapus-jenis="${esc(String(jenis.id))}" data-nama-jenis="${esc(jenis.nama)}"${hapusAttr}>Hapus</button>
              ${hapusKet}
            </div>
          </div>
        </td>
      </tr>
    `;
  }

  function renderJenis() {
    if (!el.isiTabelJenis) return;
    const kueri = String(el.inputCariJenis ? el.inputCariJenis.value : '').trim().toLowerCase();
    const daftar = !kueri
      ? daftarJenisLengkap.slice()
      : daftarJenisLengkap.filter((jenis) => {
          return teksAman(jenis.nama).toLowerCase().includes(kueri) ||
            teksAman(jenis.namaLatin).toLowerCase().includes(kueri);
        });

    if (el.jumlahTabelJenis) el.jumlahTabelJenis.textContent = daftarJenisLengkap.length + ' jenis';

    if (!daftar.length) {
      el.isiTabelJenis.innerHTML = `
        <tr>
          <td colspan="6">
            <div class="keadaan-cari" style="margin:8px 0">
              <p><strong>${kueri ? 'Tidak ada jenis yang cocok.' : 'Belum ada data jenis pohon.'}</strong></p>
              <p class="teks-redup">${kueri ? 'Coba kata kunci lain.' : 'Tambah jenis pohon agar bisa dipilih saat mengelola data pohon.'}</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    el.isiTabelJenis.innerHTML = daftar.map(barisJenisHtml).join('');
  }

  async function muatDanRenderJenis(paksa) {
    const api = window.SIPohon;
    if (!api || typeof api.muatJenisLengkapServer !== 'function') {
      renderJenis();
      return;
    }
    if (!paksa && daftarJenisLengkap.length) {
      renderJenis();
      return;
    }
    try {
      const hasil = await api.muatJenisLengkapServer();
      daftarJenisLengkap = Array.isArray(hasil) ? hasil : [];
      renderJenis();
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode === 'sessie') { alihkanKeLogin(); return; }
      daftarJenisLengkap = [];
      if (el.isiTabelJenis) {
        el.isiTabelJenis.innerHTML = `
          <tr><td colspan="6">
            <div class="keadaan-cari" style="margin:8px 0">
              <p><strong>Data jenis pohon belum bisa dimuat.</strong></p>
              <p class="teks-redup">${esc(kesalahan && kesalahan.pesan ? kesalahan.pesan : 'Periksa koneksi lalu coba lagi.')}</p>
              <button class="tombol tombol-utama tombol-kecil" type="button" id="tombol-coba-jenis">Coba lagi</button>
            </div>
          </td></tr>`;
        const tombol = document.getElementById('tombol-coba-jenis');
        if (tombol) tombol.addEventListener('click', () => muatDanRenderJenis(true));
      }
    }
  }

  function pasangJenis() {
    if (el.tombolTambahJenis) el.tombolTambahJenis.addEventListener('click', () => bukaFormJenis(null, false));
    if (el.tutupFormJenis) el.tutupFormJenis.addEventListener('click', tutupFormJenis);
    if (el.batalFormJenis) el.batalFormJenis.addEventListener('click', tutupFormJenis);
    if (el.formJenis) el.formJenis.addEventListener('submit', kirimFormJenis);
    if (el.tombolPilihFotoJenis && el.inputFotoJenis) {
      el.tombolPilihFotoJenis.addEventListener('click', () => el.inputFotoJenis.click());
    }
    if (el.tombolHapusFotoJenis) {
      el.tombolHapusFotoJenis.addEventListener('click', hapusFotoJenisDipilih);
    }
    if (el.inputFotoJenis) {
      el.inputFotoJenis.addEventListener('change', tanganiPilihFotoJenis);
    }

    if (el.inputCariJenis) {
      el.inputCariJenis.addEventListener('input', renderJenis);
    }
    if (el.formCariJenis) {
      el.formCariJenis.addEventListener('submit', (p) => { p.preventDefault(); renderJenis(); });
    }

    const pasangHitung = (input, wadah, maks) => {
      if (input) input.addEventListener('input', () => perbaruiHitungJenis(input, wadah, maks));
    };
    pasangHitung(el.inputNamaJenis, el.hitungNamaJenis, 60);
    pasangHitung(el.inputAsalJenis, el.hitungAsalJenis, 600);
    pasangHitung(el.inputCiriJenis, el.hitungCiriJenis, 600);
    pasangHitung(el.inputKegunaanJenis, el.hitungKegunaanJenis, 600);
    pasangHitung(el.inputPerawatanJenis, el.hitungPerawatanJenis, 600);
    pasangHitung(el.inputManfaatLingkunganJenis, el.hitungManfaatLingkunganJenis, 600);
    pasangHitung(el.inputKreditFotoJenis, el.hitungKreditFotoJenis, 200);

    if (el.isiTabelJenis) {
      el.isiTabelJenis.addEventListener('click', (peristiwa) => {
        const target = peristiwa.target instanceof Element ? peristiwa.target : null;
        if (!target) return;
        const tombolUbah = target.closest('[data-ubah-jenis]');
        if (tombolUbah) {
          const id = tombolUbah.getAttribute('data-ubah-jenis');
          const jenis = daftarJenisLengkap.find((item) => String(item.id) === String(id));
          if (jenis) bukaFormJenis(jenis, false);
          return;
        }
        const tombolHapus = target.closest('[data-hapus-jenis]');
        if (tombolHapus && !tombolHapus.disabled) {
          hapusJenis(tombolHapus.getAttribute('data-hapus-jenis'), tombolHapus.getAttribute('data-nama-jenis'));
        }
      });
    }

    if (el.tombolJenisBaruDariPohon) {
      el.tombolJenisBaruDariPohon.addEventListener('click', () => bukaFormJenis(null, true));
    }

    if (el.panelFormJenis) {
      el.panelFormJenis.addEventListener('close', () => {
        bersihkanFotoJenisForm();
        idJenisDiubah = null;
        bukaJenisDariPohon = false;
        bersihkanErrorJenis();
      });
      el.panelFormJenis.addEventListener('click', (peristiwa) => {
        if (peristiwa.target === el.panelFormJenis) tutupFormJenis();
      });
    }
  }

  function pasangKelolaPohon() {
    if (el.tutupForm) el.tutupForm.addEventListener('click', tutupFormPohon);
    if (el.batalForm) el.batalForm.addEventListener('click', tutupFormPohon);
    if (el.formPohon) el.formPohon.addEventListener('submit', kirimFormPohon);
    if (el.tombolPilihPosisi) el.tombolPilihPosisi.addEventListener('click', aktifkanPilihPosisi);
    if (el.inputJenis) el.inputJenis.addEventListener('change', perbaruiBantuanJenis);

    if (el.tombolUbah) {
      el.tombolUbah.addEventListener('click', () => {
        const pohon = cariPohon(el.detailKode.textContent);
        if (!pohon) return;
        tutupDetail();
        bukaFormPohon(pohon);
      });
    }
    if (el.tombolHapus) {
      el.tombolHapus.addEventListener('click', () => {
        const id = el.detailKode ? String(el.detailKode.textContent).trim() : '';
        tutupDetail();
        bukaHapusPohon(id);
      });
    }

    if (el.dialogHapus) {
      if (el.tutupHapus) el.tutupHapus.addEventListener('click', () => tutupDialog(el.dialogHapus));
      if (el.batalHapus) el.batalHapus.addEventListener('click', () => tutupDialog(el.dialogHapus));
      if (el.konfirmasiHapus) el.konfirmasiHapus.addEventListener('click', konfirmasiHapusPohon);
      el.dialogHapus.addEventListener('click', (peristiwa) => {
        if (peristiwa.target === el.dialogHapus) tutupDialog(el.dialogHapus);
      });
    }

    // Dialog form pohon bersifat non-modal, jadi tombol Esc ditangani manual.
    document.addEventListener('keydown', (peristiwa) => {
      if (peristiwa.key === 'Escape' && el.panelForm && el.panelForm.open) {
        tutupFormPohon();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Jadwal Pemeliharaan
  // ---------------------------------------------------------------------------

  function tanggalHariIniIso() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  function statusJadwal(tanggal) {
    const tgl = teksAman(tanggal).trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tgl)) {
      return { key: 'belum', label: 'Belum dijadwalkan', badge: 'badge-belum' };
    }
    const hariIni = tanggalHariIniIso();
    if (tgl < hariIni) return { key: 'terlambat', label: 'Terlambat', badge: 'badge-terlambat' };
    const [th, bl] = hariIni.split('-');
    const [th2, bl2] = tgl.split('-');
    if (th === th2 && bl === bl2) return { key: 'bulan-ini', label: 'Bulan ini', badge: 'badge-bulan-ini' };
    return { key: 'mendatang', label: 'Mendatang', badge: 'badge-mendatang' };
  }

  function urutkanJadwal(daftar) {
    const salin = daftar.slice();
    salin.sort((a, b) => {
      const ta = /^\d{4}-\d{2}-\d{2}$/.test(teksAman(a.jadwalPangkas).trim()) ? a.jadwalPangkas : '9999-99-99';
      const tb = /^\d{4}-\d{2}-\d{2}$/.test(teksAman(b.jadwalPangkas).trim()) ? b.jadwalPangkas : '9999-99-99';
      if (ta !== tb) return ta < tb ? -1 : 1;
      return String(a.id).localeCompare(String(b.id));
    });
    return salin;
  }

  function formatTanggalPendek(iso) {
    const tgl = teksAman(iso).trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tgl)) return '-';
    if (window.SIPohon && typeof window.SIPohon.formatTanggalIndonesia === 'function') {
      return window.SIPohon.formatTanggalIndonesia(tgl);
    }
    return tgl;
  }

  function renderJadwal() {
    if (!el.isiTabelJadwal) return;
    const kueri = teksAman(el.inputCariJadwal ? el.inputCariJadwal.value : '').trim().toLowerCase();
    const filter = teksAman(el.filterJadwal ? el.filterJadwal.value : '').trim();
    let daftar = urutkanJadwal(daftarJadwal);
    if (filter) daftar = daftar.filter((p) => statusJadwal(p.jadwalPangkas).key === filter);
    if (kueri) {
      daftar = daftar.filter((p) => {
        return teksAman(p.id).toLowerCase().includes(kueri) ||
          teksAman(p.nama).toLowerCase().includes(kueri);
      });
    }

    if (el.jumlahJadwalPangkas) el.jumlahJadwalPangkas.textContent = daftar.length + ' pohon';

    if (!daftar.length) {
      el.isiTabelJadwal.innerHTML = `
        <tr><td colspan="6">
          <div class="keadaan-cari" style="margin:8px 0">
            <p><strong>Tidak ada jadwal yang cocok.</strong></p>
            <p class="teks-redup">Coba ubah filter atau kata kunci pencarian.</p>
          </div>
        </td></tr>`;
      return;
    }

    el.isiTabelJadwal.innerHTML = daftar.map((p) => {
      const st = statusJadwal(p.jadwalPangkas);
      const lokasi = p.lokasiTipe === 'jalan' ? 'Di jalan sekitar taman' : 'Di dalam taman';
      return `
        <tr>
          <td><strong>${esc(p.id)}</strong></td>
          <td>${esc(p.nama || '-')}</td>
          <td>${esc(lokasi)}</td>
          <td>${esc(formatTanggalPendek(p.jadwalPangkas))}</td>
          <td><span class="badge ${st.badge}">${esc(st.label)}</span></td>
          <td class="kolom-aksi">
            <button class="tombol tombol-sekunder tombol-kecil" type="button" data-ubah-jadwal="${esc(p.id)}">Ubah jadwal</button>
          </td>
        </tr>`;
    }).join('');
  }

  function isiPilihanPohonCatatan() {
    if (!el.inputPohonCatatan) return;
    const kueri = teksAman(el.inputCariPohonCatatan ? el.inputCariPohonCatatan.value : '').trim().toLowerCase();
    const nilaiSebelum = teksAman(el.inputPohonCatatan.value);
    const daftar = urutkanJadwal(daftarJadwal).filter((p) => {
      if (!kueri) return true;
      return teksAman(p.id).toLowerCase().includes(kueri) || teksAman(p.nama).toLowerCase().includes(kueri);
    });
    const opsi = ['<option value="">Pilih pohon</option>'];
    daftar.forEach((p) => {
      const id = esc(p.id);
      const label = esc(p.id + ' - ' + (p.nama || 'Pohon'));
      opsi.push(`<option value="${id}">${label}</option>`);
    });
    el.inputPohonCatatan.innerHTML = opsi.join('');
    if (nilaiSebelum && daftar.some((p) => String(p.id) === nilaiSebelum)) {
      el.inputPohonCatatan.value = nilaiSebelum;
    }
  }

  function isiFilterPohonCatatan() {
    if (!el.filterPohonCatatan) return;
    const nilaiSebelum = teksAman(el.filterPohonCatatan.value);
    const opsi = ['<option value="">Semua pohon</option>'];
    urutkanJadwal(daftarJadwal).forEach((p) => {
      opsi.push(`<option value="${esc(p.id)}">${esc(p.id + ' - ' + (p.nama || 'Pohon'))}</option>`);
    });
    el.filterPohonCatatan.innerHTML = opsi.join('');
    if (nilaiSebelum && daftarJadwal.some((p) => String(p.id) === nilaiSebelum)) {
      el.filterPohonCatatan.value = nilaiSebelum;
    }
  }

  async function muatDanRenderJadwal(paksa) {
    const api = window.SIPohon;
    if (!api) {
      renderJadwal();
      renderCatatan();
      return;
    }
    try {
      const tugas = [];
      if (paksa || !daftarJadwal.length) tugas.push(api.muatJadwalServer());
      else tugas.push(Promise.resolve(daftarJadwal));
      const idFilter = teksAman(el.filterPohonCatatan ? el.filterPohonCatatan.value : '').trim();
      tugas.push(api.muatCatatanTerbaruServer ? api.muatCatatanTerbaruServer(idFilter) : Promise.resolve([]));

      const [hasilJadwal, hasilCatatan] = await Promise.all(tugas);
      daftarJadwal = Array.isArray(hasilJadwal) ? hasilJadwal : daftarJadwal;
      daftarCatatan = Array.isArray(hasilCatatan) ? hasilCatatan : [];
      isiPilihanPohonCatatan();
      isiFilterPohonCatatan();
      renderJadwal();
      renderCatatan();
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode === 'sessie') { alihkanKeLogin(); return; }
      if (el.isiTabelJadwal) {
        el.isiTabelJadwal.innerHTML = `
          <tr><td colspan="6">
            <div class="keadaan-cari" style="margin:8px 0">
              <p><strong>Jadwal pemeliharaan belum bisa dimuat.</strong></p>
              <p class="teks-redup">${esc(kesalahan && kesalahan.pesan ? kesalahan.pesan : 'Periksa koneksi lalu coba lagi.')}</p>
              <button class="tombol tombol-utama tombol-kecil" type="button" id="tombol-coba-jadwal">Coba lagi</button>
            </div>
          </td></tr>`;
        const t = document.getElementById('tombol-coba-jadwal');
        if (t) t.addEventListener('click', () => muatDanRenderJadwal(true));
      }
      if (el.isiTabelCatatan) {
        el.isiTabelCatatan.querySelectorAll('[data-skeleton]').forEach((node) => node.remove());
      }
    }
  }

  function bukaUbahJadwal(id) {
    const pohon = daftarJadwal.find((p) => String(p.id) === String(id));
    if (!pohon || !el.dialogUbahJadwal) return;
    idPohonUbahJadwal = String(pohon.id);
    if (el.ubahJadwalKode) el.ubahJadwalKode.textContent = pohon.id;
    if (el.ubahJadwalNama) el.ubahJadwalNama.textContent = (pohon.nama || 'Pohon') + ' - ' + (pohon.lokasiTipe === 'jalan' ? 'Di jalan sekitar taman' : 'Di dalam taman');
    if (el.inputUbahJadwal) {
      const tgl = teksAman(pohon.jadwalPangkas).trim();
      el.inputUbahJadwal.value = /^\d{4}-\d{2}-\d{2}$/.test(tgl) ? tgl : '';
    }
    if (el.errorUbahJadwal) { el.errorUbahJadwal.textContent = ''; el.errorUbahJadwal.hidden = true; }
    bukaDialog(el.dialogUbahJadwal);
  }

  async function kirimUbahJadwal(peristiwa) {
    peristiwa.preventDefault();
    if (sedangSimpanJadwal || !idPohonUbahJadwal) return;
    const tanggal = teksAman(el.inputUbahJadwal ? el.inputUbahJadwal.value : '').trim();
    if (tanggal && !/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) {
      if (el.errorUbahJadwal) { el.errorUbahJadwal.textContent = 'Tanggal tidak valid.'; el.errorUbahJadwal.hidden = false; }
      return;
    }
    sedangSimpanJadwal = true;
    if (el.simpanUbahJadwal) el.simpanUbahJadwal.disabled = true;
    try {
      const api = window.SIPohon;
      await api.ubahJadwalServer(idPohonUbahJadwal, tanggal);
      tutupDialog(el.dialogUbahJadwal);
      tampilkanToast('Berhasil');
      await muatDanRenderJadwal(true);
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode === 'sessie') { alihkanKeLogin(); return; }
      if (el.errorUbahJadwal) {
        el.errorUbahJadwal.textContent = kesalahan && kesalahan.pesan ? kesalahan.pesan : 'Jadwal gagal diperbarui. Silakan coba lagi.';
        el.errorUbahJadwal.hidden = false;
      }
    } finally {
      sedangSimpanJadwal = false;
      if (el.simpanUbahJadwal) el.simpanUbahJadwal.disabled = false;
    }
  }

  function tulisErrorCatatan(kolom, pesan) {
    const peta = {
      pohonId: el.errorPohonCatatan,
      jenisPekerjaan: el.errorJenisPekerjaanCatatan,
      tanggal: el.errorTanggalCatatan,
      oleh: el.errorOlehCatatan,
      jadwalPangkasBerikutnya: el.errorJadwalBerikutnyaCatatan,
      keterangan: el.errorKeteranganCatatan,
      umum: el.errorFormCatatan
    };
    const wadah = peta[kolom] || el.errorFormCatatan;
    if (!wadah) return;
    wadah.textContent = pesan;
    wadah.hidden = !pesan;
  }

  function bersihkanErrorCatatan() {
    [el.errorPohonCatatan, el.errorJenisPekerjaanCatatan, el.errorTanggalCatatan, el.errorOlehCatatan,
      el.errorJadwalBerikutnyaCatatan, el.errorKeteranganCatatan, el.errorFormCatatan
    ].forEach((w) => { if (w) { w.textContent = ''; w.hidden = true; } });
  }

  function perbaruiHitungCatatan() {
    if (!el.inputKeteranganCatatan || !el.hitungKeteranganCatatan) return;
    el.hitungKeteranganCatatan.textContent = String(el.inputKeteranganCatatan.value || '').length + ' / 300 karakter';
  }

  function perbaruiFieldJadwalBerikutnya() {
    if (!el.grupJadwalBerikutnya) return;
    const pemangkasan = el.inputJenisPekerjaanCatatan && el.inputJenisPekerjaanCatatan.value === 'Pemangkasan';
    el.grupJadwalBerikutnya.hidden = !pemangkasan;
    if (!pemangkasan && el.inputJadwalBerikutnya) el.inputJadwalBerikutnya.value = '';
  }

  function resetFormCatatan() {
    if (el.formCatatanRutin) el.formCatatanRutin.reset();
    if (el.inputTanggalCatatan) el.inputTanggalCatatan.value = tanggalHariIniIso();
    perbaruiFieldJadwalBerikutnya();
    perbaruiHitungCatatan();
    bersihkanErrorCatatan();
  }

  async function kirimCatatanRutin(peristiwa) {
    peristiwa.preventDefault();
    if (sedangSimpanCatatan) return;
    bersihkanErrorCatatan();

    const data = {
      pohonId: teksAman(el.inputPohonCatatan ? el.inputPohonCatatan.value : '').trim(),
      jenisPekerjaan: teksAman(el.inputJenisPekerjaanCatatan ? el.inputJenisPekerjaanCatatan.value : '').trim(),
      tanggal: teksAman(el.inputTanggalCatatan ? el.inputTanggalCatatan.value : '').trim(),
      oleh: teksAman(el.inputOlehCatatan ? el.inputOlehCatatan.value : '').trim(),
      keterangan: teksAman(el.inputKeteranganCatatan ? el.inputKeteranganCatatan.value : '').trim(),
      jadwalPangkasBerikutnya: teksAman(el.inputJadwalBerikutnya ? el.inputJadwalBerikutnya.value : '').trim()
    };

    let valid = true;
    if (!data.pohonId) { tulisErrorCatatan('pohonId', 'Pilih pohon.'); valid = false; }
    if (!data.jenisPekerjaan) { tulisErrorCatatan('jenisPekerjaan', 'Pilih jenis pekerjaan.'); valid = false; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.tanggal)) { tulisErrorCatatan('tanggal', 'Tanggal tidak valid.'); valid = false; }
    else if (data.tanggal > tanggalHariIniIso()) { tulisErrorCatatan('tanggal', 'Tanggal tidak boleh di masa depan.'); valid = false; }
    if (!data.oleh) { tulisErrorCatatan('oleh', 'Pilih tim yang mengerjakan.'); valid = false; }
    if (data.keterangan.length < 5 || data.keterangan.length > 300) { tulisErrorCatatan('keterangan', 'Catatan wajib 5 sampai 300 karakter.'); valid = false; }
    if (data.jenisPekerjaan !== 'Pemangkasan') data.jadwalPangkasBerikutnya = '';
    if (data.jadwalPangkasBerikutnya && !/^\d{4}-\d{2}-\d{2}$/.test(data.jadwalPangkasBerikutnya)) {
      tulisErrorCatatan('jadwalPangkasBerikutnya', 'Tanggal jadwal berikutnya tidak valid.'); valid = false;
    }
    if (!valid) return;

    sedangSimpanCatatan = true;
    if (el.simpanCatatanRutin) el.simpanCatatanRutin.disabled = true;
    try {
      const api = window.SIPohon;
      await api.tambahCatatanServer(data);
      resetFormCatatan();
      tampilkanToast('Berhasil');
      await muatDanRenderJadwal(true);
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode === 'sessie') { alihkanKeLogin(); return; }
      tulisErrorCatatan(kesalahan && kesalahan.kolom ? kesalahan.kolom : 'umum',
        kesalahan && kesalahan.pesan ? kesalahan.pesan : 'Catatan gagal disimpan. Silakan coba lagi.');
    } finally {
      sedangSimpanCatatan = false;
      if (el.simpanCatatanRutin) el.simpanCatatanRutin.disabled = false;
    }
  }

  function renderCatatan() {
    if (!el.isiTabelCatatan) return;
    if (!daftarCatatan.length) {
      el.isiTabelCatatan.innerHTML = `
        <tr><td colspan="7">
          <div class="keadaan-cari" style="margin:8px 0">
            <p><strong>Belum ada catatan pekerjaan.</strong></p>
            <p class="teks-redup">Catatan manual yang disimpan akan muncul di sini.</p>
          </div>
        </td></tr>`;
      return;
    }

    el.isiTabelCatatan.innerHTML = daftarCatatan.map((c) => {
      const manual = teksAman(c.sumber).toLowerCase() === 'manual';
      const sumberLabel = manual ? 'Manual' : 'Dari laporan';
      const aksi = manual
        ? `<button class="tombol tombol-bahaya tombol-kecil" type="button" data-hapus-catatan="${esc(String(c.id))}">Hapus</button>`
        : '<span class="teks-redup">-</span>';
      return `
        <tr>
          <td>${esc(formatTanggalPendek(c.tanggal))}</td>
          <td><strong>${esc(c.pohonId || '-')}</strong><br><span class="teks-redup">${esc(c.namaPohon || '')}</span></td>
          <td>${esc(c.jenisPekerjaan || '-')}</td>
          <td>${esc(c.oleh || '-')}</td>
          <td>${esc(sumberLabel)}</td>
          <td>${esc(c.keterangan || '-')}</td>
          <td class="kolom-aksi">${aksi}</td>
        </tr>`;
    }).join('');
  }

  async function muatCatatanSaja() {
    const api = window.SIPohon;
    if (!api || typeof api.muatCatatanTerbaruServer !== 'function') return;
    try {
      const idFilter = teksAman(el.filterPohonCatatan ? el.filterPohonCatatan.value : '').trim();
      const hasil = await api.muatCatatanTerbaruServer(idFilter);
      daftarCatatan = Array.isArray(hasil) ? hasil : [];
      renderCatatan();
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode === 'sessie') { alihkanKeLogin(); return; }
    }
  }

  let sedangHapusCatatan = false;
  async function hapusCatatan(id) {
    if (!id || sedangHapusCatatan) return;
    const ok = window.confirm('Hapus catatan pekerjaan ini? Tindakan ini tidak dapat dibatalkan.');
    if (!ok) return;
    sedangHapusCatatan = true;
    try {
      const api = window.SIPohon;
      await api.hapusCatatanServer(id);
      tampilkanToast('Berhasil');
      await muatCatatanSaja();
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode === 'sessie') { alihkanKeLogin(); return; }
      window.alert(kesalahan && kesalahan.pesan ? kesalahan.pesan : 'Catatan gagal dihapus. Silakan coba lagi.');
    } finally {
      sedangHapusCatatan = false;
    }
  }

  function pasangJadwal() {
    if (el.formCariJadwal) el.formCariJadwal.addEventListener('submit', (p) => { p.preventDefault(); renderJadwal(); });
    if (el.inputCariJadwal) el.inputCariJadwal.addEventListener('input', renderJadwal);
    if (el.filterJadwal) el.filterJadwal.addEventListener('change', renderJadwal);

    if (el.isiTabelJadwal) {
      el.isiTabelJadwal.addEventListener('click', (peristiwa) => {
        const target = peristiwa.target instanceof Element ? peristiwa.target : null;
        if (!target) return;
        const tombol = target.closest('[data-ubah-jadwal]');
        if (tombol) bukaUbahJadwal(tombol.getAttribute('data-ubah-jadwal'));
      });
    }

    if (el.tutupUbahJadwal) el.tutupUbahJadwal.addEventListener('click', () => tutupDialog(el.dialogUbahJadwal));
    if (el.batalUbahJadwal) el.batalUbahJadwal.addEventListener('click', () => tutupDialog(el.dialogUbahJadwal));
    if (el.formUbahJadwal) el.formUbahJadwal.addEventListener('submit', kirimUbahJadwal);
    if (el.dialogUbahJadwal) {
      el.dialogUbahJadwal.addEventListener('click', (peristiwa) => {
        if (peristiwa.target === el.dialogUbahJadwal) tutupDialog(el.dialogUbahJadwal);
      });
    }

    if (el.formCatatanRutin) el.formCatatanRutin.addEventListener('submit', kirimCatatanRutin);
    if (el.inputCariPohonCatatan) el.inputCariPohonCatatan.addEventListener('input', isiPilihanPohonCatatan);
    if (el.inputJenisPekerjaanCatatan) el.inputJenisPekerjaanCatatan.addEventListener('change', perbaruiFieldJadwalBerikutnya);
    if (el.inputKeteranganCatatan) el.inputKeteranganCatatan.addEventListener('input', perbaruiHitungCatatan);
    if (el.filterPohonCatatan) el.filterPohonCatatan.addEventListener('change', muatCatatanSaja);

    if (el.isiTabelCatatan) {
      el.isiTabelCatatan.addEventListener('click', (peristiwa) => {
        const target = peristiwa.target instanceof Element ? peristiwa.target : null;
        if (!target) return;
        const tombol = target.closest('[data-hapus-catatan]');
        if (tombol && !tombol.disabled) hapusCatatan(tombol.getAttribute('data-hapus-catatan'));
      });
    }

    resetFormCatatan();
  }

  // ---------------------------------------------------------------------------
  // Render dan pembaruan otomatis
  // ---------------------------------------------------------------------------

  function renderSemua() {
    renderMetrik();
    renderPeta();
    renderTabelPohon();
    renderLaporan();
    renderPosisiPilih();

    if (idTerpilih && cariPohon(idTerpilih)) {
      sorotPin(idTerpilih);
      sorotBaris(idTerpilih);
    } else {
      idTerpilih = null;
      hapusSorotan();
      hapusSorotanBaris();
    }
  }

  function pasangPemuatanOtomatis() {
    // Hanya muat ulang bila tab terlihat. renderSemua tidak mengubah zoom peta
    // atau menutup dialog, sehingga tinjauan petugas tetap terjaga.
    if (intervalMuatUlang) window.clearInterval(intervalMuatUlang);
    intervalMuatUlang = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      muatDataServer();
    }, 30000);

    if (el.tombolCobaLagi) {
      el.tombolCobaLagi.addEventListener('click', () => muatDataServer());
    }
  }

  // ---------------------------------------------------------------------------
  // Mulai
  // ---------------------------------------------------------------------------

  async function mulai() {
    ambilElemen();

    if (!window.SIPohon) {
      tampilkanGagalPemuatan(null);
      return;
    }

    const judulDasbor = document.getElementById('judul-dasbor');
    if (judulDasbor) judulDasbor.textContent = 'Kawasan ' + window.SIPohon.NAMA_TAMAN;
    if (el.judulPeta) el.judulPeta.textContent = 'Peta Lokasi Pohon - Kawasan ' + window.SIPohon.NAMA_TAMAN;

    // Form pohon memakai pilihPosisi/batalPilihPosisi dari modul peta.
    // data.js membekukan SIPohon, jadi dibuat salinan dengan method peta.
    const apiPeta = { pilihPosisi, batalPilihPosisi };
    window.SIPohon = Object.assign({}, window.SIPohon, apiPeta);
    window.SIPohonPeta = apiPeta;

    initPeta();
    mulaiWaktu();
    pasangPencarian();
    pasangPanelDetail();
    pasangDialogLaporan();
    pasangDaftarLaporan();
    pasangArsip();
    pasangNavigasi();
    mintaUkuranPeta();
    pasangKelolaPohon();
    pasangTabelPohon();
    pasangJenis();
    pasangJadwal();
    pasangPemuatanOtomatis();

    await muatDataServer();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mulai);
  } else {
    mulai();
  }
})();