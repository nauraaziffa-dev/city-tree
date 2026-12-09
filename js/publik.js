/**
 * publik.js — logika halaman publik satu pohon.
 */
(function () {
  'use strict';

  const KODE_CONTOH = 'PH-YOG-042';
  const BATAS_FOTO = 5 * 1024 * 1024;
  const SISI_MAKS_FOTO = 1280;

  // Panel kamera dipasang sekali; form laporan memanggilnya lewat objek ini.
  let panelKamera = null;

  const IKON = Object.freeze({
    kamera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    pohon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 3 6 11h3l-2 4h10l-2-4h3L12 3Z"/><path d="M12 15v6M9 21h6"/></svg>'
  });

  // Ilustrasi dua warna untuk kartu statistik. Class di dalam SVG dipakai CSS animasi.
  const ILUSTRASI_STAT = Object.freeze({
    usia: `<svg class="ikon-stat-svg" viewBox="0 0 48 48" role="img" aria-label="Tunas pohon" focusable="false">
      <ellipse cx="24" cy="42" rx="13" ry="3" fill="#2D5A27" opacity=".15"/>
      <g class="tunas"><path d="M24 41V24" stroke="#8A5A2B" stroke-width="3.2" stroke-linecap="round" fill="none"/>
      <path class="daun1" d="M24 26C14 26 9 20 9 12c8 0 15 4 15 14Z" fill="#7BB661"/>
      <path class="daun2" d="M24 22c0-8 5-13 15-13 0 8-6 13-15 13Z" fill="#2D5A27"/></g>
    </svg>`,
    air: `<svg class="ikon-stat-svg" viewBox="0 0 48 48" role="img" aria-label="Tetes air" focusable="false">
      <ellipse class="riak" cx="24" cy="43" rx="12" ry="2.5" fill="none" stroke="#1F4E79" stroke-width="1.6"/>
      <g class="tetes"><path d="M24 5C31 14 36 20 36 27a12 12 0 0 1-24 0c0-7 5-13 12-22Z" fill="#5B9BD5"/>
      <path d="M17.5 28a6.5 6.5 0 0 0 5.5 6.4" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".9"/></g>
    </svg>`,
    pangkas: `<svg class="ikon-stat-svg" viewBox="0 0 48 48" role="img" aria-label="Gunting pangkas" focusable="false">
      <g class="bilah1"><path d="M17 31 34 8" stroke="#7A4B00" stroke-width="3.4" stroke-linecap="round" fill="none"/><circle cx="14" cy="36" r="6" fill="#F2B84B"/><circle cx="14" cy="36" r="2.4" fill="#fff"/></g>
      <g class="bilah2"><path d="M31 31 14 8" stroke="#7A4B00" stroke-width="3.4" stroke-linecap="round" fill="none"/><circle cx="34" cy="36" r="6" fill="#F2B84B"/><circle cx="34" cy="36" r="2.4" fill="#fff"/></g>
      <circle cx="24" cy="22.5" r="2.2" fill="#7A4B00"/>
    </svg>`
  });

  const PANAH_AKORDEON = '<svg class="akordeon-panah" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#1B3B1A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6"/></svg>';

  // Label ringkas khusus penanda melayang di atas layar.
  const LABEL_RINGKAS = Object.freeze({
    aman: 'Aman',
    perhatian: 'Perhatian',
    kritis: 'Kritis',
    dikerjakan: 'Dikerjakan'
  });

  const isiHalaman = document.getElementById('isi-halaman');

  let pengamatPenanda = null;

  // Penanda melayang hanya tampil setelah bagian aslinya terlewat ke atas.
  // Saat tersembunyi, penanda diberi aria-hidden dan tidak dapat difokus.
  function aturTampilPenanda(penanda, tampak, fokusabel) {
    if (!penanda) return;

    if (!tampak && penanda.contains(document.activeElement)) {
      document.activeElement.blur();
    }

    penanda.classList.toggle('tampil', tampak);
    if (tampak) {
      penanda.removeAttribute('aria-hidden');
      if ('inert' in penanda) penanda.inert = false;
      else penanda.removeAttribute('inert');
    } else {
      penanda.setAttribute('aria-hidden', 'true');
      if ('inert' in penanda) penanda.inert = true;
      else penanda.setAttribute('inert', '');
    }

    (fokusabel || []).forEach((elemen) => {
      if (!elemen) return;
      if (tampak) elemen.removeAttribute('tabindex');
      else elemen.setAttribute('tabindex', '-1');
    });
  }

  function pasangPenandaGulir(pemicu, penanda, fokusabel) {
    if (!pemicu || !penanda) return;
    if (pengamatPenanda) pengamatPenanda.disconnect();

    let terlihat = true;
    let sudahTerlewat = false;
    let tampak = false;

    const bisaDigulir = () => document.documentElement.scrollHeight > window.innerHeight + 2;

    const perbarui = () => {
      const seharusnya = sudahTerlewat && !terlihat && bisaDigulir();
      if (seharusnya === tampak) return;
      tampak = seharusnya;
      aturTampilPenanda(penanda, tampak, fokusabel);
    };

    if ('IntersectionObserver' in window) {
      pengamatPenanda = new IntersectionObserver((entri) => {
        const bagian = entri[entri.length - 1];
        terlihat = bagian.isIntersecting;
        sudahTerlewat = !bagian.isIntersecting && bagian.boundingClientRect.bottom <= 0;
        perbarui();
      }, { threshold: 0 });
      pengamatPenanda.observe(pemicu);
    } else {
      const ukur = () => {
        const kotak = pemicu.getBoundingClientRect();
        terlihat = kotak.bottom > 0 && kotak.top < window.innerHeight;
        sudahTerlewat = kotak.bottom <= 0;
        perbarui();
      };
      window.addEventListener('scroll', ukur, { passive: true });
      window.addEventListener('resize', ukur);
      ukur();
    }

    window.addEventListener('resize', perbarui);
    aturTampilPenanda(penanda, false, fokusabel);
  }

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

  function normalisasiKode(nilai) {
    let kode = String(nilai || '').trim().toUpperCase();
    if (/^\d{1,3}$/.test(kode)) {
      kode = 'PH-YOG-' + kode.padStart(3, '0');
    }
    return kode;
  }

  function kelasStatus(status) {
    return ['aman', 'perhatian', 'kritis', 'dikerjakan'].includes(status)
      ? status
      : 'perhatian';
  }

  // Laporan pada tahap 4 berarti perawatan sedang berlangsung. Status ini
  // dipakai juga saat data laporan diubah manual tanpa memperbarui status pohon.
  function sedangDikerjakan(pohon, laporan) {
    if (!laporan) return false;
    return Number(laporan.tahap) === 4 || pohon.status === 'dikerjakan';
  }

  function statusTampil(pohon, laporan) {
    if (sedangDikerjakan(pohon, laporan)) return 'dikerjakan';
    // Status lama "dikerjakan" tanpa laporan berjalan dianggap sudah normal.
    if (!laporan && pohon.status === 'dikerjakan') return 'aman';
    return kelasStatus(pohon.status);
  }

  async function mulai() {
    if (!window.SIPohon) {
      isiHalaman.innerHTML = '<section class="kartu kartu-isi"><p>Data pohon gagal dimuat. Muat ulang halaman ini.</p></section>';
      return;
    }

    pasangDialogScan();
    pasangDialogKamera();

    const parameter = new URLSearchParams(window.location.search);
    const mentah = parameter.get('id');

    if (mentah === null || !String(mentah).trim()) {
      tampilkanTanpaKode();
      return;
    }

    const kode = normalisasiKode(mentah);
    if (!kode) {
      tampilkanTidakDitemukan(mentah);
      return;
    }

    await muatDanTampilkan(kode, mentah);
  }

  function terapkanMasuk(wadah) {
    if (!wadah) return;
    Array.prototype.slice.call(wadah.children, 0, 6).forEach((anak, urutan) => {
      if (anak.classList.contains('penanda-melayang')) return;
      anak.classList.add('masuk');
      anak.style.setProperty('--jeda-masuk', String(urutan));
    });
  }

  function tampilkanMemuat() {
    isiHalaman.innerHTML = `
      <section class="kartu kartu-pohon" aria-label="Memuat data pohon" aria-busy="true" role="status">
        <div class="kepala-pohon">
          <div class="kerangka-identitas">
            <div class="skeleton skeleton-kode-pohon"></div>
            <div class="skeleton skeleton-judul-pohon"></div>
            <div class="skeleton skeleton-latin-pohon"></div>
            <div class="skeleton skeleton-badge-pohon"></div>
          </div>
          <figure class="foto-pohon" aria-hidden="true">
            <div class="skeleton skeleton-foto-pohon"></div>
          </figure>
        </div>
        <div class="kartu-isi">
          <div class="statistik-grid" aria-hidden="true">
            <div class="statistik">
              <div class="skeleton skeleton-ikon-stat"></div>
              <div class="skeleton skeleton-label-stat"></div>
              <div class="skeleton skeleton-nilai-stat"></div>
            </div>
            <div class="statistik">
              <div class="skeleton skeleton-ikon-stat"></div>
              <div class="skeleton skeleton-label-stat"></div>
              <div class="skeleton skeleton-nilai-stat"></div>
            </div>
            <div class="statistik">
              <div class="skeleton skeleton-ikon-stat"></div>
              <div class="skeleton skeleton-label-stat"></div>
              <div class="skeleton skeleton-nilai-stat"></div>
            </div>
            <div class="statistik">
              <div class="skeleton skeleton-ikon-stat"></div>
              <div class="skeleton skeleton-label-stat"></div>
              <div class="skeleton skeleton-nilai-stat"></div>
            </div>
          </div>
        </div>
      </section>
      <section class="bagian" aria-hidden="true">
        <div class="skeleton skeleton-akordeon"></div>
        <div class="skeleton skeleton-akordeon"></div>
      </section>
    `;
  }

  async function muatDanTampilkan(kode, kodeMentah) {
    tampilkanMemuat();
    try {
      const pohon = await window.SIPohon.muatPohonServer(kode);
      if (!pohon) {
        tampilkanTidakDitemukan(kodeMentah);
        return;
      }
      const statusForm = await window.SIPohon.statusFormLaporServer(kode);
      tampilkanPohon(pohon, statusForm);
    } catch (kesalahan) {
      if (kesalahan && kesalahan.kode === 'tidak-ditemukan') {
        tampilkanTidakDitemukan(kodeMentah);
        return;
      }
      const pesan = kesalahan && kesalahan.pesan
        ? kesalahan.pesan
        : 'Data pohon belum bisa dimuat. Silakan coba lagi.';
      tampilkanGagal(pesan, kode);
    }
  }

  function tampilkanGagal(pesan, kode) {
    document.title = 'Data tidak dapat dimuat — Sistem Informasi Pohon Perkotaan';
    isiHalaman.innerHTML = `
      <section class="kartu kartu-isi keadaan-kosong">
        <span class="ikon-kosong" aria-hidden="true">${IKON.pohon}</span>
        <h1>Data tidak dapat dimuat</h1>
        <p class="teks-redup">${esc(pesan)}</p>
        <div class="aksi-kosong">
          <button class="tombol tombol-utama" type="button" id="tombol-coba-lagi">Coba Lagi</button>
          <a class="tombol tombol-sekunder" href="taman.html">Lihat Daftar Pohon Kawasan</a>
        </div>
      </section>
    `;
    const tombolCoba = document.getElementById('tombol-coba-lagi');
    if (tombolCoba) {
      tombolCoba.addEventListener('click', () => muatDanTampilkan(kode, kode));
    }
  }

  function tampilkanTanpaKode() {
    document.title = 'Pohon tidak ditemukan — Sistem Informasi Pohon Perkotaan';
    isiHalaman.innerHTML = `
      <section class="kartu kartu-isi keadaan-kosong">
        <span class="ikon-kosong" aria-hidden="true">${IKON.pohon}</span>
        <h1>Pohon tidak ditemukan</h1>
        <p class="teks-redup">Tautan ini belum menyertakan kode pohon. Pilih pohon dari daftar kawasan, atau buka contoh halaman pohon untuk melihat tampilannya.</p>
        <div class="aksi-kosong">
          <a class="tombol tombol-utama" href="taman.html">Lihat Daftar Pohon Kawasan</a>
          <a class="tombol tombol-sekunder" href="index.html?id=${KODE_CONTOH}">Lihat contoh: ${KODE_CONTOH}</a>
        </div>
      </section>
    `;
  }

  function tampilkanTidakDitemukan(kode) {
    document.title = 'Pohon tidak ditemukan — Sistem Informasi Pohon Perkotaan';
    const keterangan = kode
      ? 'Kode <strong>' + esc(kode) + '</strong> tidak ada dalam data pohon.'
      : 'Kode pohon tidak tersedia pada tautan ini.';
    isiHalaman.innerHTML = `
      <section class="kartu kartu-isi keadaan-kosong">
        <span class="ikon-kosong" aria-hidden="true">${IKON.pohon}</span>
        <h1>Pohon tidak ditemukan</h1>
        <p class="teks-redup">${keterangan} Silakan pilih pohon dari daftar kawasan di bawah ini.</p>
        <a class="tombol tombol-utama" href="taman.html">Lihat Daftar Pohon Kawasan</a>
      </section>
    `;
  }

  function bentukTajukAman(nilai) {
    const bentuk = String(nilai === null || nilai === undefined ? '' : nilai)
      .trim()
      .toLowerCase();
    return ['bulat', 'kerucut', 'melebar', 'payung'].includes(bentuk) ? bentuk : 'bulat';
  }

  function tampilkanPohon(pohon, statusForm) {
    document.title = pohon.id + ' ' + pohon.nama + ' — Sistem Informasi Pohon Perkotaan';

    // Progres datang dari RPC progres_pohon lewat data.js (camelCase).
    const laporanAktif = pohon.progres || null;
    const keadaanForm = statusForm && typeof statusForm === 'object'
      ? statusForm
      : { terbuka: true, alasan: null, menunggu: 0 };
    const status = statusTampil(pohon, laporanAktif);
    const statusKelas = kelasStatus(status);
    const labelStatus = window.SIPohon.LABEL_STATUS[status] || 'Status tidak dikenal';
    const labelRingkas = LABEL_RINGKAS[status] || 'Perhatian';

    isiHalaman.innerHTML = `
      <section class="kartu kartu-pohon" aria-labelledby="judul-pohon">
        <div class="kepala-pohon">
          <div class="identitas-pohon">
            <p class="kode-pohon">${esc(pohon.id)}</p>
            <h1 class="judul-pohon" id="judul-pohon">${esc(pohon.nama)}</h1>
            <p class="nama-latin">${esc(pohon.namaLatin)}</p>
            <span class="badge badge-${statusKelas}" id="badge-status">${esc(labelStatus)}</span>
          </div>
          ${fotoPohonHtml(pohon)}
          <div class="wadah-progres" id="wadah-progres">${progresHtml(laporanAktif)}</div>
        </div>
        <div class="kartu-isi">
          ${statistikHtml(pohon)}
        </div>
      </section>

      <section class="bagian" aria-label="Informasi tambahan pohon">
        ${akordeonJenis(pohon)}
        ${akordeonManfaat(pohon)}
        ${akordeonRiwayat(pohon)}
      </section>

      ${bagianLaporHtml(pohon, laporanAktif, keadaanForm)}

      <button class="penanda-melayang penanda-pohon" type="button" id="penanda-pohon" aria-hidden="true" inert aria-label="Kembali ke atas. ${esc(pohon.id)} ${esc(pohon.nama)}. Status ${esc(labelRingkas)}.">
        <span class="penanda-pohon-kode">${esc(pohon.id)}</span>
        <span class="penanda-pohon-nama">${esc(pohon.nama)}</span>
        <span class="badge badge-${statusKelas} penanda-badge">${esc(labelRingkas)}</span>
      </button>
    `;

    pasangFormLaporan(pohon);
    pasangFotoPohon();
    pasangAnimasiStatistik();
    terapkanMasuk(isiHalaman);

    const pemicuPenanda = isiHalaman.querySelector('.identitas-pohon');
    const penandaPohon = document.getElementById('penanda-pohon');
    if (pemicuPenanda && penandaPohon) {
      penandaPohon.addEventListener('click', () => {
        const kurangiGerak = window.matchMedia
          && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: kurangiGerak ? 'auto' : 'smooth' });
      });
      pasangPenandaGulir(pemicuPenanda, penandaPohon, [penandaPohon]);
    }
  }

  // Foto jenis pohon di sisi kanan kepala kartu. Bila tidak ada foto,
  // dipakai siluet SVG sesuai bentuk tajuk agar kartu tetap seimbang.
  function fotoPohonHtml(pohon) {
    const jenis = pohon.jenis || {};
    const namaJenis = String(jenis.nama || '').trim() || 'Pohon';
    const fotoUrl = String(jenis.fotoUrl || '').trim();
    const kredit = fotoUrl ? String(jenis.fotoKredit || '').trim() : '';
    const bentuk = bentukTajukAman(jenis.bentukTajuk);

    const isiFoto = fotoUrl
      ? `<span class="foto-pohon-placeholder" aria-hidden="true"></span>
        <img class="foto-pohon-gambar" src="${esc(fotoUrl)}" alt="Foto pohon ${esc(namaJenis)}" loading="lazy" width="360" height="480" data-bentuk="${esc(bentuk)}">`
      : siluetPohonHtml(bentuk);

    const kreditHtml = kredit
      ? `<p class="foto-pohon-kredit" title="${esc(kredit)}">${esc(kredit)}</p>`
      : '';

    return `
      <figure class="foto-pohon">
        <div class="foto-pohon-bingkai">${isiFoto}</div>
      </figure>
      ${kreditHtml}
    `;
  }

  function siluetPohonHtml(bentuk) {
    const bentukAman = bentukTajukAman(bentuk);
    const gambar = {
      bulat: '<ellipse cx="180" cy="200" rx="130" ry="180"/><rect x="168" y="340" width="24" height="130" rx="8"/>',
      kerucut: '<path d="M180 18 332 400H28Z"/><rect x="168" y="382" width="24" height="88" rx="8"/>',
      melebar: '<ellipse cx="180" cy="170" rx="168" ry="150"/><rect x="168" y="300" width="24" height="170" rx="8"/>',
      payung: '<path d="M10 190a170 170 0 0 1 340 0Z"/><rect x="168" y="188" width="24" height="282" rx="8"/>'
    }[bentukAman];

    return `<svg class="foto-pohon-gambar foto-pohon-siluet" viewBox="0 0 360 480" width="360" height="480" fill="#A9C7A0" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMax meet">${gambar}</svg>`;
  }

  function pasangFotoPohon() {
    const bingkai = document.querySelector('.foto-pohon-bingkai');
    if (!bingkai) return;

    // Kredit digeser ke bawah garis pemisah, jadi isi kartu diberi ruang ekstra.
    const kartu = bingkai.closest('.kartu-pohon');
    if (kartu && kartu.querySelector('.foto-pohon-kredit')) {
      kartu.classList.add('punya-kredit');
    }

    const gambar = bingkai.querySelector('img.foto-pohon-gambar');
    if (!gambar) return;

    const bentuk = gambar.getAttribute('data-bentuk') || 'bulat';
    const pakaiSiluet = () => {
      bingkai.innerHTML = siluetPohonHtml(bentuk);
    };

    gambar.addEventListener('load', () => {
      if (gambar.naturalWidth > 0) bingkai.classList.add('sudah-termuat');
      else pakaiSiluet();
    }, { once: true });
    gambar.addEventListener('error', pakaiSiluet, { once: true });

    // Bila gambar sudah selesai (dari cache) sebelum pendengar dipasang.
    if (gambar.complete) {
      if (gambar.naturalWidth > 0) bingkai.classList.add('sudah-termuat');
      else pakaiSiluet();
    }
  }

  function putarAnimasiKartu(kartu) {
    if (!kartu) return;
    kartu.classList.remove('play');
    // Memaksa reflow agar animasi CSS dapat dimulai ulang.
    void kartu.offsetWidth;
    kartu.classList.add('play');
  }

  // Animasi hanya dimainkan sekali saat kartu pertama kali terlihat.
  // Klik, Enter, atau Spasi memutar ulang animasi kartu tersebut.
  function pasangAnimasiStatistik() {
    const daftarKartu = Array.prototype.slice.call(
      document.querySelectorAll('#isi-halaman .statistik-grid .statistik-animasi')
    );
    if (!daftarKartu.length) return;

    daftarKartu.forEach((kartu) => {
      kartu.setAttribute('tabindex', '0');
      kartu.addEventListener('click', () => putarAnimasiKartu(kartu));
      kartu.addEventListener('keydown', (peristiwa) => {
        if (peristiwa.key !== 'Enter' && peristiwa.key !== ' ' && peristiwa.key !== 'Spacebar') return;
        peristiwa.preventDefault();
        putarAnimasiKartu(kartu);
      });
    });

    if (!('IntersectionObserver' in window)) {
      daftarKartu.forEach(putarAnimasiKartu);
      return;
    }

    const pengamat = new IntersectionObserver((entri, pengamatAktif) => {
      entri.forEach((bagian) => {
        if (!bagian.isIntersecting) return;
        bagian.target.classList.add('play');
        pengamatAktif.unobserve(bagian.target);
      });
    }, { threshold: 0.25 });

    daftarKartu.forEach((kartu) => pengamat.observe(kartu));
  }

  function ilustrasiKesehatan(warna) {
    return `<svg class="ikon-stat-svg" viewBox="0 0 48 48" role="img" aria-label="Hati sehat" focusable="false">
      <g class="hati"><path d="M24 42S6 31 6 19a9 9 0 0 1 18-4 9 9 0 0 1 18 4c0 12-18 23-18 23Z" fill="${warna}"/>
      <path d="M12 24h6l3-6 5 11 3-5h7" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>
    </svg>`;
  }

  function warnaKesehatan(nilai) {
    if (nilai >= 75) return { hati: '#7BB661', kelas: 'kesehatan-baik', bar: 'bar-kesehatan-baik' };
    if (nilai >= 50) return { hati: '#E8A63A', kelas: 'kesehatan-sedang', bar: 'bar-kesehatan-sedang' };
    return { hati: '#D9534F', kelas: 'kesehatan-rendah', bar: 'bar-kesehatan-rendah' };
  }

  // Selisih hari kalender WIB (UTC+7, tanpa waktu musim panas).
  function selisihHariKalenderWIB(nilai) {
    const cocok = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(nilai || '').trim());
    if (!cocok) return null;
    const target = Date.UTC(Number(cocok[1]), Number(cocok[2]) - 1, Number(cocok[3]));
    const sekarangWIB = new Date(Date.now() + 7 * 60 * 60 * 1000);
    const hariIni = Date.UTC(
      sekarangWIB.getUTCFullYear(),
      sekarangWIB.getUTCMonth(),
      sekarangWIB.getUTCDate()
    );
    return Math.round((target - hariIni) / 86400000);
  }

  function teksSelisihHari(selisih) {
    if (selisih > 0) return 'dalam ' + selisih + ' hari';
    if (selisih === 0) return 'hari ini';
    if (selisih < 0) return 'terlambat ' + Math.abs(selisih) + ' hari';
    return '';
  }

  function kartuStatistik(ikon, label, nilai, sub, subKelas) {
    return `
      <div class="statistik statistik-animasi" tabindex="0">
        <span class="ikon-stat ikon-stat-${ikon}">${ILUSTRASI_STAT[ikon]}</span>
        <p class="label-stat">${esc(label)}</p>
        <p class="nilai-stat">${esc(nilai)}</p>
        ${sub ? `<p class="sub-stat${subKelas ? ' ' + subKelas : ''}">${esc(sub)}</p>` : ''}
      </div>
    `;
  }

  function statistikHtml(pohon) {
    const kesehatan = Math.max(0, Math.min(100, Number(pohon.kesehatan) || 0));
    const resapan = pohon.resapanAir || {};
    const liter = Number(resapan.liter);
    const subResapan = Number.isFinite(liter) ? '±' + liter + ' L/hari' : 'Data belum tersedia';
    const jadwalMentah = String(pohon.jadwalPangkas || '').trim();
    const selisihJadwal = selisihHariKalenderWIB(jadwalMentah);
    const jadwal = selisihJadwal === null
      ? 'Belum dijadwalkan'
      : window.SIPohon.formatTanggalIndonesia(jadwalMentah);
    const subJadwal = selisihJadwal === null ? '' : teksSelisihHari(selisihJadwal);
    const subKelasJadwal = selisihJadwal !== null && selisihJadwal < 0 ? 'sub-stat-terlambat' : '';
    const warnaHati = warnaKesehatan(kesehatan);

    return `
      <div class="statistik-grid">
        ${kartuStatistik('usia', 'Estimasi Usia', (Number(pohon.usia) || 0) + ' tahun')}
        ${kartuStatistik('air', 'Daya Resapan Air', resapan.tingkat || '-', subResapan)}
        ${kartuStatistik('pangkas', 'Jadwal Pemangkasan', jadwal, subJadwal, subKelasJadwal)}
        <div class="statistik statistik-animasi statistik-kesehatan" tabindex="0">
          <span class="ikon-stat ikon-stat-kesehatan ${warnaHati.kelas}">${ilustrasiKesehatan(warnaHati.hati)}</span>
          <p class="label-stat">Tingkat Kesehatan</p>
          <p class="nilai-stat">${kesehatan}%</p>
          <div class="bar-kesehatan" role="progressbar" aria-label="Tingkat kesehatan" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${kesehatan}">
            <div class="bar-kesehatan-isi ${warnaHati.bar}" style="width: ${kesehatan}%"></div>
          </div>
        </div>
      </div>
    `;
  }

  function akordeonJenis(pohon) {
    const jenis = pohon.jenis || {};
    const bagian = [
      ['Ciri', jenis.ciri],
      ['Kegunaan', jenis.kegunaan],
      ['Perawatan', jenis.perawatan],
      ['Asal', jenis.asal]
    ].filter((entri) => teksAda(entri[1]))
      .map((entri) => `
        <div class="info-jenis-item">
          <p class="info-jenis-label">${esc(entri[0])}</p>
          <p class="info-jenis-teks">${esc(entri[1])}</p>
        </div>
      `)
      .join('');

    if (!bagian) return '';
    const ringkas = jenis.nama
      ? `<p class="info-jenis-ringkas">${esc(jenis.nama)}${jenis.namaLatin ? ' <em>(' + esc(jenis.namaLatin) + ')</em>' : ''}</p>`
      : '';

    return `
      <details class="akordeon">
        <summary>Info Jenis Pohon${PANAH_AKORDEON}</summary>
        <div class="akordeon-isi">${ringkas}${bagian}</div>
      </details>
    `;
  }

  function teksAda(nilai) {
    return String(nilai === null || nilai === undefined ? '' : nilai).trim() !== '';
  }

  function akordeonManfaat(pohon) {
    const jenis = pohon.jenis || {};
    const nilai = jenis.manfaatLingkungan;
    const manfaat = String(nilai === null || nilai === undefined ? '' : nilai).trim();
    if (!manfaat) return '';

    return `
      <details class="akordeon">
        <summary>Manfaat bagi mikro-iklim jalan${PANAH_AKORDEON}</summary>
        <div class="akordeon-isi">
          <p class="info-jenis-teks">${esc(manfaat)}</p>
        </div>
      </details>
    `;
  }

  function akordeonRiwayat(pohon) {
    const daftar = Array.isArray(pohon.riwayat)
      ? pohon.riwayat.slice().sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal))
      : [];
    const isi = daftar.length
      ? `<ul class="riwayat-daftar">
          ${daftar.map((item) => `
            <li class="riwayat-item">
              <p class="riwayat-tanggal">${esc(window.SIPohon.formatTanggalIndonesia(item.tanggal))}</p>
              <p class="riwayat-judul">${esc(item.judul)}</p>
              <p class="riwayat-teks">${esc(item.keterangan)}</p>
            </li>
          `).join('')}
        </ul>`
      : '<p class="teks-redup">Belum ada riwayat pemeliharaan.</p>';

    return `
      <details class="akordeon">
        <summary>Riwayat Pemeliharaan${PANAH_AKORDEON}</summary>
        <div class="akordeon-isi">${isi}</div>
      </details>
    `;
  }

  // Penanda progres dipakai bersama halaman Cek Laporan (js/progres.js).
  function progresHtml(laporan) {
    return window.SIPohonUI && window.SIPohonUI.progresHtml
      ? window.SIPohonUI.progresHtml(laporan)
      : '';
  }

  function bagianLaporHtml(pohon, laporanAktif, statusForm) {
    const ditutup = Boolean(statusForm && statusForm.terbuka === false);
    const alasan = ditutup ? statusForm.alasan : null;

    // status_form_lapor dari database yang menentukan; pengecekan lokal hanya
    // cadangan bila RPC belum tersedia.
    if (alasan === 'sedang_ditangani' || (!ditutup && sedangDikerjakan(pohon, laporanAktif))) {
      const laporan = laporanAktif;
      const rincian = [];
      if (laporan && laporan.subTahap) {
        rincian.push('Sub-tahap: <strong>' + esc(laporan.subTahap) + '</strong>');
      }
      if (laporan && laporan.tim) {
        rincian.push('Tim: <strong>' + esc(laporan.tim) + '</strong>');
      }

      return `
        <section class="bagian kartu kartu-isi" aria-labelledby="judul-lapor">
          <h2 id="judul-lapor">Laporkan Masalah Pohon Ini</h2>
          <div class="pesan pesan-info" role="status">
            Laporan Anda sedang ditangani. Halaman ini akan kembali normal setelah perawatan selesai.
          </div>
          ${rincian.length ? `<p class="detail-dikerjakan">${rincian.join(' · ')}</p>` : ''}
        </section>
      `;
    }

    if (alasan === 'penuh') {
      return `
        <section class="bagian kartu kartu-isi" aria-labelledby="judul-lapor">
          <h2 id="judul-lapor">Laporkan Masalah Pohon Ini</h2>
          <div class="pesan pesan-info" role="status">
            Sudah ada beberapa laporan menunggu untuk pohon ini. Petugas akan segera memeriksanya.
          </div>
        </section>
      `;
    }

    return `
      <section class="bagian kartu kartu-isi" aria-labelledby="judul-lapor">
        <h2 id="judul-lapor">Laporkan Masalah Pohon Ini</h2>
        <p class="teks-redup">Laporan Anda bersifat anonim dan tanpa perlu login untuk kenyamanan warga.</p>

        <form id="form-laporan" class="form-laporan" novalidate>
          <div class="form-grup">
            <label class="label-form" for="deskripsi">Ceritakan masalah pada pohon ini <span class="tanda-wajib">* wajib</span></label>
            <textarea class="area-teks" id="deskripsi" name="deskripsi" rows="6" maxlength="500" placeholder="Akar pohon mengangkat trotoar di depan toko..." aria-required="true" aria-describedby="bantuan-deskripsi penghitung-deskripsi error-deskripsi"></textarea>
            <p class="bantuan" id="bantuan-deskripsi">Tuliskan minimal 10 karakter dan maksimal 500 karakter.</p>
            <p class="penghitung" id="penghitung-deskripsi" aria-live="polite">0/500</p>
            <p class="pesan-error" id="error-deskripsi" role="alert" hidden></p>
          </div>

          <div class="form-grup">
            <p class="label-form" id="label-foto">Foto kondisi pohon <span class="tanda-wajib">* wajib</span></p>
            <div class="kotak-unggah" id="kotak-unggah">
              <span class="ikon-unggah" aria-hidden="true">${IKON.kamera}</span>
              <p class="unggah-judul">Tambahkan foto kondisi pohon</p>
              <p class="bantuan" id="bantuan-foto">Ambil foto langsung dari kamera. Hanya gambar, maksimal 5 MB.</p>
              <button class="tombol tombol-sekunder" type="button" id="tombol-ambil-foto" aria-haspopup="dialog" aria-describedby="bantuan-foto privasi-foto error-foto">Ambil Foto</button>
              <p class="bantuan privasi-foto" id="privasi-foto">Hindari memotret wajah orang dan pelat nomor kendaraan.</p>
            </div>
            <p class="bantuan" id="keterangan-foto">Foto digunakan petugas untuk memeriksa kondisi pohon.</p>
            <p class="pesan-error" id="error-foto" role="alert" hidden></p>
            <div class="pratinjau-foto" id="pratinjau" hidden>
              <img id="gambar-pratinjau" alt="Pratinjau foto laporan" width="640" height="420">
              <div class="aksi-foto">
                <button class="tombol tombol-bahaya" type="button" id="tombol-hapus-foto">Hapus Foto</button>
                <button class="tombol tombol-sekunder" type="button" id="tombol-ganti-foto" aria-haspopup="dialog">Ganti foto</button>
              </div>
            </div>
          </div>

          <p class="pesan-error" id="error-umum" role="alert" hidden></p>
          <button class="tombol tombol-utama tombol-blok" type="submit" id="tombol-kirim">Kirim Laporan</button>
          <p class="bantuan teks-tengah">Laporan akan diverifikasi petugas DLH. Identitas Anda tidak disimpan.</p>
        </form>
      </section>
    `;
  }

  function pasangFormLaporan(pohon) {
    const form = document.getElementById('form-laporan');
    if (!form) return;

    const areaDeskripsi = document.getElementById('deskripsi');
    const penghitung = document.getElementById('penghitung-deskripsi');
    const errorDeskripsi = document.getElementById('error-deskripsi');
    const errorFoto = document.getElementById('error-foto');
    const errorUmum = document.getElementById('error-umum');
    const tombolAmbilFoto = document.getElementById('tombol-ambil-foto');
    const tombolGantiFoto = document.getElementById('tombol-ganti-foto');
    const tombolHapusFoto = document.getElementById('tombol-hapus-foto');
    const tombolKirim = document.getElementById('tombol-kirim');
    const kotakUnggah = document.getElementById('kotak-unggah');
    const pratinjau = document.getElementById('pratinjau');
    const gambarPratinjau = document.getElementById('gambar-pratinjau');

    let fotoData = null;
    let sedangMengirim = false;

    function tampilkanPesan(elemen, pesan) {
      if (!elemen) return;
      elemen.textContent = pesan;
      elemen.hidden = false;
    }

    function sembunyikanPesan() {
      Array.prototype.forEach.call(arguments, (elemen) => {
        if (!elemen) return;
        elemen.hidden = true;
        elemen.textContent = '';
      });
    }

    function tandaiSalah(elemen, salah) {
      if (!elemen) return;
      if (salah) elemen.setAttribute('aria-invalid', 'true');
      else elemen.removeAttribute('aria-invalid');
    }

    function perbaruiPenghitung() {
      const jumlah = areaDeskripsi.value.length;
      penghitung.textContent = jumlah + '/500';
      penghitung.classList.toggle('penghitung-di-luar', jumlah > 0 && jumlah < 10);
    }

    function bersihkanFoto() {
      fotoData = null;
      gambarPratinjau.removeAttribute('src');
      pratinjau.hidden = true;
      kotakUnggah.hidden = false;
      sembunyikanPesan(errorFoto);
    }

    function bukaPanelKamera(pemicu) {
      if (!panelKamera || typeof panelKamera.buka !== 'function') {
        tampilkanPesan(errorFoto, 'Kamera tidak tersedia di browser ini.');
        return;
      }
      sembunyikanPesan(errorFoto);
      panelKamera.buka(pemicu, (dataFoto) => {
        fotoData = dataFoto;
        gambarPratinjau.src = dataFoto;
        pratinjau.hidden = false;
        kotakUnggah.hidden = true;
        sembunyikanPesan(errorFoto);
        return tombolGantiFoto;
      });
    }

    areaDeskripsi.addEventListener('input', () => {
      perbaruiPenghitung();
      sembunyikanPesan(errorDeskripsi);
      tandaiSalah(areaDeskripsi, false);
    });
    perbaruiPenghitung();

    tombolAmbilFoto.addEventListener('click', () => bukaPanelKamera(tombolAmbilFoto));
    tombolGantiFoto.addEventListener('click', () => bukaPanelKamera(tombolGantiFoto));
    tombolHapusFoto.addEventListener('click', () => {
      bersihkanFoto();
      tombolAmbilFoto.focus();
    });

    form.addEventListener('submit', async (peristiwa) => {
      peristiwa.preventDefault();
      if (sedangMengirim) return;

      sembunyikanPesan(errorDeskripsi, errorFoto, errorUmum);
      tandaiSalah(areaDeskripsi, false);

      const deskripsi = areaDeskripsi.value.trim();
      let fokusKe = null;

      if (deskripsi.length < 10) {
        tampilkanPesan(errorDeskripsi, 'Deskripsi wajib diisi minimal 10 karakter.');
        tandaiSalah(areaDeskripsi, true);
        fokusKe = areaDeskripsi;
      } else if (deskripsi.length > 500) {
        tampilkanPesan(errorDeskripsi, 'Deskripsi maksimal 500 karakter.');
        tandaiSalah(areaDeskripsi, true);
        fokusKe = areaDeskripsi;
      }

      if (!fotoData) {
        tampilkanPesan(errorFoto, 'Foto kondisi pohon wajib diambil dari kamera.');
        if (!fokusKe) fokusKe = tombolAmbilFoto;
      }

      if (fokusKe) {
        fokusKe.focus();
        return;
      }

      sedangMengirim = true;
      tombolKirim.disabled = true;
      tombolKirim.textContent = 'Mengirim...';

      try {
        const hasil = await window.SIPohon.kirimLaporanServer({
          idPohon: pohon.id,
          deskripsi,
          fotoDataUrl: fotoData
        });
        tampilkanLayarSukses(form, hasil);
      } catch (kesalahan) {
        tampilkanPesan(
          errorUmum,
          (kesalahan && (kesalahan.pesan || kesalahan.message)) || 'Laporan gagal dikirim. Coba lagi.'
        );
      } finally {
        sedangMengirim = false;
        tombolKirim.disabled = false;
        tombolKirim.textContent = 'Kirim Laporan';
      }
    });
  }

  function tampilkanLayarSukses(form, hasil) {
    const bagian = form.closest('section') || form.parentElement;
    if (!bagian) return;
    const kodeLengkap = String(hasil.kodeLengkap || '').toUpperCase();

    // URL LENGKAP memakai # sehingga kode tidak ikut terkirim ke server.
    const tautanCek = new URL('cek.html#kode=' + kodeLengkap, location.href).href;
    const bisaBagikan = typeof navigator.share === 'function';

    // Kode lengkap hanya berada di layar ini; tidak disimpan atau dikirim ke server.
    bagian.innerHTML = `
      <h2 id="judul-lapor">Laporan Berhasil Dikirim</h2>
      <div class="lapor-sukses" id="layar-sukses" role="status" tabindex="-1">
        <p class="pesan pesan-sukses">Laporan Anda berhasil dikirim dan akan diverifikasi petugas DLH.</p>
        <div class="lapor-kode">
          <p class="lapor-kode-label">Kode Laporan</p>
          <p class="lapor-kode-nilai lapor-kode-lengkap" id="kode-laporan">${esc(kodeLengkap)}</p>
          <div class="lapor-kode-aksi">
            <button class="tombol tombol-sekunder tombol-kecil" type="button" id="tombol-salin-kode">Salin kode</button>
            <button class="tombol tombol-sekunder tombol-kecil" type="button" id="tombol-salin-tautan">Salin tautan</button>
            ${bisaBagikan ? '<button class="tombol tombol-sekunder tombol-kecil" type="button" id="tombol-bagikan">Bagikan</button>' : ''}
          </div>
        </div>
        <p class="peringatan-sandi">Simpan kode ini. Siapa pun yang memegang kode bisa melihat status laporan, dan kode tidak bisa dipulihkan.</p>
      </div>
    `;

    const layar = document.getElementById('layar-sukses');
    if (layar) layar.focus();

    pasangTombolSalin('tombol-salin-kode', kodeLengkap);
    pasangTombolSalin('tombol-salin-tautan', tautanCek);

    const tombolBagikan = document.getElementById('tombol-bagikan');
    if (tombolBagikan && bisaBagikan) {
      tombolBagikan.addEventListener('click', async () => {
        try {
          await navigator.share({
            title: 'Cek Laporan Pohon',
            text: 'Gunakan kode laporan ini untuk mengecek progres laporan Anda: ' + kodeLengkap,
            url: tautanCek
          });
        } catch (kesalahan) {
          // Pembatalan bagikan bukan kesalahan bagi pengguna.
        }
      });
    }
  }

  function pasangTombolSalin(idTombol, teks) {
    const tombol = document.getElementById(idTombol);
    if (!tombol) return;
    const labelAwal = tombol.textContent;
    let pengaturWaktu = null;

    tombol.addEventListener('click', async () => {
      let berhasil = false;
      try {
        berhasil = await salinTeks(teks);
      } catch (kesalahan) {
        berhasil = false;
      }
      tombol.textContent = berhasil ? 'Tersalin' : 'Gagal menyalin';
      if (pengaturWaktu) window.clearTimeout(pengaturWaktu);
      pengaturWaktu = window.setTimeout(() => {
        tombol.textContent = labelAwal;
      }, 1800);
    });
  }

  async function salinTeks(teks) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(teks);
      return true;
    }
    const area = document.createElement('textarea');
    area.value = teks;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let berhasil = false;
    try {
      berhasil = document.execCommand('copy');
    } catch (kesalahan) {
      berhasil = false;
    }
    document.body.removeChild(area);
    return berhasil;
  }

  // Menerima File/Blob (cadangan HP) maupun canvas hasil jepretan kamera.
  function kompresFoto(sumber) {
    return new Promise((resolve, reject) => {
      function proses(gambar, lebarAsli, tinggiAsli) {
        try {
          if (!lebarAsli || !tinggiAsli || !Number.isFinite(lebarAsli) || !Number.isFinite(tinggiAsli)) {
            reject(new Error('Ukuran gambar tidak valid. Coba gambar lain.'));
            return;
          }
          const sisiTerpanjang = Math.max(lebarAsli, tinggiAsli);
          const skala = Math.min(1, SISI_MAKS_FOTO / sisiTerpanjang);
          const lebar = Math.max(1, Math.round(lebarAsli * skala));
          const tinggi = Math.max(1, Math.round(tinggiAsli * skala));
          const kanvas = document.createElement('canvas');
          kanvas.width = lebar;
          kanvas.height = tinggi;
          const konteks = kanvas.getContext('2d');
          if (!konteks) {
            reject(new Error('Browser tidak dapat memproses foto.'));
            return;
          }
          konteks.fillStyle = '#FFFFFF';
          konteks.fillRect(0, 0, lebar, tinggi);
          konteks.drawImage(gambar, 0, 0, lebar, tinggi);
          resolve(kanvas.toDataURL('image/jpeg', 0.7));
        } catch (kesalahan) {
          reject(new Error('Foto tidak dapat diproses. Coba gambar lain.'));
        }
      }

      if (typeof HTMLCanvasElement !== 'undefined' && sumber instanceof HTMLCanvasElement) {
        proses(sumber, sumber.width, sumber.height);
        return;
      }

      const pembaca = new FileReader();
      pembaca.onerror = () => reject(new Error('Foto tidak dapat dibaca. Coba gambar lain.'));
      pembaca.onload = () => {
        const gambar = new Image();
        gambar.onerror = () => reject(new Error('Foto tidak dapat dibaca. Coba gambar lain.'));
        gambar.onload = () => proses(gambar, gambar.naturalWidth, gambar.naturalHeight);
        gambar.src = String(pembaca.result);
      };
      pembaca.readAsDataURL(sumber);
    });
  }

  function pasangDialogKamera() {
    const dialog = document.getElementById('dialog-kamera');
    if (!dialog || typeof dialog.showModal !== 'function') return;

    const video = document.getElementById('kamera-video');
    const tampil = document.getElementById('kamera-tampil');
    const hasil = document.getElementById('kamera-hasil');
    const gambarHasil = document.getElementById('kamera-gambar');
    const errorKamera = document.getElementById('error-kamera');
    const cadangan = document.getElementById('kamera-cadangan');
    const inputCadangan = document.getElementById('input-kamera-cadangan');
    const tombolJepret = document.getElementById('tombol-jepret');
    const tombolFotoUlang = document.getElementById('tombol-foto-ulang');
    const tombolPakaiFoto = document.getElementById('tombol-pakai-foto');
    const tombolCobaLagi = document.getElementById('tombol-coba-lagi-kamera');
    const tombolBatal = document.getElementById('tombol-batal-kamera');
    const tombolTutup = document.getElementById('tombol-tutup-kamera');
    const judulKamera = document.getElementById('judul-dialog-kamera');
    const deskripsiKamera = document.getElementById('deskripsi-dialog-kamera');

    if (!video || !tampil || !hasil || !gambarHasil || !errorKamera || !cadangan ||
        !inputCadangan || !tombolJepret || !tombolFotoUlang || !tombolPakaiFoto ||
        !tombolCobaLagi || !tombolBatal || !tombolTutup) return;

    // Teks panel disesuaikan di sini agar halaman lain tidak perlu diubah.
    if (judulKamera) judulKamera.textContent = 'Ambil Foto Pohon';
    if (deskripsiKamera) {
      deskripsiKamera.textContent = 'Arahkan kamera ke kondisi pohon, lalu tekan tombol rana.';
    }
    tombolJepret.textContent = '';
    tombolJepret.setAttribute('aria-label', 'Ambil foto');
    tombolFotoUlang.textContent = 'Ulangi';
    tombolPakaiFoto.textContent = 'Gunakan Foto';

    let aliran = null;
    let dataHasil = null;
    let pemicu = null;
    let saatPakai = null;
    let sedangMemproses = false;
    let permintaanKamera = 0;
    let pengaturKedip = null;

    function kedipkanRana() {
      if (pengaturKedip) window.clearTimeout(pengaturKedip);
      tampil.classList.remove('kedip');
      // Memaksa reflow agar animasi dapat diputar ulang pada jepretan berikutnya.
      void tampil.offsetWidth;
      tampil.classList.add('kedip');
      pengaturKedip = window.setTimeout(() => {
        tampil.classList.remove('kedip');
        pengaturKedip = null;
      }, 170);
    }

    function hentikanKamera() {
      if (aliran) {
        aliran.getTracks().forEach((track) => track.stop());
        aliran = null;
      }
      video.pause();
      video.srcObject = null;
    }

    function batalkanKamera() {
      permintaanKamera += 1;
      hentikanKamera();
    }

    function sembunyikanError() {
      errorKamera.textContent = '';
      errorKamera.hidden = true;
      cadangan.hidden = true;
      tombolCobaLagi.hidden = true;
    }

    function pesanErrorKamera(kesalahan) {
      const nama = kesalahan && kesalahan.name ? String(kesalahan.name) : '';
      if (nama === 'NotAllowedError' || nama === 'PermissionDeniedError' || nama === 'SecurityError') {
        return 'Izin kamera ditolak. Aktifkan izin kamera untuk situs ini di pengaturan browser, lalu coba lagi.';
      }
      if (nama === 'NotFoundError' || nama === 'DevicesNotFoundError' || nama === 'OverconstrainedError') {
        return 'Kamera tidak ditemukan di perangkat ini.';
      }
      if (nama === 'NotSupportedError' || !window.isSecureContext) {
        return 'Kamera tidak didukung di browser ini. Buka halaman melalui HTTPS.';
      }
      return 'Kamera tidak dapat dibuka. Coba lagi.';
    }

    function tampilkanError(pesan) {
      batalkanKamera();
      errorKamera.textContent = pesan;
      errorKamera.hidden = false;
      cadangan.hidden = false;
      tampil.hidden = true;
      hasil.hidden = true;
      tombolJepret.hidden = true;
      tombolFotoUlang.hidden = true;
      tombolPakaiFoto.hidden = true;
      tombolCobaLagi.hidden = false;
    }

    function kembalikanFokus(target) {
      const tujuan = target || pemicu;
      pemicu = null;
      saatPakai = null;
      dataHasil = null;
      if (tujuan && document.contains(tujuan) && !tujuan.hidden) tujuan.focus();
    }

    function tutup() {
      batalkanKamera();
      if (dialog.open) dialog.close();
      else kembalikanFokus();
    }

    async function mulaiKamera() {
      const token = ++permintaanKamera;
      hentikanKamera();
      dataHasil = null;
      gambarHasil.removeAttribute('src');
      hasil.hidden = true;
      cadangan.hidden = true;
      tampil.hidden = false;
      tombolJepret.hidden = false;
      tombolFotoUlang.hidden = true;
      tombolPakaiFoto.hidden = true;
      sembunyikanError();
      inputCadangan.value = '';

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        tampilkanError('Kamera tidak didukung di browser ini. Buka halaman melalui HTTPS.');
        return;
      }

      try {
        const aliranBaru = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false
        });
        if (token !== permintaanKamera || !dialog.open) {
          aliranBaru.getTracks().forEach((track) => track.stop());
          return;
        }
        aliran = aliranBaru;
        video.srcObject = aliran;
        try {
          await video.play();
        } catch (kesalahan) {
          // Browser yang mematuhi atribut muted/autoplay tetap bisa memutar pratinjau.
        }
      } catch (kesalahan) {
        if (token !== permintaanKamera || !dialog.open) return;
        tampilkanError(pesanErrorKamera(kesalahan));
      }
    }

    function tampilkanHasil() {
      gambarHasil.src = dataHasil;
      hasil.hidden = false;
      tampil.hidden = true;
      sembunyikanError();
      tombolJepret.hidden = true;
      tombolFotoUlang.hidden = false;
      tombolPakaiFoto.hidden = false;
      tombolPakaiFoto.focus();
    }

    async function jepret() {
      if (sedangMemproses) return;
      if (!aliran || !video.videoWidth || !video.videoHeight) {
        tampilkanError('Pratinjau kamera belum siap. Coba lagi.');
        return;
      }

      kedipkanRana();
      sedangMemproses = true;
      tombolJepret.disabled = true;
      try {
        const kanvas = document.createElement('canvas');
        kanvas.width = video.videoWidth;
        kanvas.height = video.videoHeight;
        const konteks = kanvas.getContext('2d');
        if (!konteks) throw new Error('Browser tidak dapat memproses foto.');
        konteks.drawImage(video, 0, 0, kanvas.width, kanvas.height);
        dataHasil = await kompresFoto(kanvas);
        tampilkanHasil();
      } catch (kesalahan) {
        tampilkanError(kesalahan && kesalahan.message
          ? kesalahan.message
          : 'Foto tidak dapat diproses. Coba lagi.');
      } finally {
        sedangMemproses = false;
        tombolJepret.disabled = false;
      }
    }

    function pakaiFoto() {
      if (!dataHasil) return;
      const data = dataHasil;
      const callback = saatPakai;
      const pemicuAwal = pemicu;
      pemicu = null;
      saatPakai = null;
      dataHasil = null;
      batalkanKamera();
      if (dialog.open) dialog.close();

      let target = null;
      if (typeof callback === 'function') target = callback(data);
      if (!target || !document.contains(target) || target.hidden) target = pemicuAwal;
      if (target && document.contains(target) && !target.hidden) target.focus();
    }

    tombolJepret.addEventListener('click', jepret);
    tombolFotoUlang.addEventListener('click', () => {
      mulaiKamera();
      tombolJepret.focus();
    });
    tombolPakaiFoto.addEventListener('click', pakaiFoto);
    tombolCobaLagi.addEventListener('click', mulaiKamera);
    tombolBatal.addEventListener('click', tutup);
    tombolTutup.addEventListener('click', tutup);
    dialog.addEventListener('cancel', batalkanKamera);

    dialog.addEventListener('close', () => {
      batalkanKamera();
      dataHasil = null;
      gambarHasil.removeAttribute('src');
      inputCadangan.value = '';
      kembalikanFokus();
    });

    inputCadangan.addEventListener('change', async () => {
      const berkas = inputCadangan.files && inputCadangan.files[0];
      if (!berkas) return;
      if (!berkas.type || !berkas.type.startsWith('image/')) {
        tampilkanError('Berkas harus berupa gambar (JPG, PNG, atau WebP).');
        return;
      }
      if (berkas.size > BATAS_FOTO) {
        tampilkanError('Ukuran foto maksimal 5 MB.');
        return;
      }

      sedangMemproses = true;
      try {
        dataHasil = await kompresFoto(berkas);
        tampilkanHasil();
      } catch (kesalahan) {
        tampilkanError(kesalahan && kesalahan.message
          ? kesalahan.message
          : 'Foto tidak dapat diproses. Coba lagi.');
      } finally {
        sedangMemproses = false;
        inputCadangan.value = '';
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && dialog.open) tutup();
    });
    window.addEventListener('pagehide', () => {
      batalkanKamera();
      if (dialog.open) dialog.close();
    });

    panelKamera = {
      buka(pemicuBaru, callback) {
        pemicu = pemicuBaru || null;
        saatPakai = typeof callback === 'function' ? callback : null;
        dataHasil = null;
        gambarHasil.removeAttribute('src');
        hasil.hidden = true;
        tampil.hidden = false;
        tombolJepret.hidden = false;
        tombolFotoUlang.hidden = true;
        tombolPakaiFoto.hidden = true;
        sembunyikanError();
        inputCadangan.value = '';
        if (!dialog.open) dialog.showModal();
        mulaiKamera();
        tombolTutup.focus();
      }
    };
  }

  function pasangDialogScan() {
    const dialog = document.getElementById('dialog-scan');
    const tombolScan = document.getElementById('tombol-scan');
    const formScan = document.getElementById('form-scan');
    const inputScan = document.getElementById('input-scan');
    const errorScan = document.getElementById('error-scan');
    const tombolBatal = document.getElementById('tombol-batal-scan');
    if (!dialog || !tombolScan || !formScan || !inputScan || !errorScan || !tombolBatal) return;

    function tampilkanErrorScan(pesan) {
      errorScan.textContent = pesan;
      errorScan.hidden = false;
    }

    function bukaKode(nilai) {
      const kode = normalisasiKode(nilai);
      if (!kode) {
        tampilkanErrorScan('Masukkan kode pohon terlebih dahulu.');
        inputScan.focus();
        return false;
      }
      const pohon = window.SIPohon.getPohon(kode);
      if (!pohon) {
        tampilkanErrorScan('Kode ' + kode + ' tidak ditemukan. Periksa kembali kode pada papan kawasan.');
        inputScan.focus();
        return false;
      }
      window.location.href = 'index.html?id=' + encodeURIComponent(pohon.id);
      return true;
    }

    tombolScan.addEventListener('click', () => {
      errorScan.hidden = true;
      errorScan.textContent = '';
      inputScan.value = '';

      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
        window.setTimeout(() => inputScan.focus(), 30);
        return;
      }

      const kode = window.prompt('Masukkan kode pohon (contoh: PH-YOG-042):');
      if (kode === null) return;
      const pohon = window.SIPohon.getPohon(normalisasiKode(kode));
      if (!pohon) {
        window.alert('Kode pohon tidak ditemukan.');
        return;
      }
      window.location.href = 'index.html?id=' + encodeURIComponent(pohon.id);
    });

    formScan.addEventListener('submit', (peristiwa) => {
      peristiwa.preventDefault();
      bukaKode(inputScan.value);
    });

    inputScan.addEventListener('input', () => {
      errorScan.hidden = true;
      errorScan.textContent = '';
    });

    tombolBatal.addEventListener('click', () => {
      if (typeof dialog.close === 'function') dialog.close();
    });

    dialog.addEventListener('click', (peristiwa) => {
      if (peristiwa.target === dialog) dialog.close();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mulai);
  } else {
    mulai();
  }
})();