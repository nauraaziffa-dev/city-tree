(function () {
  'use strict';

  const KUNCI = 'sipohon_data_v1';
  // Naikkan versi ini setiap struktur/isi data awal berubah agar data lama
  // di localStorage otomatis diganti dengan data dari data.js.
  const DATA_VERSION = 3;
  const NAMA_TAMAN = 'Taman Denggung';

  const STATUS = Object.freeze({
    AMAN: 'aman',
    PERHATIAN: 'perhatian',
    KRITIS: 'kritis',
    DIKERJAKAN: 'dikerjakan'
  });

  const LABEL_STATUS = Object.freeze({
    aman: 'Sehat & Aman',
    perhatian: 'Perlu Perhatian',
    kritis: 'Kondisi Kritis',
    dikerjakan: 'Sedang Dikerjakan'
  });

  const LABEL_TAHAP = Object.freeze([
    'Laporan diterima',
    'Diverifikasi',
    'Ditugaskan',
    'Dikerjakan',
    'Selesai'
  ]);

  const LABEL_PROGRES = Object.freeze([
    'Laporan',
    'Verifikasi',
    'Ditugaskan',
    'Dikerjakan',
    'Selesai'
  ]);

  // Nilai disimpan di database memakai snake_case; label ini untuk tampilan.
  const SUB_TAHAP = Object.freeze(['Survei', 'Pengerjaan', 'Pemeriksaan akhir']);
  const SUB_TAHAP_SERVER = Object.freeze(['survei', 'pengerjaan', 'pemeriksaan_akhir']);
  const LABEL_SUB_TAHAP = Object.freeze({
    survei: 'Survei',
    pengerjaan: 'Pengerjaan',
    pemeriksaan_akhir: 'Pemeriksaan akhir'
  });
  const STATUS_LAPORAN = Object.freeze(['aktif', 'duplikat', 'tidak_valid']);

  const TIM = Object.freeze([
    'Tim Pemangkasan A',
    'Tim Pemangkasan B',
    'Tim Survei & Perawatan'
  ]);

  // ---------------------------------------------------------------------------
  // Pembuat data contoh
  // ---------------------------------------------------------------------------

  function salin(nilai) {
    return JSON.parse(JSON.stringify(nilai));
  }

  function gagal(pesan) {
    return { ok: false, pesan };
  }

  function batasAngka(nilai, minimum, maksimum, cadangan) {
    const angka = Number(nilai);
    if (!Number.isFinite(angka)) return cadangan;
    return Math.min(maksimum, Math.max(minimum, angka));
  }

  function tanggalHariIni() {
    const sekarang = new Date();
    const dua = (angka) => String(angka).padStart(2, '0');
    return (
      sekarang.getFullYear() + '-' +
      dua(sekarang.getMonth() + 1) + '-' +
      dua(sekarang.getDate())
    );
  }

  function waktuLalu(menit) {
    return new Date(Date.now() - menit * 60 * 1000).toISOString();
  }

  // Foto contoh berupa gambar SVG agar data awal tetap ringan.
  function fotoContoh(warna, keterangan) {
    const svg = [
      '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">',
      '<rect width="640" height="420" fill="#EEF3EA"/>',
      '<rect y="300" width="640" height="120" fill="#DCE7D8"/>',
      '<path d="M0 300h640" stroke="#C3D3BE" stroke-width="10"/>',
      '<rect x="304" y="190" width="32" height="120" rx="10" fill="#7A5A3A"/>',
      `<path d="M320 60c70 25 100 75 66 125-40 58-112 44-128 4-16-40 10-96 62-129Z" fill="${warna}"/>`,
      '<path d="M320 70c-20 42-28 86-20 134" stroke="#E3F1E0" stroke-width="6" fill="none" stroke-linecap="round"/>',
      `<text x="320" y="378" text-anchor="middle" font-family="system-ui, sans-serif" font-size="20" fill="#4B5563">${keterangan}</text>`,
      '</svg>'
    ].join('');
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function riwayat(tanggal, judul, keterangan) {
    return { tanggal, judul, keterangan };
  }

  function pohonContoh(nomor, nama, namaLatin, usia, tingkat, liter, pangkas, kesehatan, status, x, y, lokasiTipe, daftarRiwayat) {
    return {
      id: 'PH-YOG-' + String(nomor).padStart(3, '0'),
      nama,
      namaLatin,
      taman: NAMA_TAMAN,
      x,
      y,
      lokasiTipe: lokasiTipe === 'jalan' ? 'jalan' : 'taman',
      usia,
      resapanAir: { tingkat, liter },
      jadwalPangkas: pangkas,
      kesehatan,
      status,
      riwayat: daftarRiwayat
    };
  }

  function laporanContoh(id, idPohon, deskripsi, foto, waktu, tahap, subTahap, tim) {
    return { id, idPohon, deskripsi, foto, waktu, tahap, subTahap: subTahap || null, tim: tim || null };
  }

  function dataAwal() {
    // 8 pohon di dalam area taman, 5 pohon di jalan sekeliling taman.
    // Posisi x/y adalah persentase terhadap area peta (lihat posisiPin di dashboard.js).
    const pohon = [
      pohonContoh(1, 'Trembesi', 'Samanea saman', 25, 'Tinggi', 200, '2026-12-03', 92, 'aman', 52.16, 42.71, 'taman', [
        riwayat('2025-09-12', 'Pemangkasan rutin', 'Dahan bagian utara dipangkas agar tidak menutupi lampu jalan.')
      ]),
      pohonContoh(2, 'Beringin', 'Ficus benjamina', 18, 'Sedang', 90, '2026-11-20', 81, 'aman', 57.33, 43.75, 'taman', [
        riwayat('2026-02-20', 'Pemeriksaan kesehatan', 'Batang dan tajuk diperiksa, kondisi pohon stabil.')
      ]),
      pohonContoh(3, 'Angsana', 'Pterocarpus indicus', 12, 'Sedang', 80, '2026-11-15', 68, 'perhatian', 62.93, 43.06, 'taman', [
        riwayat('2026-05-14', 'Penyiraman dan pemupukan', 'Pupuk organik ditambahkan di sekitar area akar.')
      ]),
      pohonContoh(4, 'Tanjung', 'Mimusops elengi', 9, 'Rendah', 45, '2026-12-10', 88, 'aman', 44.61, 51.74, 'jalan', [
        riwayat('2025-11-08', 'Pemangkasan bentuk', 'Tajuk dirapikan agar pertumbuhan cabang lebih seimbang.')
      ]),
      pohonContoh(5, 'Beringin', 'Ficus benjamina', 30, 'Tinggi', 180, '2026-11-13', 42, 'kritis', 51.72, 53.47, 'taman', [
        riwayat('2026-04-22', 'Pemeriksaan batang', 'Ditemukan rongga pada batang utama, perlu pemantauan intensif.')
      ]),
      pohonContoh(6, 'Flamboyan', 'Delonix regia', 14, 'Sedang', 70, '2026-12-01', 84, 'aman', 57.76, 52.78, 'taman', [
        riwayat('2025-12-03', 'Pemangkasan rutin', 'Cabang yang terlalu rapat dipangkas untuk sirkulasi cahaya.')
      ]),
      pohonContoh(7, 'Ketapang', 'Terminalia catappa', 16, 'Sedang', 95, '2026-11-18', 63, 'perhatian', 63.36, 53.82, 'taman', [
        riwayat('2026-01-19', 'Penanganan dahan patah', 'Dahan patah akibat angin dibersihkan dari area pejalan kaki.')
      ]),
      pohonContoh(8, 'Glodokan tiang', 'Polyalthia longifolia', 8, 'Rendah', 40, '2027-01-08', 90, 'aman', 56.47, 30.90, 'jalan', [
        riwayat('2025-10-27', 'Pemangkasan bentuk', 'Tajuk dirapikan agar tetap ramping dan tidak menghalangi pandangan.')
      ]),
      pohonContoh(9, 'Mahoni', 'Swietenia mahagoni', 20, 'Tinggi', 165, '2026-12-15', 58, 'kritis', 70.47, 31.25, 'jalan', [
        riwayat('2026-06-05', 'Pemeriksaan kesehatan', 'Tingkat kesehatan menurun, perlu pemeriksaan lanjutan.')
      ]),
      pohonContoh(10, 'Trembesi', 'Samanea saman', 22, 'Tinggi', 190, '2026-11-11', 71, 'dikerjakan', 68.97, 44.10, 'taman', [
        riwayat('2026-11-10', 'Pemangkasan dahan', 'Pengerjaan dimulai untuk mengurangi beban dahan bagian timur.')
      ]),
      pohonContoh(11, 'Palem raja', 'Roystonea regia', 11, 'Rendah', 35, '2027-01-05', 86, 'aman', 76.94, 46.53, 'jalan', [
        riwayat('2025-08-30', 'Perawatan rutin', 'Daun kering dibersihkan dan pelepah dirapikan.')
      ]),
      pohonContoh(12, 'Asam jawa', 'Tamarindus indica', 19, 'Sedang', 85, '2026-12-08', 66, 'perhatian', 60.99, 62.15, 'jalan', [
        riwayat('2026-03-17', 'Pemupukan', 'Pupuk kandang ditambahkan untuk memperbaiki kesuburan tanah.')
      ]),
      pohonContoh(42, 'Mahoni', 'Swietenia mahagoni', 15, 'Tinggi', 150, '2026-11-12', 75, 'aman', 69.61, 53.13, 'taman', [
        riwayat('2026-03-02', 'Penyiangan dan pemupukan', 'Area akar dibersihkan dan diberi pupuk organik.'),
        riwayat('2025-06-18', 'Pemangkasan ringan', 'Dahan bagian barat dipangkas agar tidak mengenai kabel listrik.')
      ])
    ];

    const laporan = [
      laporanContoh(
        'LAP-001',
        'PH-YOG-003',
        'Akar pohon mengangkat trotoar di depan toko dan mulai membentuk celah yang cukup dalam. Mohon diperiksa sebelum ada warga yang tersandung.',
        fotoContoh('#2D5A27', 'Foto contoh: akar trotoar'),
        waktuLalu(18),
        1
      ),
      laporanContoh(
        'LAP-002',
        'PH-YOG-005',
        'Ada dahan besar yang miring ke arah jalan dan terlihat lapuk. Saat hujan angin kemarin, beberapa ranting kecil patah dan jatuh ke trotoar.',
        fotoContoh('#9B1C1C', 'Foto contoh: dahan lapuk'),
        waktuLalu(125),
        2
      ),
      laporanContoh(
        'LAP-003',
        'PH-YOG-007',
        'Batang pohon berlubang dan mengeluarkan bau tidak sedap. Saya khawatir pohon mudah tumbang karena bagian dalamnya keropos.',
        fotoContoh('#7A4B00', 'Foto contoh: batang berlubang'),
        waktuLalu(310),
        3,
        null,
        'Tim Pemangkasan B'
      ),
      laporanContoh(
        'LAP-004',
        'PH-YOG-010',
        'Pohon ini sedang dipangkas dan beberapa dahan sudah dibuang. Mohon pastikan area sekitar dibersihkan setelah pengerjaan selesai.',
        fotoContoh('#1F4E79', 'Foto contoh: pemangkasan'),
        waktuLalu(1450),
        4,
        'Pengerjaan',
        'Tim Pemangkasan A'
      )
    ];

    return { versi: DATA_VERSION, pohon, laporan };
  }

  // ---------------------------------------------------------------------------
  // Penyimpanan lokal
  // ---------------------------------------------------------------------------

  let cadanganMemori = null;
  let statusPenyimpanan = null;

  function dataValid(data) {
    return Boolean(data) && Array.isArray(data.pohon) && Array.isArray(data.laporan);
  }

  function penyimpananTersedia() {
    if (statusPenyimpanan !== null) return statusPenyimpanan;
    try {
      const uji = '__sipohon_uji_penyimpanan__';
      window.localStorage.setItem(uji, '1');
      window.localStorage.removeItem(uji);
      statusPenyimpanan = true;
    } catch (err) {
      // Kuota penuh tetap dianggap tersedia agar pesan error penyimpanan muncul saat menyimpan.
      const penuh = err && (err.name === 'QuotaExceededError' || err.code === 22);
      statusPenyimpanan = penuh;
    }
    return statusPenyimpanan;
  }

  function bacaData() {
    if (!penyimpananTersedia()) {
      return cadanganMemori ? salin(cadanganMemori) : null;
    }
    try {
      const teks = window.localStorage.getItem(KUNCI);
      if (!teks) return null;
      const data = JSON.parse(teks);
      return dataValid(data) && data.versi === DATA_VERSION ? data : null;
    } catch (err) {
      return null;
    }
  }

  function muatData() {
    const data = bacaData();
    if (data) return data;
    const awal = dataAwal();
    simpanData(awal);
    return awal;
  }

  function simpanData(data) {
    if (!dataValid(data)) return gagal('Struktur data tidak valid.');
    if (!penyimpananTersedia()) {
      cadanganMemori = salin(data);
      return { ok: true, sementara: true };
    }
    try {
      window.localStorage.setItem(KUNCI, JSON.stringify(data));
      cadanganMemori = null;
      return { ok: true, sementara: false };
    } catch (err) {
      const penuh = err && (err.name === 'QuotaExceededError' || err.code === 22);
      return gagal(penuh
        ? 'Penyimpanan browser penuh. Reset data demo atau gunakan foto yang lebih kecil.'
        : 'Data gagal disimpan ke localStorage.');
    }
  }

  function resetData() {
    const awal = dataAwal();
    const hasil = simpanData(awal);
    return { ok: hasil.ok, pesan: hasil.pesan, sementara: hasil.sementara, data: awal };
  }

  function simpanPerubahan(data, hasil) {
    const simpan = simpanData(data);
    if (!simpan.ok) return gagal(simpan.pesan);
    return Object.assign({ ok: true, sementara: simpan.sementara }, hasil || {});
  }

  // ---------------------------------------------------------------------------
  // Pembacaan data
  // ---------------------------------------------------------------------------

  function getSemuaPohon() {
    return muatData().pohon.slice().sort((a, b) => a.id.localeCompare(b.id));
  }

  function getPohon(id) {
    const kode = String(id || '').trim().toUpperCase();
    return muatData().pohon.find((pohon) => pohon.id === kode) || null;
  }

  function getSemuaLaporan() {
    return muatData().laporan
      .slice()
      .sort((a, b) => new Date(b.waktu) - new Date(a.waktu));
  }

  function getLaporan(id) {
    return muatData().laporan.find((laporan) => laporan.id === id) || null;
  }

  function laporanUntukPohon(idPohon) {
    return getSemuaLaporan().filter((laporan) => laporan.idPohon === idPohon);
  }

  function laporanBerjalan(idPohon) {
    return laporanUntukPohon(idPohon).find((laporan) => laporan.tahap < 5) || null;
  }

  function hitungMetrik() {
    const data = muatData();
    const jumlah = (status) => data.pohon.filter((pohon) => pohon.status === status).length;
    return {
      totalPohon: data.pohon.length,
      aman: jumlah(STATUS.AMAN),
      perhatian: jumlah(STATUS.PERHATIAN),
      kritis: jumlah(STATUS.KRITIS),
      dikerjakan: jumlah(STATUS.DIKERJAKAN),
      laporanBaru: data.laporan.filter((laporan) => laporan.tahap === 1).length,
      laporanBerjalan: data.laporan.filter((laporan) => laporan.tahap < 5).length
    };
  }

  function kodePohonBerikutnyaDari(data) {
    const nomor = data.pohon
      .map((pohon) => parseInt(String(pohon.id).replace('PH-YOG-', ''), 10))
      .filter((angka) => Number.isFinite(angka));
    const berikutnya = (nomor.length ? Math.max.apply(null, nomor) : 0) + 1;
    return 'PH-YOG-' + String(berikutnya).padStart(3, '0');
  }

  function kodePohonBerikutnya() {
    return kodePohonBerikutnyaDari(muatData());
  }

  function idLaporanBerikutnya(data) {
    const nomor = data.laporan
      .map((laporan) => parseInt(String(laporan.id).replace(/\D/g, ''), 10))
      .filter((angka) => Number.isFinite(angka));
    const berikutnya = (nomor.length ? Math.max.apply(null, nomor) : 0) + 1;
    return 'LAP-' + String(berikutnya).padStart(3, '0');
  }

  // ---------------------------------------------------------------------------
  // Laporan warga
  // ---------------------------------------------------------------------------

  function tambahLaporan(masukan) {
    const data = muatData();
    const sumber = masukan || {};
    const idPohon = String(sumber.idPohon || '').trim().toUpperCase();
    const pohon = data.pohon.find((item) => item.id === idPohon);
    if (!pohon) return gagal('Pohon tidak ditemukan.');
    const deskripsi = String(sumber.deskripsi || '').trim();
    if (deskripsi.length < 10) return gagal('Deskripsi minimal 10 karakter.');
    if (deskripsi.length > 500) return gagal('Deskripsi maksimal 500 karakter.');
    const foto = String(sumber.foto || '');
    if (!/^data:image\//i.test(foto)) return gagal('Foto laporan wajib diunggah.');
    if (foto.length > 8 * 1024 * 1024) return gagal('Ukuran foto terlalu besar.');

    const laporan = {
      id: idLaporanBerikutnya(data),
      idPohon,
      deskripsi,
      foto,
      waktu: new Date().toISOString(),
      tahap: 1,
      subTahap: null,
      tim: null
    };
    data.laporan.push(laporan);
    if (pohon.status === STATUS.AMAN) pohon.status = STATUS.PERHATIAN;
    return simpanPerubahan(data, { laporan });
  }

  function ubahTahapLaporan(idLaporan, tahapBaru, pilihan) {
    const opsi = pilihan || {};
    const data = muatData();
    const laporan = data.laporan.find((item) => item.id === idLaporan);
    if (!laporan) return gagal('Laporan tidak ditemukan.');

    const tahap = Number(tahapBaru);
    if (!Number.isInteger(tahap) || tahap !== laporan.tahap + 1) {
      return gagal('Tahap laporan harus dilanjutkan secara berurutan.');
    }

    const pohon = data.pohon.find((item) => item.id === laporan.idPohon);
    if (!pohon) return gagal('Pohon untuk laporan ini tidak ditemukan.');

    if (tahap === 2 || tahap === 3) {
      if (pohon.status === STATUS.AMAN) pohon.status = STATUS.PERHATIAN;
    }
    if (tahap === 3) {
      const tim = String(opsi.tim || '').trim();
      if (!tim) return gagal('Pilih tim lapangan terlebih dahulu.');
      laporan.tim = tim;
    }
    if (tahap === 4) {
      const sub = String(opsi.subTahap || '').trim();
      if (!SUB_TAHAP.includes(sub)) return gagal('Pilih sub-tahap pengerjaan.');
      laporan.subTahap = sub;
      pohon.status = STATUS.DIKERJAKAN;
    }
    laporan.tahap = tahap;

    if (tahap === 5) {
      laporan.subTahap = null;
      const laporanLain = data.laporan.find(
        (item) => item.idPohon === pohon.id && item.id !== laporan.id && item.tahap < 5
      );
      pohon.status = laporanLain
        ? (laporanLain.tahap === 4 ? STATUS.DIKERJAKAN : STATUS.PERHATIAN)
        : STATUS.AMAN;
      pohon.riwayat.unshift({
        tanggal: tanggalHariIni(),
        judul: 'Perawatan selesai',
        keterangan: 'Laporan ' + laporan.id + ' ditutup' +
          (laporan.tim ? ' oleh ' + laporan.tim : '') + ' setelah perawatan selesai.'
      });
    }

    return simpanPerubahan(data, { laporan, pohon });
  }

  // ---------------------------------------------------------------------------
  // Kelola data pohon
  // ---------------------------------------------------------------------------

  function normalisasiPohon(masukan, lama) {
    const sumber = Object.assign({}, lama || {}, masukan || {});
    const nama = String(sumber.nama || '').trim();
    if (!nama) return gagal('Nama pohon wajib diisi.');
    const taman = String(sumber.taman || '').trim();
    if (!taman) return gagal('Nama taman wajib diisi.');

    const kesehatan = Number(sumber.kesehatan);
    if (!Number.isFinite(kesehatan) || kesehatan < 0 || kesehatan > 100) {
      return gagal('Tingkat kesehatan harus berupa angka 0 sampai 100.');
    }
    const usia = Number(sumber.usia);
    if (!Number.isFinite(usia) || usia < 0) return gagal('Estimasi usia tidak valid.');

    const resapan = sumber.resapanAir || {};
    const tingkat = ['Tinggi', 'Sedang', 'Rendah'].includes(resapan.tingkat)
      ? resapan.tingkat
      : 'Sedang';
    const liter = Number(resapan.liter);

    return {
      ok: true,
      nilai: {
        nama,
        namaLatin: String(sumber.namaLatin || '').trim(),
        taman,
        x: batasAngka(sumber.x, 0, 100, 50),
        y: batasAngka(sumber.y, 0, 100, 50),
        lokasiTipe: ['taman', 'jalan'].includes(sumber.lokasiTipe) ? sumber.lokasiTipe : 'taman',
        usia,
        resapanAir: {
          tingkat,
          liter: Number.isFinite(liter) && liter >= 0 ? liter : 0
        },
        jadwalPangkas: String(sumber.jadwalPangkas || ''),
        kesehatan: Math.round(kesehatan),
        status: Object.values(STATUS).includes(sumber.status) ? sumber.status : STATUS.AMAN
      }
    };
  }

  function tambahPohon(masukan) {
    const data = muatData();
    const cek = normalisasiPohon(masukan);
    if (!cek.ok) return cek;
    const pohon = Object.assign(
      { id: kodePohonBerikutnyaDari(data), riwayat: [] },
      cek.nilai
    );
    data.pohon.push(pohon);
    return simpanPerubahan(data, { pohon });
  }

  function ubahPohon(id, perubahan) {
    const data = muatData();
    const pohon = data.pohon.find((item) => item.id === id);
    if (!pohon) return gagal('Pohon tidak ditemukan.');
    const cek = normalisasiPohon(perubahan, pohon);
    if (!cek.ok) return cek;
    Object.assign(pohon, cek.nilai);
    return simpanPerubahan(data, { pohon });
  }

  function hapusPohon(id) {
    const data = muatData();
    const indeks = data.pohon.findIndex((pohon) => pohon.id === id);
    if (indeks === -1) return gagal('Pohon tidak ditemukan.');
    const pohon = data.pohon.splice(indeks, 1)[0];
    const sebelum = data.laporan.length;
    data.laporan = data.laporan.filter((laporan) => laporan.idPohon !== id);
    return simpanPerubahan(data, {
      pohon,
      laporanDihapus: sebelum - data.laporan.length
    });
  }

  // ---------------------------------------------------------------------------
  // Utilitas tanggal dan label
  // ---------------------------------------------------------------------------

  const HARI = Object.freeze(['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']);
  const BULAN = Object.freeze([
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ]);

  function keTanggal(nilai) {
    if (nilai instanceof Date) return nilai;
    if (typeof nilai === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(nilai)) {
      const bagian = nilai.split('-').map(Number);
      return new Date(bagian[0], bagian[1] - 1, bagian[2]);
    }
    return new Date(nilai);
  }

  function formatTanggalIndonesia(nilai, sertakanHari) {
    const tanggal = keTanggal(nilai);
    if (isNaN(tanggal.getTime())) return '-';
    const teks = tanggal.getDate() + ' ' + BULAN[tanggal.getMonth()] + ' ' + tanggal.getFullYear();
    return sertakanHari ? HARI[tanggal.getDay()] + ', ' + teks : teks;
  }

  function formatTanggalLengkapWIB(nilai) {
    const tanggal = keTanggal(nilai);
    if (isNaN(tanggal.getTime())) return '-';
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(tanggal);
  }

  function formatJamWIB(nilai) {
    const tanggal = keTanggal(nilai);
    if (isNaN(tanggal.getTime())) return '-';
    const teks = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23'
    }).format(tanggal);
    return teks.replace(/:/g, '.').trim() + ' WIB';
  }

  function waktuRelatif(nilai) {
    const tanggal = keTanggal(nilai);
    if (isNaN(tanggal.getTime())) return '-';
    const menit = Math.floor((Date.now() - tanggal.getTime()) / 60000);
    if (menit < 1) return 'baru saja';
    if (menit < 60) return menit + ' menit lalu';
    const jam = Math.floor(menit / 60);
    if (jam < 24) return jam + ' jam lalu';
    const hari = Math.floor(jam / 24);
    if (hari < 30) return hari + ' hari lalu';
    return formatTanggalIndonesia(tanggal);
  }

  function labelTahap(tahap) {
    return LABEL_TAHAP[tahap - 1] || '-';
  }

  // Menerima nilai database (snake_case) maupun label data demo lokal.
  function labelSubTahap(nilai) {
    const teks = String(nilai === null || nilai === undefined ? '' : nilai).trim();
    const kunci = teks.toLowerCase().replace(/\s+/g, '_');
    return LABEL_SUB_TAHAP[kunci] || teks;
  }

  function labelTahapLengkap(tahap, subTahap) {
    const dasar = labelTahap(tahap);
    return tahap === 4 && subTahap ? dasar + ' — ' + labelSubTahap(subTahap) : dasar;
  }

  function perkiraanSelesai(laporan) {
    if (!laporan) return '-';
    if (laporan.tahap >= 5) return 'Selesai';
    // Dari RPC progres_pohon: tanggal sudah dihitung database.
    if (laporan.perkiraanSelesai) {
      const dariServer = formatTanggalIndonesia(laporan.perkiraanSelesai);
      if (dariServer !== '-') return dariServer;
    }
    const dasar = new Date(laporan.waktu || laporan.dibuatPada);
    if (isNaN(dasar.getTime())) return '-';
    const tambahanHari = { 1: 5, 2: 4, 3: 3, 4: 1 }[laporan.tahap] || 1;
    dasar.setDate(dasar.getDate() + tambahanHari);
    const besok = Date.now() + 24 * 60 * 60 * 1000;
    if (dasar.getTime() < besok) dasar.setTime(besok);
    return formatTanggalIndonesia(dasar);
  }

  // ---------------------------------------------------------------------------
  // Supabase: pembacaan data pohon untuk halaman publik
  // ---------------------------------------------------------------------------

  let klienSupabase = null;
  const BATAS_FOTO_LOPORAN = 1024 * 1024;
  const SISI_MAKS_LOPORAN = 1280;
  const BUCKET_FOTO_JENIS = 'foto-jenis';
  const BATAS_FOTO_JENIS = 400 * 1024;
  const SISI_MAKS_FOTO_JENIS = 800;
  const TIPE_FOTO_JENIS = Object.freeze(['image/png', 'image/webp', 'image/jpeg']);

  function teksAman(nilai) {
    return nilai === null || nilai === undefined ? '' : String(nilai);
  }

  function hurufAwalBesar(nilai) {
    const teks = teksAman(nilai).trim();
    return teks ? teks.charAt(0).toUpperCase() + teks.slice(1) : '';
  }

  // Error membawa kode agar halaman bisa membedakan "tidak ditemukan" dan jaringan.
  function kesalahanData(pesan, kode, kolom) {
    const kesalahan = new Error(pesan);
    kesalahan.kode = kode;
    kesalahan.pesan = pesan;
    // Kolom dipakai form pohon untuk menaruh pesan di bawah field yang salah.
    if (kolom) kesalahan.kolom = kolom;
    return kesalahan;
  }

  function gagalJaringan(kesalahan, pesanAsli) {
    return kesalahan instanceof TypeError ||
      /failed to fetch|networkerror|network request failed|load failed|timeout|timed out|econn|offline|connection/i.test(pesanAsli);
  }

  function klasifikasiGagal(kesalahan) {
    const asli = kesalahan || {};
    const kode = String(asli.code || '');
    const pesanAsli = teksAman(asli.message || asli.pesan || asli);

    if (kode === 'PGRST116') {
      return kesalahanData('Pohon tidak ditemukan.', 'tidak-ditemukan');
    }
    if (gagalJaringan(asli, pesanAsli)) {
      return kesalahanData(
        'Koneksi internet sedang bermasalah. Periksa jaringan lalu muat ulang halaman.',
        'jaringan'
      );
    }
    if (kode === '42501' || /permission denied|row level security/i.test(pesanAsli)) {
      return kesalahanData('Data pohon belum dapat diakses. Hubungi petugas DLH.', 'database');
    }
    return kesalahanData('Data pohon gagal dimuat. Silakan coba lagi beberapa saat.', 'database');
  }

  function ambilKlienSupabase() {
    if (klienSupabase) return klienSupabase;
    const konfigurasi = window.SUPABASE_CONFIG;
    if (!window.supabase || !konfigurasi || !konfigurasi.url || !konfigurasi.publishableKey) {
      throw kesalahanData('Konfigurasi Supabase belum tersedia.', 'konfigurasi');
    }
    // Sesi disimpan agar petugas tetap login saat berpindah halaman.
    // Sandi tidak pernah disimpan, hanya dikirim sekali saat masuk.
    klienSupabase = window.supabase.createClient(konfigurasi.url, konfigurasi.publishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
    });
    return klienSupabase;
  }

  function urlFotoJenis(path) {
    const pathBersih = teksAman(path).trim();
    if (!pathBersih) return null;
    try {
      const hasil = ambilKlienSupabase().storage.from(BUCKET_FOTO_JENIS).getPublicUrl(pathBersih);
      const url = hasil && hasil.data ? hasil.data.publicUrl : '';
      return teksAman(url) || null;
    } catch (kesalahan) {
      return null;
    }
  }

  function petaJenisServer(baris) {
    const jenis = baris || {};
    return {
      id: jenis.id || null,
      nama: teksAman(jenis.nama),
      namaLatin: teksAman(jenis.nama_latin),
      asal: teksAman(jenis.asal),
      ciri: teksAman(jenis.ciri),
      kegunaan: teksAman(jenis.kegunaan),
      perawatan: teksAman(jenis.perawatan),
      manfaatLingkungan: teksAman(jenis.manfaat_lingkungan),
      bentukTajuk: teksAman(jenis.bentuk_tajuk),
      fotoPath: teksAman(jenis.foto_path).trim() || null,
      fotoKredit: teksAman(jenis.foto_kredit),
      fotoUrl: urlFotoJenis(jenis.foto_path)
    };
  }

  function petaRiwayatServer(baris) {
    return {
      tanggal: baris.tanggal,
      judul: teksAman(baris.jenis_pekerjaan) || 'Pemeliharaan pohon',
      keterangan: teksAman(baris.keterangan),
      oleh: teksAman(baris.oleh),
      sumber: teksAman(baris.sumber),
      jenisPekerjaan: teksAman(baris.jenis_pekerjaan),
      laporanId: baris.laporan_id || null
    };
  }

  function petaProgresServer(baris) {
    if (!baris || typeof baris !== 'object') return null;
    return {
      tahap: Math.min(5, Math.max(1, Number(baris.tahap) || 1)),
      subTahap: teksAman(baris.sub_tahap),
      perkiraanSelesai: teksAman(baris.perkiraan_selesai),
      diperbaruiPada: teksAman(baris.diperbarui_pada)
    };
  }

  function petaPohonServer(baris, daftarRiwayat, progres) {
    const jenisBaris = Array.isArray(baris.jenis_pohon)
      ? baris.jenis_pohon[0]
      : baris.jenis_pohon;
    const jenis = petaJenisServer(jenisBaris);

    return {
      id: teksAman(baris.id),
      nama: jenis.nama || 'Pohon',
      namaLatin: jenis.namaLatin,
      jenis,
      jenisId: baris.jenis_id || null,
      kawasan: teksAman(baris.kawasan),
      lokasiTipe: teksAman(baris.lokasi_tipe) || 'taman',
      lat: Number(baris.lat),
      lng: Number(baris.lng),
      usia: Number(baris.usia) || 0,
      resapanAir: {
        tingkat: hurufAwalBesar(baris.resapan_tingkat),
        liter: Number(baris.resapan_liter) || 0
      },
      jadwalPangkas: teksAman(baris.jadwal_pangkas),
      kesehatan: Number(baris.kesehatan) || 0,
      status: teksAman(baris.status) || STATUS.AMAN,
      riwayat: daftarRiwayat.map(petaRiwayatServer),
      progres: petaProgresServer(progres)
    };
  }

  async function muatRiwayatServer(klien, kode) {
    const hasil = await klien
      .from('riwayat_pohon')
      .select('tanggal, keterangan, oleh, jenis_pekerjaan, sumber, laporan_id')
      .eq('pohon_id', kode)
      .order('tanggal', { ascending: false });
    if (hasil.error) throw hasil.error;
    return Array.isArray(hasil.data) ? hasil.data : [];
  }

  async function muatProgresServer(klien, kode) {
    // Penanda progres bersifat tambahan: RPC gagal tidak menghalangi info pohon.
    try {
      const hasil = await klien.rpc('progres_pohon', { p_pohon_id: kode });
      return hasil.error ? null : hasil.data;
    } catch (kesalahan) {
      return null;
    }
  }

  async function muatPohonServer(id) {
    const kode = teksAman(id).trim().toUpperCase();
    if (!kode) throw kesalahanData('Pohon tidak ditemukan.', 'tidak-ditemukan');

    try {
      const klien = ambilKlienSupabase();
      const hasil = await klien
        .from('pohon')
        .select(
          'id, jenis_id, kawasan, lokasi_tipe, lat, lng, usia, resapan_tingkat, ' +
          'resapan_liter, jadwal_pangkas, kesehatan, status, ' +
          'jenis_pohon(id, nama, nama_latin, asal, ciri, kegunaan, perawatan, manfaat_lingkungan, bentuk_tajuk, foto_path, foto_kredit)'
        )
        .eq('id', kode)
        .maybeSingle();

      if (hasil.error) {
        if (String(hasil.error.code) === 'PGRST116') {
          throw kesalahanData('Pohon tidak ditemukan.', 'tidak-ditemukan');
        }
        throw hasil.error;
      }
      if (!hasil.data) throw kesalahanData('Pohon tidak ditemukan.', 'tidak-ditemukan');

      const [riwayat, progres] = await Promise.all([
        muatRiwayatServer(klien, kode),
        muatProgresServer(klien, kode)
      ]);
      return petaPohonServer(hasil.data, riwayat, progres);
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagal(kesalahan);
    }
  }

  // ---------------------------------------------------------------------------
  // Supabase: pembacaan data untuk dashboard petugas
  // ---------------------------------------------------------------------------

  function klasifikasiGagalDasbor(kesalahan, pesanCadangan) {
    const asli = kesalahan || {};
    const kode = String(asli.code || asli.status || '');
    const pesanAsli = teksAman(asli.message || asli.pesan || asli);

    // 401/JWT berarti sesi petugas habis atau tidak valid.
    if (kode === '401' || kode === 'PGRST301' ||
      /jwt|bearer|token|session|unauthoriz|unauthenticated|401/i.test(pesanAsli)) {
      return kesalahanData('Sesi login habis. Silakan masuk lagi.', 'sessie');
    }
    if (gagalJaringan(asli, pesanAsli)) {
      return kesalahanData(
        'Koneksi internet sedang bermasalah. Periksa jaringan lalu coba lagi.',
        'jaringan'
      );
    }
    if (kode === '42501' || /permission denied|row level security/i.test(pesanAsli)) {
      return kesalahanData('Data dashboard belum dapat diakses. Hubungi petugas DLH.', 'akses');
    }
    return kesalahanData(
      pesanCadangan || 'Data dashboard gagal dimuat. Silakan coba lagi beberapa saat.',
      'database'
    );
  }

  async function muatSemuaPohonServer() {
    try {
      const klien = ambilKlienSupabase();
      const hasil = await klien
        .from('pohon')
        .select(
          'id, jenis_id, kawasan, lokasi_tipe, lat, lng, usia, resapan_tingkat, ' +
          'resapan_liter, jadwal_pangkas, kesehatan, status, ' +
          'jenis_pohon(id, nama, nama_latin, asal, ciri, kegunaan, perawatan, manfaat_lingkungan, bentuk_tajuk, foto_path, foto_kredit)'
        )
        .order('id', { ascending: true });
      if (hasil.error) throw hasil.error;

      const daftar = Array.isArray(hasil.data) ? hasil.data : [];
      if (!daftar.length) return [];

      const kodePohon = daftar.map((baris) => teksAman(baris.id)).filter(Boolean);
      const hasilRiwayat = await klien
        .from('riwayat_pohon')
        .select('pohon_id, tanggal, keterangan, oleh, jenis_pekerjaan, sumber, laporan_id')
        .in('pohon_id', kodePohon)
        .order('tanggal', { ascending: false });
      if (hasilRiwayat.error) throw hasilRiwayat.error;

      const riwayatPerPohon = new Map();
      (Array.isArray(hasilRiwayat.data) ? hasilRiwayat.data : []).forEach((baris) => {
        const kode = teksAman(baris.pohon_id);
        if (!riwayatPerPohon.has(kode)) riwayatPerPohon.set(kode, []);
        riwayatPerPohon.get(kode).push(baris);
      });

      return daftar.map((baris) =>
        petaPohonServer(baris, riwayatPerPohon.get(teksAman(baris.id)) || [], null)
      );
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalDasbor(kesalahan);
    }
  }

  // Versi ringan untuk halaman publik yang hanya butuh daftar, bukan detail lengkap.
  async function muatDaftarPohonServer() {
    try {
      const klien = ambilKlienSupabase();
      const hasil = await klien
        .from('pohon')
        .select('id, kawasan, lokasi_tipe, status, jenis_pohon(nama, nama_latin)')
        .order('id', { ascending: true });
      if (hasil.error) throw hasil.error;

      return (Array.isArray(hasil.data) ? hasil.data : []).map((baris) => {
        const jenisBaris = Array.isArray(baris.jenis_pohon) ? baris.jenis_pohon[0] : baris.jenis_pohon;
        return {
          id: teksAman(baris.id),
          nama: teksAman(jenisBaris && jenisBaris.nama) || 'Pohon',
          namaLatin: teksAman(jenisBaris && jenisBaris.nama_latin),
          kawasan: teksAman(baris.kawasan),
          lokasiTipe: teksAman(baris.lokasi_tipe) || 'taman',
          status: teksAman(baris.status) || STATUS.AMAN
        };
      });
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagal(kesalahan);
    }
  }

  // ---------------------------------------------------------------------------
  // Supabase: kelola data pohon oleh petugas
  // ---------------------------------------------------------------------------

  const KOLOM_DETAIL_POHON_SERVER =
    'id, jenis_id, kawasan, lokasi_tipe, lat, lng, usia, resapan_tingkat, ' +
    'resapan_liter, jadwal_pangkas, kesehatan, status, ' +
    'jenis_pohon(id, nama, nama_latin, asal, ciri, kegunaan, perawatan, manfaat_lingkungan, bentuk_tajuk, foto_path, foto_kredit)';

  const TINGKAT_RESAPAN_SERVER = Object.freeze(['rendah', 'sedang', 'tinggi']);
  const STATUS_POHON_SERVER = Object.freeze(['aman', 'perhatian', 'kritis', 'dikerjakan']);

  function adalahBentrok(kesalahan) {
    const asli = kesalahan || {};
    const pesan = teksAman(asli.message || asli.pesan || asli);
    return String(asli.code || '') === '23505' ||
      /duplicate key|unique constraint|already exists|pohon_pkey/i.test(pesan);
  }

  // Pesan teknis database sengaja diterjemahkan ke bahasa Indonesia yang ramah.
  function klasifikasiGagalPohon(kesalahan, pesanCadangan) {
    const asli = kesalahan || {};
    const kode = String(asli.code || asli.status || '');
    const pesanAsli = teksAman(asli.message || asli.pesan || asli);

    if (kode === '401' || kode === 'PGRST301' ||
      /jwt|bearer|token|session|unauthoriz|unauthenticated|401/i.test(pesanAsli)) {
      return kesalahanData('Sesi login habis. Silakan masuk lagi.', 'sessie');
    }
    if (gagalJaringan(asli, pesanAsli)) {
      return kesalahanData(
        'Koneksi internet sedang bermasalah. Periksa jaringan lalu coba lagi.',
        'jaringan'
      );
    }
    if (adalahBentrok(asli)) {
      return kesalahanData('Kode pohon sudah digunakan. Coba lagi.', 'bentrok');
    }
    if (kode === '23503' || /foreign key/i.test(pesanAsli)) {
      return kesalahanData(
        'Data yang dipilih tidak ditemukan. Muat ulang halaman lalu coba lagi.',
        'validasi'
      );
    }
    if (kode === '23514' || /check constraint/i.test(pesanAsli)) {
      return kesalahanData(
        'Isian pohon belum memenuhi aturan. Periksa kembali data yang dimasukkan.',
        'validasi'
      );
    }
    if (kode === '23502' || /not null|null value/i.test(pesanAsli)) {
      return kesalahanData('Lengkapi kolom yang wajib diisi.', 'validasi');
    }
    if (kode === '42501' || /permission denied|row level security/i.test(pesanAsli)) {
      return kesalahanData('Data pohon tidak dapat diubah. Hubungi petugas DLH.', 'akses');
    }
    return kesalahanData(
      pesanCadangan || 'Data pohon gagal diproses. Silakan coba lagi.',
      'database'
    );
  }

  async function muatJenisServer() {
    try {
      const klien = ambilKlienSupabase();
      const hasil = await klien
        .from('jenis_pohon')
        .select('id, nama, nama_latin')
        .order('nama', { ascending: true });
      if (hasil.error) throw hasil.error;

      return (Array.isArray(hasil.data) ? hasil.data : []).map((baris) => ({
        id: baris.id,
        nama: teksAman(baris.nama),
        namaLatin: teksAman(baris.nama_latin)
      }));
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalPohon(kesalahan, 'Daftar jenis pohon gagal dimuat. Silakan coba lagi.');
    }
  }

  const BENTUK_TAJUK_SERVER = Object.freeze(['bulat', 'kerucut', 'melebar', 'payung']);

  function petaJenisLengkapServer(baris, jumlahPohon) {
    return {
      id: baris.id,
      nama: teksAman(baris.nama),
      namaLatin: teksAman(baris.nama_latin),
      asal: teksAman(baris.asal),
      ciri: teksAman(baris.ciri),
      kegunaan: teksAman(baris.kegunaan),
      perawatan: teksAman(baris.perawatan),
      manfaatLingkungan: teksAman(baris.manfaat_lingkungan),
      bentukTajuk: teksAman(baris.bentuk_tajuk),
      fotoPath: teksAman(baris.foto_path).trim() || null,
      fotoKredit: teksAman(baris.foto_kredit),
      fotoUrl: urlFotoJenis(baris.foto_path),
      jumlahPohon: Number(jumlahPohon) || 0
    };
  }

  async function muatJenisLengkapServer() {
    try {
      const klien = ambilKlienSupabase();
      const [hasilJenis, hasilPohon] = await Promise.all([
        klien
          .from('jenis_pohon')
          .select('id, nama, nama_latin, asal, ciri, kegunaan, perawatan, manfaat_lingkungan, bentuk_tajuk, foto_path, foto_kredit')
          .order('nama', { ascending: true }),
        klien.from('pohon').select('jenis_id')
      ]);
      if (hasilJenis.error) throw hasilJenis.error;
      if (hasilPohon.error) throw hasilPohon.error;

      const jumlahPerJenis = new Map();
      (Array.isArray(hasilPohon.data) ? hasilPohon.data : []).forEach((baris) => {
        const kunci = String(baris.jenis_id === null || baris.jenis_id === undefined ? '' : baris.jenis_id);
        if (!kunci) return;
        jumlahPerJenis.set(kunci, (jumlahPerJenis.get(kunci) || 0) + 1);
      });

      return (Array.isArray(hasilJenis.data) ? hasilJenis.data : []).map((baris) =>
        petaJenisLengkapServer(baris, jumlahPerJenis.get(String(baris.id)) || 0)
      );
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalPohon(kesalahan, 'Daftar jenis pohon gagal dimuat. Silakan coba lagi.');
    }
  }

  function normalisasiDataJenis(sumber, idLama) {
    const data = sumber && typeof sumber === 'object' ? sumber : {};
    const nama = teksAman(data.nama).trim();
    if (!nama) throw kesalahanData('Nama jenis pohon wajib diisi.', 'validasi', 'nama');
    if (nama.length > 60) throw kesalahanData('Nama jenis pohon maksimal 60 karakter.', 'validasi', 'nama');

    const kolomTeks = [
      ['namaLatin', 'nama_latin', 'Nama Latin', 'namaLatin'],
      ['asal', 'asal', 'Asal', 'asal'],
      ['ciri', 'ciri', 'Ciri', 'ciri'],
      ['kegunaan', 'kegunaan', 'Kegunaan', 'kegunaan'],
      ['perawatan', 'perawatan', 'Perawatan', 'perawatan'],
      ['manfaatLingkungan', 'manfaat_lingkungan', 'Manfaat lingkungan', 'manfaatLingkungan']
    ];

    const baris = { nama };
    kolomTeks.forEach((item) => {
      const nilai = teksAman(data[item[0]]).trim();
      if (nilai.length > 600) {
        throw kesalahanData(item[2] + ' maksimal 600 karakter.', 'validasi', item[3]);
      }
      baris[item[1]] = nilai || null;
    });

    const bentukTajuk = teksAman(data.bentukTajuk).trim().toLowerCase();
    if (!BENTUK_TAJUK_SERVER.includes(bentukTajuk)) {
      throw kesalahanData('Pilih bentuk tajuk yang tersedia.', 'validasi', 'bentukTajuk');
    }
    baris.bentuk_tajuk = bentukTajuk;

    const fotoKredit = teksAman(data.fotoKredit).trim();
    if (fotoKredit.length > 200) {
      throw kesalahanData('Kredit foto maksimal 200 karakter.', 'validasi', 'foto');
    }
    baris.foto_kredit = fotoKredit || null;

    // idLama dipakai pemanggil untuk pengecualian unik; normalisasi tetap mengembalikan kolom data.
    void idLama;
    return baris;
  }

  async function pastikanNamaJenisUnik(klien, nama, idLama) {
    const hasil = await klien.from('jenis_pohon').select('id, nama');
    if (hasil.error) throw hasil.error;
    const target = nama.trim().toLowerCase();
    const lama = String(idLama === null || idLama === undefined ? '' : idLama);
    const bentrok = (Array.isArray(hasil.data) ? hasil.data : []).find((baris) => {
      if (lama && String(baris.id) === lama) return false;
      return teksAman(baris.nama).trim().toLowerCase() === target;
    });
    if (bentrok) {
      throw kesalahanData('Nama jenis pohon sudah digunakan. Gunakan nama lain.', 'validasi', 'nama');
    }
  }

  function klasifikasiGagalJenis(kesalahan, pesanCadangan) {
    const asli = kesalahan || {};
    const pesanAsli = teksAman(asli.message || asli.pesan || asli);
    if (String(asli.code || '') === '23505' || /duplicate key|unique constraint/i.test(pesanAsli)) {
      return kesalahanData('Nama jenis pohon sudah digunakan. Gunakan nama lain.', 'validasi', 'nama');
    }
    const klasifikasi = klasifikasiGagalPohon(kesalahan, pesanCadangan || 'Data jenis pohon gagal diproses. Silakan coba lagi.');
    if (klasifikasi.kode === 'akses') {
      return kesalahanData('Data jenis pohon tidak dapat diubah. Hubungi petugas DLH.', 'akses');
    }
    return klasifikasi;
  }

  async function simpanJenisServer(data, idLama) {
    const kodeLama = String(idLama === null || idLama === undefined ? '' : idLama).trim();
    const baris = normalisasiDataJenis(data, kodeLama);
    try {
      const klien = ambilKlienSupabase();
      await pastikanNamaJenisUnik(klien, baris.nama, kodeLama);

      if (kodeLama) {
        const hasil = await klien
          .from('jenis_pohon')
          .update(baris)
          .eq('id', kodeLama)
          .select('id, nama, nama_latin, asal, ciri, kegunaan, perawatan, manfaat_lingkungan, bentuk_tajuk, foto_path, foto_kredit')
          .maybeSingle();
        if (hasil.error) throw hasil.error;
        if (!hasil.data) throw kesalahanData('Jenis pohon tidak ditemukan. Muat ulang daftar.', 'tidak-ditemukan');
        return petaJenisLengkapServer(hasil.data, 0);
      }

      const hasil = await klien
        .from('jenis_pohon')
        .insert(baris)
        .select('id, nama, nama_latin, asal, ciri, kegunaan, perawatan, manfaat_lingkungan, bentuk_tajuk, foto_path, foto_kredit')
        .maybeSingle();
      if (hasil.error) throw hasil.error;
      if (!hasil.data) throw kesalahanData('Jenis pohon baru belum bisa disimpan. Coba lagi.', 'database');
      return petaJenisLengkapServer(hasil.data, 0);
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalJenis(kesalahan, 'Data jenis pohon gagal disimpan. Silakan coba lagi.');
    }
  }

  function klasifikasiGagalFotoJenis(kesalahan, pesanCadangan) {
    const asli = kesalahan || {};
    const kode = String(asli.code || asli.status || '');
    const pesanAsli = teksAman(asli.message || asli.pesan || asli);

    if (kode === '401' || kode === 'PGRST301' ||
      /jwt|bearer|token|session|unauthoriz|unauthenticated|401/i.test(pesanAsli)) {
      return kesalahanData('Sesi login habis. Silakan masuk lagi.', 'sessie');
    }
    if (gagalJaringan(asli, pesanAsli)) {
      return kesalahanData(
        'Koneksi internet sedang bermasalah. Periksa jaringan lalu coba lagi.',
        'jaringan'
      );
    }
    if (kode === '403' || kode === '42501' ||
      /row level security|permission denied|not authorized|unauthorized|access denied/i.test(pesanAsli)) {
      return kesalahanData('Hanya petugas DLH yang boleh mengubah foto jenis pohon.', 'akses');
    }
    if (/maximum allowed size|payload too large|too large|exceeded.*size/i.test(pesanAsli)) {
      return kesalahanData('Ukuran foto melebihi batas penyimpanan. Coba foto lain.', 'foto');
    }
    if (/mime|content type|invalid.*(file|image)/i.test(pesanAsli)) {
      return kesalahanData('Format foto harus PNG, WebP, atau JPEG.', 'foto');
    }
    return kesalahanData(
      pesanCadangan || 'Foto jenis gagal diproses. Silakan coba lagi.',
      'foto'
    );
  }

  function bacaGambarFotoJenis(berkas) {
    return new Promise((resolve, reject) => {
      if (!window.URL || typeof window.URL.createObjectURL !== 'function') {
        reject(kesalahanData('Browser tidak dapat membaca foto. Coba browser lain.', 'foto'));
        return;
      }

      let url = '';
      try {
        url = window.URL.createObjectURL(berkas);
      } catch (kesalahan) {
        reject(kesalahanData('Foto tidak dapat dibaca. Coba foto lain.', 'foto'));
        return;
      }

      const gambar = new Image();
      let selesai = false;
      const gagal = () => {
        if (selesai) return;
        selesai = true;
        try {
          window.URL.revokeObjectURL(url);
        } catch (kesalahan) {
          // URL sementara tidak wajib dilepas bila browser menolak.
        }
        reject(kesalahanData('Foto tidak dapat dibaca. Pastikan berkas PNG, WebP, atau JPEG.', 'foto'));
      };

      gambar.onload = () => {
        if (selesai) return;
        selesai = true;
        resolve({ gambar, url });
      };
      gambar.onerror = gagal;
      gambar.src = url;
    });
  }

  function kanvasFotoJenis(gambar, skala) {
    const lebar = Math.max(1, Math.round(gambar.naturalWidth * skala));
    const tinggi = Math.max(1, Math.round(gambar.naturalHeight * skala));
    const kanvas = document.createElement('canvas');
    kanvas.width = lebar;
    kanvas.height = tinggi;
    const konteks = kanvas.getContext('2d');
    if (!konteks) {
      throw kesalahanData('Browser tidak dapat memproses foto. Coba browser lain.', 'foto');
    }
    // Jangan isi latar: transparansi PNG/WebP harus tetap terlihat.
    konteks.clearRect(0, 0, lebar, tinggi);
    konteks.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in konteks) konteks.imageSmoothingQuality = 'high';
    konteks.drawImage(gambar, 0, 0, lebar, tinggi);
    return kanvas;
  }

  function blobDariKanvasFotoJenis(kanvas, tipe, kualitas) {
    return new Promise((resolve) => {
      if (typeof kanvas.toBlob !== 'function') {
        resolve(null);
        return;
      }
      try {
        kanvas.toBlob((blob) => resolve(blob), tipe, kualitas);
      } catch (kesalahan) {
        resolve(null);
      }
    });
  }

  async function siapkanFotoJenis(berkas) {
    if (!berkas || typeof berkas.size !== 'number' || !berkas.size) {
      throw kesalahanData('Pilih foto jenis pohon terlebih dahulu.', 'foto');
    }

    const tipe = teksAman(berkas.type).trim().toLowerCase();
    const nama = teksAman(berkas.name).trim().toLowerCase();
    const tipeSah = TIPE_FOTO_JENIS.includes(tipe) || tipe === 'image/jpg';
    const ekstensiSah = /\.(png|webp|jpe?g)$/i.test(nama);
    if (!tipeSah && !(tipe === '' && ekstensiSah)) {
      throw kesalahanData('Format foto harus PNG, WebP, atau JPEG.', 'foto');
    }

    const { gambar, url } = await bacaGambarFotoJenis(berkas);
    try {
      const sisi = Math.max(gambar.naturalWidth, gambar.naturalHeight);
      if (!sisi) {
        throw kesalahanData('Ukuran foto tidak valid. Coba foto lain.', 'foto');
      }

      const skalaAwal = Math.min(1, SISI_MAKS_FOTO_JENIS / sisi);
      let skala = skalaAwal;

      for (let putaran = 0; putaran < 16; putaran += 1) {
        const kanvas = kanvasFotoJenis(gambar, skala);
        const kualitas = Math.max(0.35, 0.85 - putaran * 0.07);

        // WebP lebih kecil; bila browser tidak mendukung, hasilnya bukan image/webp.
        const webp = await blobDariKanvasFotoJenis(kanvas, 'image/webp', kualitas);
        if (webp && /^image\/webp$/i.test(webp.type)) {
          if (webp.size <= BATAS_FOTO_JENIS) {
            return { blob: webp, ekstensi: 'webp', tipe: 'image/webp' };
          }
        } else {
          const png = await blobDariKanvasFotoJenis(kanvas, 'image/png');
          if (!png) {
            throw kesalahanData('Browser tidak dapat memproses foto. Coba foto lain.', 'foto');
          }
          if (png.size <= BATAS_FOTO_JENIS) {
            return { blob: png, ekstensi: 'png', tipe: 'image/png' };
          }
        }

        skala *= 0.85;
        const lebarBaru = Math.round(gambar.naturalWidth * skala);
        const tinggiBaru = Math.round(gambar.naturalHeight * skala);
        if (Math.max(lebarBaru, tinggiBaru) < 80) break;
      }

      throw kesalahanData('Foto masih terlalu besar (maksimal 400 KB). Coba foto lain.', 'foto');
    } finally {
      try {
        window.URL.revokeObjectURL(url);
      } catch (kesalahan) {
        // URL sementara tidak wajib dilepas bila browser menolak.
      }
    }
  }

  async function unggahFotoJenisServer(idJenis, berkas, kredit) {
    const kode = teksAman(idJenis).trim();
    if (!kode) {
      throw kesalahanData('Simpan jenis pohon terlebih dahulu sebelum mengunggah foto.', 'validasi', 'foto');
    }
    const teksKredit = teksAman(kredit).trim();
    if (teksKredit.length > 200) {
      throw kesalahanData('Kredit foto maksimal 200 karakter.', 'validasi', 'foto');
    }

    const disiapkan = await siapkanFotoJenis(berkas);
    const idAman = kode.replace(/[^A-Za-z0-9_-]/g, '-').slice(0, 100) || 'jenis';
    let klien = null;
    let path = '';
    let tersimpan = false;

    try {
      klien = ambilKlienSupabase();
      const cek = await klien
        .from('jenis_pohon')
        .select('foto_path')
        .eq('id', kode)
        .maybeSingle();
      if (cek.error) throw cek.error;
      if (!cek.data) {
        throw kesalahanData('Jenis pohon tidak ditemukan. Muat ulang daftar.', 'tidak-ditemukan');
      }
      const pathLama = teksAman(cek.data.foto_path).trim();

      path = idAman + '-' + Date.now() + '.' + disiapkan.ekstensi;
      const unggah = await klien.storage
        .from(BUCKET_FOTO_JENIS)
        .upload(path, disiapkan.blob, {
          contentType: disiapkan.tipe,
          cacheControl: '3600',
          upsert: false
        });
      if (unggah.error) throw unggah.error;

      const hasil = await klien
        .from('jenis_pohon')
        .update({ foto_path: path, foto_kredit: teksKredit || null })
        .eq('id', kode)
        .select('id')
        .maybeSingle();
      if (hasil.error) throw hasil.error;
      if (!hasil.data) {
        throw kesalahanData('Jenis pohon tidak ditemukan. Muat ulang daftar.', 'tidak-ditemukan');
      }
      tersimpan = true;

      if (pathLama && pathLama !== path) {
        try {
          await klien.storage.from(BUCKET_FOTO_JENIS).remove([pathLama]);
        } catch (kesalahan) {
          // Foto lama yang gagal dihapus tidak membatalkan foto baru yang sudah tersimpan.
        }
      }

      return urlFotoJenis(path);
    } catch (kesalahan) {
      if (klien && path && !tersimpan) {
        try {
          await klien.storage.from(BUCKET_FOTO_JENIS).remove([path]);
        } catch (bersih) {
          // Pembersihan foto gagal tidak mengubah pesan error untuk petugas.
        }
      }
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalFotoJenis(kesalahan, 'Foto jenis gagal diunggah. Silakan coba lagi.');
    }
  }

  async function hapusFotoJenisServer(idJenis) {
    const kode = teksAman(idJenis).trim();
    if (!kode) throw kesalahanData('Jenis pohon tidak ditemukan.', 'tidak-ditemukan');

    try {
      const klien = ambilKlienSupabase();
      const cek = await klien
        .from('jenis_pohon')
        .select('foto_path')
        .eq('id', kode)
        .maybeSingle();
      if (cek.error) throw cek.error;
      if (!cek.data) {
        throw kesalahanData('Jenis pohon tidak ditemukan. Muat ulang daftar.', 'tidak-ditemukan');
      }

      const path = teksAman(cek.data.foto_path).trim();
      if (path) {
        const hapus = await klien.storage.from(BUCKET_FOTO_JENIS).remove([path]);
        if (hapus.error && !/not found|does not exist|object not found/i.test(
          teksAman(hapus.error.message)
        )) {
          throw hapus.error;
        }
      }

      const hasil = await klien
        .from('jenis_pohon')
        .update({ foto_path: null, foto_kredit: null })
        .eq('id', kode)
        .select('id')
        .maybeSingle();
      if (hasil.error) throw hasil.error;
      if (!hasil.data) {
        throw kesalahanData('Jenis pohon tidak ditemukan. Muat ulang daftar.', 'tidak-ditemukan');
      }
      return true;
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalFotoJenis(kesalahan, 'Foto jenis gagal dihapus. Silakan coba lagi.');
    }
  }

  async function hapusJenisServer(id) {
    const kode = String(id === null || id === undefined ? '' : id).trim();
    if (!kode) throw kesalahanData('Jenis pohon tidak ditemukan.', 'tidak-ditemukan');
    try {
      const klien = ambilKlienSupabase();
      const pakai = await klien
        .from('pohon')
        .select('id', { count: 'exact', head: true })
        .eq('jenis_id', kode);
      if (pakai.error) throw pakai.error;
      const jumlah = Number(pakai.count) || 0;
      if (jumlah > 0) {
        throw kesalahanData('Jenis pohon masih dipakai oleh ' + jumlah + ' pohon.', 'dipakai');
      }

      const cekFoto = await klien
        .from('jenis_pohon')
        .select('foto_path')
        .eq('id', kode)
        .maybeSingle();
      if (cekFoto.error) throw cekFoto.error;
      const pathFoto = teksAman(cekFoto.data && cekFoto.data.foto_path).trim();

      const hasil = await klien.from('jenis_pohon').delete().eq('id', kode).select('id');
      if (hasil.error) throw hasil.error;
      const terhapus = Array.isArray(hasil.data) ? hasil.data : [];
      if (!terhapus.length) throw kesalahanData('Jenis pohon tidak ditemukan. Muat ulang daftar.', 'tidak-ditemukan');

      if (pathFoto) {
        try {
          await klien.storage.from(BUCKET_FOTO_JENIS).remove([pathFoto]);
        } catch (kesalahan) {
          // Jenis sudah terhapus; foto yatim bisa dibersihkan terpisah.
        }
      }
      return true;
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalJenis(kesalahan, 'Jenis pohon gagal dihapus. Silakan coba lagi.');
    }
  }

  // Pemetaan camelCase (dari form) ke snake_case (kolom Supabase) terjadi di sini.
  function normalisasiDataPohon(sumber) {
    const data = sumber && typeof sumber === 'object' ? sumber : {};

    const jenisId = data.jenisId === null || data.jenisId === undefined
      ? '' : String(data.jenisId).trim();
    if (!jenisId) {
      throw kesalahanData('Jenis pohon wajib dipilih.', 'validasi', 'jenis');
    }

    const lokasiTipe = teksAman(data.lokasiTipe).trim() || 'taman';
    if (!['taman', 'jalan'].includes(lokasiTipe)) {
      throw kesalahanData('Lokasi pohon tidak valid.', 'validasi', 'lokasi');
    }

    const lat = Number(data.lat);
    const lng = Number(data.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) ||
        lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      throw kesalahanData('Posisi pin wajib dipilih di peta.', 'validasi', 'posisi');
    }

    const usia = Number(data.usia);
    if (!Number.isInteger(usia) || usia < 0) {
      throw kesalahanData('Usia harus berupa angka 0 atau lebih.', 'validasi', 'usia');
    }

    const resapan = data.resapanAir || {};
    const tingkat = teksAman(resapan.tingkat).trim().toLowerCase();
    if (!TINGKAT_RESAPAN_SERVER.includes(tingkat)) {
      throw kesalahanData('Tingkat daya resapan tidak valid.', 'validasi', 'resapan');
    }
    const liter = Number(resapan.liter);
    if (!Number.isFinite(liter) || liter < 0) {
      throw kesalahanData('Perkiraan resapan harus angka 0 atau lebih.', 'validasi', 'liter');
    }

    const pangkas = teksAman(data.jadwalPangkas).trim();
    if (pangkas && !/^\d{4}-\d{2}-\d{2}$/.test(pangkas)) {
      throw kesalahanData('Jadwal pemangkasan harus berupa tanggal.', 'validasi', 'pangkas');
    }

    const kesehatan = Number(data.kesehatan);
    if (!Number.isInteger(kesehatan) || kesehatan < 0 || kesehatan > 100) {
      throw kesalahanData(
        'Tingkat kesehatan wajib berupa angka 0 sampai 100.',
        'validasi',
        'kesehatan'
      );
    }

    const status = teksAman(data.status).trim();
    if (!STATUS_POHON_SERVER.includes(status)) {
      throw kesalahanData('Status pohon tidak valid.', 'validasi', 'status');
    }

    return {
      jenis_id: /^\d+$/.test(jenisId) ? Number(jenisId) : jenisId,
      kawasan: teksAman(data.kawasan).trim(),
      lokasi_tipe: lokasiTipe,
      lat,
      lng,
      usia,
      resapan_tingkat: tingkat,
      resapan_liter: liter,
      jadwal_pangkas: pangkas || null,
      kesehatan,
      status
    };
  }

  async function kawasanPohonPertamaServer(klien) {
    const hasil = await klien
      .from('pohon')
      .select('kawasan')
      .order('id', { ascending: true })
      .limit(1);
    if (hasil.error) throw hasil.error;
    const baris = Array.isArray(hasil.data) ? hasil.data[0] : null;
    return baris ? teksAman(baris.kawasan).trim() : '';
  }

  async function kodePohonBaruServer(klien) {
    const hasil = await klien.from('pohon').select('id');
    if (hasil.error) throw hasil.error;

    let terbesar = 0;
    (Array.isArray(hasil.data) ? hasil.data : []).forEach((baris) => {
      const cocok = /^PH-YOG-(\d+)$/i.exec(teksAman(baris.id).trim());
      if (cocok) terbesar = Math.max(terbesar, parseInt(cocok[1], 10) || 0);
    });
    return 'PH-YOG-' + String(terbesar + 1).padStart(3, '0');
  }

  async function simpanPohonServer(data, idLama) {
    const kodeLama = teksAman(idLama).trim().toUpperCase();
    const baris = normalisasiDataPohon(data);

    try {
      const klien = ambilKlienSupabase();

      if (kodeLama) {
        const hasil = await klien
          .from('pohon')
          .update(baris)
          .eq('id', kodeLama)
          .select(KOLOM_DETAIL_POHON_SERVER)
          .maybeSingle();
        if (hasil.error) throw hasil.error;
        if (!hasil.data) {
          throw kesalahanData('Pohon tidak ditemukan. Muat ulang daftar.', 'tidak-ditemukan');
        }
        return petaPohonServer(hasil.data, [], null);
      }

      // Pohon baru mengikuti kawasan pohon pertama; bila belum ada, pakai default.
      if (!baris.kawasan) {
        baris.kawasan = await kawasanPohonPertamaServer(klien) || NAMA_TAMAN;
      }

      // Kode dihitung ulang dari database agar tidak kembar. Bentrok dicek sekali.
      for (let percobaan = 0; percobaan < 2; percobaan += 1) {
        const kode = await kodePohonBaruServer(klien);
        const hasil = await klien
          .from('pohon')
          .insert(Object.assign({ id: kode }, baris))
          .select(KOLOM_DETAIL_POHON_SERVER)
          .maybeSingle();

        if (!hasil.error && hasil.data) return petaPohonServer(hasil.data, [], null);
        if (hasil.error && percobaan === 0 && adalahBentrok(hasil.error)) continue;
        if (hasil.error) throw hasil.error;
        throw kesalahanData('Pohon baru belum bisa disimpan. Coba lagi.', 'database');
      }
      throw kesalahanData('Kode pohon bentrok. Coba lagi.', 'bentrok');
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalPohon(kesalahan, 'Data pohon gagal disimpan. Silakan coba lagi.');
    }
  }

  async function hitungLaporanPohonServer(id) {
    const kode = teksAman(id).trim().toUpperCase();
    if (!kode) return 0;
    try {
      const klien = ambilKlienSupabase();
      const hasil = await klien
        .from('laporan')
        .select('id', { count: 'exact', head: true })
        .eq('pohon_id', kode);
      if (hasil.error) throw hasil.error;
      return Number(hasil.count) || 0;
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalPohon(kesalahan, 'Jumlah laporan pohon gagal dicek. Silakan coba lagi.');
    }
  }

  async function hapusPohonServer(id) {
    const kode = teksAman(id).trim().toUpperCase();
    if (!kode) throw kesalahanData('Pohon tidak ditemukan.', 'tidak-ditemukan');
    try {
      const klien = ambilKlienSupabase();
      const hasil = await klien
        .from('pohon')
        .delete()
        .eq('id', kode)
        .select('id');
      if (hasil.error) {
        if (String(hasil.error.code || '') === '23503' || /foreign key/i.test(teksAman(hasil.error.message))) {
          throw kesalahanData(
            'Pohon belum bisa dihapus karena masih memiliki laporan atau riwayat. Hubungi petugas DLH.',
            'validasi'
          );
        }
        throw hasil.error;
      }
      const terhapus = Array.isArray(hasil.data) ? hasil.data : [];
      if (!terhapus.length) {
        throw kesalahanData('Pohon tidak ditemukan. Muat ulang daftar.', 'tidak-ditemukan');
      }
      return true;
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalPohon(kesalahan, 'Pohon gagal dihapus. Silakan coba lagi.');
    }
  }

  // ---------------------------------------------------------------------------
  // Supabase: jadwal pemeliharaan dan catatan rutin
  // ---------------------------------------------------------------------------

  function tanggalIsoHariIni() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  async function muatJadwalServer() {
    try {
      const klien = ambilKlienSupabase();
      const hasil = await klien
        .from('pohon')
        .select('id, kawasan, lokasi_tipe, jadwal_pangkas, jenis_pohon(nama, nama_latin)')
        .order('id', { ascending: true });
      if (hasil.error) throw hasil.error;
      return (Array.isArray(hasil.data) ? hasil.data : []).map((baris) => {
        const jenis = Array.isArray(baris.jenis_pohon) ? baris.jenis_pohon[0] : baris.jenis_pohon;
        return {
          id: teksAman(baris.id),
          nama: teksAman(jenis && jenis.nama) || 'Pohon',
          namaLatin: teksAman(jenis && jenis.nama_latin),
          kawasan: teksAman(baris.kawasan),
          lokasiTipe: teksAman(baris.lokasi_tipe) || 'taman',
          jadwalPangkas: teksAman(baris.jadwal_pangkas)
        };
      });
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalPohon(kesalahan, 'Jadwal pemeliharaan gagal dimuat. Silakan coba lagi.');
    }
  }

  async function ubahJadwalServer(id, tanggal) {
    const kode = teksAman(id).trim().toUpperCase();
    if (!kode) throw kesalahanData('Pohon tidak ditemukan.', 'tidak-ditemukan');
    const tgl = teksAman(tanggal).trim();
    if (tgl && !/^\d{4}-\d{2}-\d{2}$/.test(tgl)) {
      throw kesalahanData('Tanggal jadwal tidak valid.', 'validasi', 'jadwalPangkas');
    }
    try {
      const klien = ambilKlienSupabase();
      const hasil = await klien
        .from('pohon')
        .update({ jadwal_pangkas: tgl || null })
        .eq('id', kode)
        .select('id, jadwal_pangkas')
        .maybeSingle();
      if (hasil.error) throw hasil.error;
      if (!hasil.data) throw kesalahanData('Pohon tidak ditemukan. Muat ulang daftar.', 'tidak-ditemukan');
      return { id: teksAman(hasil.data.id), jadwalPangkas: teksAman(hasil.data.jadwal_pangkas) };
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalPohon(kesalahan, 'Jadwal pemangkasan gagal diperbarui. Silakan coba lagi.');
    }
  }

  async function tambahCatatanServer(data) {
    const sumber = data && typeof data === 'object' ? data : {};
    const pohonId = teksAman(sumber.pohonId).trim().toUpperCase();
    const jenisPekerjaan = teksAman(sumber.jenisPekerjaan).trim();
    const tanggal = teksAman(sumber.tanggal).trim();
    const oleh = teksAman(sumber.oleh).trim();
    const keterangan = teksAman(sumber.keterangan).trim();
    const jadwalBerikutnya = teksAman(sumber.jadwalPangkasBerikutnya).trim();
    const jenisValid = ['Pemangkasan', 'Pemeriksaan kesehatan', 'Pembersihan', 'Penyiraman', 'Pemupukan', 'Penanganan hama', 'Lainnya'];

    if (!pohonId) throw kesalahanData('Pilih pohon terlebih dahulu.', 'validasi', 'pohonId');
    if (!jenisValid.includes(jenisPekerjaan)) throw kesalahanData('Pilih jenis pekerjaan.', 'validasi', 'jenisPekerjaan');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) throw kesalahanData('Tanggal tidak valid.', 'validasi', 'tanggal');
    if (tanggal > tanggalIsoHariIni()) throw kesalahanData('Tanggal tidak boleh di masa depan.', 'validasi', 'tanggal');
    if (!oleh) throw kesalahanData('Pilih tim yang mengerjakan.', 'validasi', 'oleh');
    if (keterangan.length < 5 || keterangan.length > 300) {
      throw kesalahanData('Catatan wajib 5 sampai 300 karakter.', 'validasi', 'keterangan');
    }
    if (jadwalBerikutnya && !/^\d{4}-\d{2}-\d{2}$/.test(jadwalBerikutnya)) {
      throw kesalahanData('Jadwal pemangkasan berikutnya tidak valid.', 'validasi', 'jadwalPangkasBerikutnya');
    }

    try {
      const klien = ambilKlienSupabase();
      const baris = {
        pohon_id: pohonId,
        tanggal,
        keterangan,
        oleh,
        jenis_pekerjaan: jenisPekerjaan,
        sumber: 'manual',
        laporan_id: null
      };
      const hasil = await klien
        .from('riwayat_pohon')
        .insert(baris)
        .select('id, pohon_id, tanggal, keterangan, oleh, jenis_pekerjaan, sumber, laporan_id')
        .maybeSingle();
      if (hasil.error) throw hasil.error;
      if (!hasil.data) throw kesalahanData('Catatan gagal disimpan. Silakan coba lagi.', 'database');

      if (jenisPekerjaan === 'Pemangkasan' && jadwalBerikutnya) {
        const upd = await klien.from('pohon').update({ jadwal_pangkas: jadwalBerikutnya }).eq('id', pohonId);
        if (upd.error) throw upd.error;
      }

      return petaRiwayatServer(Object.assign({}, hasil.data, { id: hasil.data.id }));
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalPohon(kesalahan, 'Catatan pekerjaan gagal disimpan. Silakan coba lagi.');
    }
  }

  async function hapusCatatanServer(id) {
    const kode = String(id === null || id === undefined ? '' : id).trim();
    if (!kode) throw kesalahanData('Catatan tidak ditemukan.', 'tidak-ditemukan');
    try {
      const klien = ambilKlienSupabase();
      const hasil = await klien
        .from('riwayat_pohon')
        .delete()
        .eq('id', kode)
        .eq('sumber', 'manual')
        .select('id');
      if (hasil.error) throw hasil.error;
      const terhapus = Array.isArray(hasil.data) ? hasil.data : [];
      if (!terhapus.length) {
        throw kesalahanData('Catatan tidak ditemukan atau tidak bisa dihapus.', 'tidak-ditemukan');
      }
      return true;
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalPohon(kesalahan, 'Catatan gagal dihapus. Silakan coba lagi.');
    }
  }

  async function muatCatatanTerbaruServer(idPohon) {
    try {
      const klien = ambilKlienSupabase();
      let query = klien
        .from('riwayat_pohon')
        .select('id, pohon_id, tanggal, keterangan, oleh, jenis_pekerjaan, sumber, laporan_id, pohon(id, jenis_pohon(nama))')
        .order('tanggal', { ascending: false })
        .order('id', { ascending: false })
        .limit(20);
      const filter = teksAman(idPohon).trim().toUpperCase();
      if (filter) query = query.eq('pohon_id', filter);
      const hasil = await query;
      if (hasil.error) throw hasil.error;
      return (Array.isArray(hasil.data) ? hasil.data : []).map((baris) => {
        const pohon = Array.isArray(baris.pohon) ? baris.pohon[0] : baris.pohon;
        const jenis = pohon && (Array.isArray(pohon.jenis_pohon) ? pohon.jenis_pohon[0] : pohon.jenis_pohon);
        return {
          id: baris.id,
          pohonId: teksAman(baris.pohon_id),
          namaPohon: teksAman(jenis && jenis.nama) || 'Pohon',
          tanggal: teksAman(baris.tanggal),
          keterangan: teksAman(baris.keterangan),
          oleh: teksAman(baris.oleh),
          jenisPekerjaan: teksAman(baris.jenis_pekerjaan),
          sumber: teksAman(baris.sumber),
          laporanId: baris.laporan_id || null
        };
      });
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalPohon(kesalahan, 'Catatan pekerjaan gagal dimuat. Silakan coba lagi.');
    }
  }

  function petaLaporanServer(baris) {
    return {
      id: baris.id,
      kode: teksAman(baris.kode).trim().toUpperCase(),
      idPohon: teksAman(baris.pohon_id).trim().toUpperCase(),
      deskripsi: teksAman(baris.deskripsi),
      fotoPath: teksAman(baris.foto_path),
      waktu: teksAman(baris.dibuat_pada),
      tahap: Math.min(5, Math.max(1, Number(baris.tahap) || 1)),
      subTahap: teksAman(baris.sub_tahap),
      tim: teksAman(baris.tim),
      status: teksAman(baris.status) || 'aktif',
      alasanStatus: teksAman(baris.alasan_status),
      laporanUtamaId: baris.laporan_utama_id || null,
      catatanPelapor: teksAman(baris.catatan_pelapor),
      catatanHasil: teksAman(baris.catatan_hasil),
      perkiraanSelesai: teksAman(baris.perkiraan_selesai),
      diperbaruiPada: teksAman(baris.diperbarui_pada),
      fotoDihapusPada: teksAman(baris.foto_dihapus_pada)
    };
  }

  const KOLOM_LAPORAN_SERVER =
    'id, kode, pohon_id, deskripsi, foto_path, dibuat_pada, tahap, sub_tahap, tim, ' +
    'status, alasan_status, laporan_utama_id, catatan_pelapor, catatan_hasil, ' +
    'perkiraan_selesai, diperbarui_pada, foto_dihapus_pada';

  async function muatLaporanServer() {
    try {
      const klien = ambilKlienSupabase();
      const hasil = await klien
        .from('laporan')
        .select(KOLOM_LAPORAN_SERVER)
        .order('dibuat_pada', { ascending: false })
        .order('id', { ascending: false });
      if (hasil.error) throw hasil.error;

      return (Array.isArray(hasil.data) ? hasil.data : []).map(petaLaporanServer);
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalDasbor(kesalahan, 'Laporan warga gagal dimuat. Silakan coba lagi beberapa saat.');
    }
  }

  // ---------------------------------------------------------------------------
  // Supabase: tindak lanjut laporan oleh petugas
  // ---------------------------------------------------------------------------

  const PEMETAAN_PERUBAHAN = Object.freeze({
    tahap: 'tahap',
    subTahap: 'sub_tahap',
    tim: 'tim',
    catatanHasil: 'catatan_hasil',
    status: 'status',
    alasanStatus: 'alasan_status',
    laporanUtamaId: 'laporan_utama_id',
    catatanPelapor: 'catatan_pelapor',
    perkiraanSelesai: 'perkiraan_selesai'
  });
  const KOLOM_OPSIONAL_KOSONG = Object.freeze([
    'tim', 'alasan_status', 'laporan_utama_id', 'catatan_pelapor', 'perkiraan_selesai'
  ]);

  function normalisasiPerubahanLaporan(perubahan) {
    const sumber = perubahan && typeof perubahan === 'object' ? perubahan : {};
    const baris = {};

    Object.keys(PEMETAAN_PERUBAHAN).forEach((kunci) => {
      if (!Object.prototype.hasOwnProperty.call(sumber, kunci)) return;
      const kolom = PEMETAAN_PERUBAHAN[kunci];
      let nilai = sumber[kunci];

      if (nilai === null || nilai === undefined ||
          (KOLOM_OPSIONAL_KOSONG.includes(kolom) && String(nilai).trim() === '')) {
        baris[kolom] = null;
        return;
      }

      if (kunci === 'tahap') {
        nilai = Number(nilai);
        if (!Number.isInteger(nilai) || nilai < 1 || nilai > 5) {
          throw kesalahanData('Tahap laporan tidak valid.', 'validasi');
        }
      } else if (kunci === 'subTahap') {
        nilai = String(nilai).trim();
        if (!SUB_TAHAP_SERVER.includes(nilai)) {
          throw kesalahanData('Sub-tahap pengerjaan tidak valid.', 'validasi');
        }
      } else if (kunci === 'tim') {
        nilai = String(nilai).trim();
        if (!TIM.includes(nilai)) {
          throw kesalahanData('Tim lapangan tidak valid.', 'validasi');
        }
      } else if (kunci === 'status') {
        nilai = String(nilai).trim();
        if (!STATUS_LAPORAN.includes(nilai)) {
          throw kesalahanData('Status laporan tidak valid.', 'validasi');
        }
      } else if (kunci === 'laporanUtamaId') {
        nilai = String(nilai).trim();
        if (!/^\d+$/.test(nilai)) {
          throw kesalahanData('Pilihan laporan utama tidak valid.', 'validasi');
        }
      } else if (kunci === 'perkiraanSelesai') {
        nilai = String(nilai).trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(nilai)) {
          throw kesalahanData('Perkiraan selesai harus berupa tanggal.', 'validasi');
        }
      } else {
        nilai = String(nilai).trim();
        if (nilai.length > 300) {
          throw kesalahanData('Teks maksimal 300 karakter.', 'validasi');
        }
        if ((kunci === 'catatanHasil' || kunci === 'alasanStatus') && nilai.length < 5) {
          throw kesalahanData('Teks minimal 5 karakter.', 'validasi');
        }
      }
      baris[kolom] = nilai;
    });

    if (!Object.keys(baris).length) {
      throw kesalahanData('Tidak ada perubahan laporan yang disimpan.', 'validasi');
    }
    return baris;
  }

  function klasifikasiGagalUbahLaporan(kesalahan) {
    const asli = kesalahan || {};
    const pesanAsli = teksAman(asli.message || asli.pesan || asli);

    if (/sedang diubah petugas lain/i.test(pesanAsli)) {
      return kesalahanData('Laporan sudah diubah petugas lain. Muat ulang.', 'bentrok');
    }
    if (/laporan utama/i.test(pesanAsli)) {
      return kesalahanData(
        'Laporan utama tidak valid. Pilih laporan aktif lain pada pohon yang sama.',
        'database'
      );
    }
    if (/catatan hasil wajib/i.test(pesanAsli)) {
      return kesalahanData('Catatan hasil wajib diisi minimal 5 karakter.', 'validasi');
    }
    if (/duplikat atau tidak valid tidak bisa/i.test(pesanAsli)) {
      return kesalahanData('Laporan duplikat atau tidak valid tidak bisa dilanjutkan.', 'database');
    }
    const klasifikasi = klasifikasiGagalDasbor(
      kesalahan,
      'Perubahan laporan gagal disimpan. Silakan coba lagi.'
    );
    if (klasifikasi.kode === 'akses') {
      return kesalahanData('Perubahan laporan tidak diizinkan. Hubungi petugas DLH.', 'akses');
    }
    return klasifikasi;
  }

  // Update hanya terjadi bila tahap laporan masih sama seperti saat dibaca.
  // Bila ada petugas lain yang lebih dulu mengubah, .select() mengembalikan 0 baris.
  async function ubahLaporanServer(id, perubahan, tahapLama) {
    const kunci = String(id === null || id === undefined ? '' : id).trim();
    const tahapSaatIni = Number(tahapLama);
    if (!/^\d+$/.test(kunci) ||
        !Number.isInteger(tahapSaatIni) || tahapSaatIni < 1 || tahapSaatIni > 5) {
      throw kesalahanData('Laporan tidak ditemukan. Muat ulang daftar.', 'validasi');
    }
    const baris = normalisasiPerubahanLaporan(perubahan);

    try {
      const klien = ambilKlienSupabase();
      const hasil = await klien
        .from('laporan')
        .update(baris)
        .eq('id', kunci)
        .eq('tahap', tahapSaatIni)
        .select(KOLOM_LAPORAN_SERVER);

      if (hasil.error) throw hasil.error;
      const terubah = Array.isArray(hasil.data) ? hasil.data : [];
      if (terubah.length !== 1) {
        throw kesalahanData('Laporan sudah diubah petugas lain. Muat ulang.', 'bentrok');
      }
      return petaLaporanServer(terubah[0]);
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalUbahLaporan(kesalahan);
    }
  }

  async function urlFotoLaporan(path) {
    const namaBerkas = teksAman(path).trim();
    if (!namaBerkas) throw kesalahanData('Foto laporan tidak tersedia.', 'foto');

    try {
      const klien = ambilKlienSupabase();
      // Tautan hanya berlaku 5 menit; pemanggil membuat ulang saat dialog dibuka.
      const hasil = await klien.storage
        .from('foto-laporan')
        .createSignedUrl(namaBerkas, 300);
      if (hasil.error) throw hasil.error;
      const tautan = hasil.data && hasil.data.signedUrl;
      if (!tautan) throw kesalahanData('Foto laporan tidak dapat ditampilkan.', 'foto');
      return tautan;
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalDasbor(
        kesalahan,
        'Foto laporan tidak dapat ditampilkan. Silakan buka kembali detail laporan.'
      );
    }
  }

  // ---------------------------------------------------------------------------
  // Supabase: pembersihan arsip laporan (foto dan baris laporan)
  // ---------------------------------------------------------------------------

  function berkasFotoTidakAda(kesalahan) {
    const pesan = teksAman(
      kesalahan && (kesalahan.message || kesalahan.pesan || kesalahan)
    ).toLowerCase();
    return /not found|tidak ditemukan|does not exist|nosuchkey|no such file|404/.test(pesan);
  }

  async function ambilBarisLaporanUntukHapus(klien, kunci) {
    const hasil = await klien
      .from('laporan')
      .select('id, foto_path, foto_dihapus_pada')
      .eq('id', kunci)
      .maybeSingle();
    if (hasil.error) throw hasil.error;
    if (!hasil.data) {
      throw kesalahanData('Laporan tidak ditemukan. Muat ulang daftar.', 'tidak-ditemukan');
    }
    return hasil.data;
  }

  async function hapusBerkasFotoLaporan(klien, path) {
    const namaBerkas = teksAman(path).trim();
    if (!namaBerkas) return;
    const hasil = await klien.storage.from('foto-laporan').remove([namaBerkas]);
    // Berkas yang memang sudah tidak ada dianggap berhasil.
    if (hasil.error && !berkasFotoTidakAda(hasil.error)) throw hasil.error;
  }

  async function tandaiFotoDihapus(klien, kunci) {
    const hasil = await klien
      .from('laporan')
      .update({ foto_dihapus_pada: new Date().toISOString() })
      .eq('id', kunci)
      .select('id');
    if (hasil.error) throw hasil.error;
    const terubah = Array.isArray(hasil.data) ? hasil.data : [];
    if (terubah.length !== 1) {
      throw kesalahanData('Laporan tidak ditemukan. Muat ulang daftar.', 'tidak-ditemukan');
    }
  }

  async function hapusFotoLaporanServer(id) {
    const kunci = teksAman(id).trim();
    if (!/^\d+$/.test(kunci)) {
      throw kesalahanData('Laporan tidak ditemukan. Muat ulang daftar.', 'validasi');
    }

    try {
      const klien = ambilKlienSupabase();
      const baris = await ambilBarisLaporanUntukHapus(klien, kunci);
      if (baris.foto_dihapus_pada) return true;
      await hapusBerkasFotoLaporan(klien, baris.foto_path);
      await tandaiFotoDihapus(klien, kunci);
      return true;
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalDasbor(
        kesalahan,
        'Foto laporan gagal dihapus. Silakan coba lagi beberapa saat.'
      );
    }
  }

  async function hapusLaporanServer(id) {
    const kunci = teksAman(id).trim();
    if (!/^\d+$/.test(kunci)) {
      throw kesalahanData('Laporan tidak ditemukan. Muat ulang daftar.', 'validasi');
    }

    try {
      const klien = ambilKlienSupabase();
      const baris = await ambilBarisLaporanUntukHapus(klien, kunci);

      // Foto harus hilang lebih dulu. Bila gagal, baris laporan sengaja dipertahankan.
      if (teksAman(baris.foto_path).trim() && !baris.foto_dihapus_pada) {
        try {
          await hapusFotoLaporanServer(kunci);
        } catch (kesalahan) {
          if (kesalahan && kesalahan.kode) {
            if (kesalahan.kode === 'sessie') throw kesalahan;
            throw kesalahanData(
              'Foto laporan gagal dihapus. Laporan belum dihapus. Silakan coba lagi.',
              'foto'
            );
          }
          throw kesalahan;
        }
      }

      const hasil = await klien.from('laporan').delete().eq('id', kunci).select('id');
      if (hasil.error) throw hasil.error;
      const terhapus = Array.isArray(hasil.data) ? hasil.data : [];
      if (terhapus.length !== 1) {
        throw kesalahanData('Laporan tidak ditemukan. Muat ulang daftar.', 'tidak-ditemukan');
      }
      return true;
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalDasbor(
        kesalahan,
        'Laporan gagal dihapus. Silakan coba lagi beberapa saat.'
      );
    }
  }

  // ---------------------------------------------------------------------------
  // Supabase: kirim laporan warga (unggah foto lalu panggil RPC)
  // ---------------------------------------------------------------------------

  function dataUrlKeBlob(dataUrl) {
    const cocok = /^data:([^;,]+)?(;base64)?,([\s\S]*)$/.exec(String(dataUrl || ''));
    if (!cocok) {
      throw kesalahanData('Foto laporan belum tersedia. Ambil foto terlebih dahulu.', 'foto');
    }
    if (!String(cocok[1] || 'image/jpeg').toLowerCase().startsWith('image/')) {
      throw kesalahanData('Foto laporan harus berupa gambar.', 'foto');
    }

    let biner;
    try {
      biner = cocok[2] ? atob(cocok[3]) : decodeURIComponent(cocok[3]);
    } catch (kesalahan) {
      throw kesalahanData('Foto tidak dapat dibaca. Coba foto lain.', 'foto');
    }
    const byte = new Uint8Array(biner.length);
    for (let i = 0; i < biner.length; i += 1) byte[i] = biner.charCodeAt(i);
    return new Blob([byte], { type: 'image/jpeg' });
  }

  function gambarDariDataUrl(dataUrl) {
    return new Promise((resolve, reject) => {
      const gambar = new Image();
      gambar.onerror = () => reject(kesalahanData('Foto tidak dapat dibaca. Coba foto lain.', 'foto'));
      gambar.onload = () => resolve(gambar);
      gambar.src = String(dataUrl || '');
    });
  }

  function dataUrlDariGambar(gambar, kualitas) {
    const sisi = Math.max(gambar.naturalWidth, gambar.naturalHeight);
    if (!sisi) throw kesalahanData('Ukuran foto tidak valid. Coba foto lain.', 'foto');
    const skala = Math.min(1, SISI_MAKS_LOPORAN / sisi);
    const lebar = Math.max(1, Math.round(gambar.naturalWidth * skala));
    const tinggi = Math.max(1, Math.round(gambar.naturalHeight * skala));
    const kanvas = document.createElement('canvas');
    kanvas.width = lebar;
    kanvas.height = tinggi;
    const konteks = kanvas.getContext('2d');
    if (!konteks) throw kesalahanData('Browser tidak dapat memproses foto.', 'foto');
    konteks.fillStyle = '#FFFFFF';
    konteks.fillRect(0, 0, lebar, tinggi);
    konteks.drawImage(gambar, 0, 0, lebar, tinggi);
    return kanvas.toDataURL('image/jpeg', kualitas);
  }

  async function siapkanFotoLaporan(fotoDataUrl) {
    const foto = dataUrlKeBlob(fotoDataUrl);
    if (foto.size <= BATAS_FOTO_LOPORAN) return foto;

    // Foto besar dikompres ulang: kualitas 0.6, lalu 0.5 bila masih > 1 MB.
    const gambar = await gambarDariDataUrl(fotoDataUrl);
    for (const kualitas of [0.6, 0.5]) {
      const hasil = dataUrlKeBlob(dataUrlDariGambar(gambar, kualitas));
      if (hasil.size <= BATAS_FOTO_LOPORAN) return hasil;
    }
    throw kesalahanData('Foto masih terlalu besar (maksimal 1 MB). Coba foto lain.', 'foto');
  }

  function klasifikasiGagalLaporan(kesalahan) {
    const asli = kesalahan || {};
    const pesanAsli = teksAman(asli.message || asli.pesan || asli);

    if (/sedang ditangani/i.test(pesanAsli)) {
      return kesalahanData(
        'Pohon sedang ditangani petugas. Halaman ini akan kembali normal setelah perawatan selesai.',
        'sedang-ditangani'
      );
    }
    if (/3 laporan.*menunggu|menunggu.*3 laporan/i.test(pesanAsli)) {
      return kesalahanData(
        'Sudah ada 3 laporan menunggu untuk pohon ini. Petugas akan segera memeriksanya.',
        'penuh'
      );
    }
    if (/terlalu banyak laporan/i.test(pesanAsli)) {
      return kesalahanData('Terlalu banyak laporan untuk pohon ini. Coba lagi nanti.', 'terlalu-banyak');
    }
    if (gagalJaringan(asli, pesanAsli)) {
      return kesalahanData('Koneksi internet sedang bermasalah. Periksa jaringan lalu coba lagi.', 'jaringan');
    }
    return kesalahanData('Laporan belum bisa dikirim. Silakan coba lagi beberapa saat.', 'database');
  }

  async function kirimLaporanServer(masukan) {
    const sumber = masukan || {};
    const idPohon = teksAman(sumber.idPohon).trim().toUpperCase();
    const deskripsi = teksAman(sumber.deskripsi).trim();
    if (!idPohon) throw kesalahanData('Pohon tidak ditemukan.', 'tidak-ditemukan');
    if (deskripsi.length < 10 || deskripsi.length > 500) {
      throw kesalahanData('Deskripsi harus 10 sampai 500 karakter.', 'validasi');
    }

    try {
      const klien = ambilKlienSupabase();
      if (!window.crypto || typeof window.crypto.randomUUID !== 'function') {
        throw kesalahanData('Browser belum mendukung pengiriman laporan. Gunakan browser versi terbaru.', 'browser');
      }

      const foto = await siapkanFotoLaporan(sumber.fotoDataUrl);
      const path = idPohon + '/' + window.crypto.randomUUID() + '.jpg';
      const unggah = await klien.storage
        .from('foto-laporan')
        .upload(path, foto, { contentType: 'image/jpeg', cacheControl: '3600', upsert: false });
      if (unggah.error) throw klasifikasiGagalLaporan(unggah.error);

      const hasil = await klien.rpc('buat_laporan', {
        p_pohon_id: idPohon,
        p_deskripsi: deskripsi,
        p_foto_path: path
      });
      if (hasil.error) {
        // Laporan ditolak: foto yang sudah diunggah dibersihkan sebisanya.
        try {
          await klien.storage.from('foto-laporan').remove([path]);
        } catch (bersih) {
          // Pembersihan gagal tidak mengubah pesan error untuk warga.
        }
        throw klasifikasiGagalLaporan(hasil.error);
      }

      const data = hasil.data || {};
      const kodeLengkap = teksAman(data.kode_lengkap).trim().toUpperCase();
      if (!kodeLengkap) {
        throw kesalahanData('Laporan belum bisa dikonfirmasi. Silakan coba lagi.', 'database');
      }
      return { kodeLengkap };
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalLaporan(kesalahan);
    }
  }

  async function statusFormLaporServer(id) {
    const kode = teksAman(id).trim().toUpperCase();
    if (!kode) return { terbuka: true, alasan: null, menunggu: 0 };
    try {
      const klien = ambilKlienSupabase();
      const hasil = await klien.rpc('status_form_lapor', { p_pohon_id: kode });
      if (hasil.error || !hasil.data) return { terbuka: true, alasan: null, menunggu: 0 };
      const data = hasil.data;
      return {
        terbuka: data.terbuka !== false,
        alasan: ['sedang_ditangani', 'penuh'].includes(data.alasan) ? data.alasan : null,
        menunggu: Number(data.menunggu) || 0
      };
    } catch (kesalahan) {
      // Status hanya penanda: form tetap bisa dicoba bila RPC gagal.
      return { terbuka: true, alasan: null, menunggu: 0 };
    }
  }

  async function cekLaporanServer(kodeLengkap) {
    const kode = teksAman(kodeLengkap).trim().toUpperCase();
    try {
      const klien = ambilKlienSupabase();
      const hasil = await klien.rpc('cek_laporan_kode', {
        p_kode_lengkap: kode
      });
      if (hasil.error) throw klasifikasiGagalCek(hasil.error);

      const data = hasil.data || {};
      if (data.ok !== true) {
        if (data.alasan === 'terkunci') {
          throw kesalahanData('Terlalu banyak percobaan. Coba lagi 15 menit lagi.', 'terkunci');
        }
        throw kesalahanData('ID atau sandi tidak cocok', 'salah');
      }

      const riwayat = Array.isArray(data.riwayat) ? data.riwayat : [];
      return {
        kode: teksAman(data.kode).trim().toUpperCase() || kodeLaporan,
        pohonId: teksAman(data.pohon_id).trim().toUpperCase(),
        deskripsi: teksAman(data.deskripsi),
        status: teksAman(data.status) || 'aktif',
        alasanStatus: teksAman(data.alasan_status),
        digabung: data.digabung === true,
        tahap: Math.min(5, Math.max(1, Number(data.tahap) || 1)),
        subTahap: teksAman(data.sub_tahap),
        catatan: teksAman(data.catatan),
        perkiraanSelesai: teksAman(data.perkiraan_selesai),
        dibuatPada: teksAman(data.dibuat_pada),
        riwayat: riwayat.map((item) => ({
          tahap: Math.min(5, Math.max(1, Number(item.tahap) || 1)),
          keterangan: teksAman(item.keterangan),
          waktu: teksAman(item.waktu)
        }))
      };
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode) throw kesalahan;
      throw klasifikasiGagalCek(kesalahan);
    }
  }

  function klasifikasiGagalCek(kesalahan) {
    const asli = kesalahan || {};
    const pesanAsli = teksAman(asli.message || asli.pesan || asli);
    if (gagalJaringan(asli, pesanAsli)) {
      return kesalahanData(
        'Koneksi internet sedang bermasalah. Periksa jaringan lalu coba lagi.',
        'jaringan'
      );
    }
    // Pesan teknis database sengaja tidak diteruskan ke halaman.
    return kesalahanData('Laporan belum bisa dicek. Silakan coba lagi beberapa saat.', 'database');
  }

  // ---------------------------------------------------------------------------
  // Supabase: login petugas
  // ---------------------------------------------------------------------------

  function rincianSesi(sesi) {
    if (!sesi || !sesi.user) return null;
    const email = teksAman(sesi.user.email).trim();
    return email ? { email, pengguna: sesi.user } : null;
  }

  async function masuk(email, sandi) {
    // Kata sandi hanya dibaca sekali untuk dikirim ke Supabase Auth.
    const alamat = teksAman(email).trim().toLowerCase();
    const kataSandi = teksAman(sandi);
    const pesanSalah = 'Email atau sandi salah';

    if (!alamat || !kataSandi) throw kesalahanData(pesanSalah, 'kredensial');

    try {
      const klien = ambilKlienSupabase();
      const hasil = await klien.auth.signInWithPassword({
        email: alamat,
        password: kataSandi
      });
      if (hasil.error) throw kesalahanData(pesanSalah, 'kredensial');

      const sesi = hasil.data && hasil.data.session;
      const rincian = rincianSesi(sesi);
      if (!rincian) throw kesalahanData(pesanSalah, 'kredensial');
      return rincian;
    } catch (kesalahan) {
      // Detail error sengaja tidak diteruskan agar tidak membocorkan akun.
      if (kesalahan && kesalahan.kode === 'kredensial') throw kesalahan;
      throw kesalahanData(pesanSalah, 'kredensial');
    }
  }

  async function ambilSesi() {
    try {
      const klien = ambilKlienSupabase();
      const hasil = await klien.auth.getSession();
      if (hasil.error) return null;
      return rincianSesi(hasil.data && hasil.data.session);
    } catch (kesalahan) {
      // Konfigurasi atau jaringan bermasalah dianggap sebagai tidak ada sesi.
      return null;
    }
  }

  async function keluar() {
    try {
      const klien = ambilKlienSupabase();
      const hasil = await klien.auth.signOut();
      return hasil.error ? { ok: false, pesan: 'Gagal keluar. Coba lagi.' } : { ok: true };
    } catch (kesalahan) {
      return { ok: false, pesan: 'Gagal keluar. Coba lagi.' };
    }
  }

  // ---------------------------------------------------------------------------
  // API publik
  // ---------------------------------------------------------------------------

  window.SIPohon = Object.freeze({
    KUNCI,
    DATA_VERSION,
    NAMA_TAMAN,
    STATUS,
    LABEL_STATUS,
    LABEL_TAHAP,
    LABEL_PROGRES,
    SUB_TAHAP,
    SUB_TAHAP_SERVER,
    LABEL_SUB_TAHAP,
    TIM,
    dataAwal,
    muatData,
    simpanData,
    resetData,
    penyimpananTersedia,
    getSemuaPohon,
    getPohon,
    muatPohonServer,
    muatSemuaPohonServer,
    muatDaftarPohonServer,
    muatJenisServer,
    muatJenisLengkapServer,
    simpanJenisServer,
    unggahFotoJenisServer,
    hapusFotoJenisServer,
    hapusJenisServer,
    muatJadwalServer,
    ubahJadwalServer,
    tambahCatatanServer,
    hapusCatatanServer,
    muatCatatanTerbaruServer,
    simpanPohonServer,
    hitungLaporanPohonServer,
    hapusPohonServer,
    muatLaporanServer,
    ubahLaporanServer,
    hapusFotoLaporanServer,
    hapusLaporanServer,
    urlFotoLaporan,
    statusFormLaporServer,
    kirimLaporanServer,
    cekLaporanServer,
    masuk,
    keluar,
    ambilSesi,
    getSemuaLaporan,
    getLaporan,
    laporanUntukPohon,
    laporanBerjalan,
    hitungMetrik,
    kodePohonBerikutnya,
    tambahLaporan,
    ubahTahapLaporan,
    tambahPohon,
    ubahPohon,
    hapusPohon,
    formatTanggalIndonesia,
    formatTanggalLengkapWIB,
    formatJamWIB,
    waktuRelatif,
    labelTahap,
    labelSubTahap,
    labelTahapLengkap,
    perkiraanSelesai
  });
})();
