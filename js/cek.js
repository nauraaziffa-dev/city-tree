/**
 * cek.js — logika halaman Cek Laporan (cek.html).
 */
(function () {
  'use strict';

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

  function formatWaktu(nilai) {
    if (!nilai) return '-';
    const api = window.SIPohon;
    const tanggal = api.formatTanggalLengkapWIB(nilai);
    if (tanggal === '-') return '-';
    return tanggal + ' · ' + api.formatJamWIB(nilai);
  }

  function riwayatHtml(daftar) {
    const butir = Array.isArray(daftar) ? daftar.slice() : [];
    butir.sort((a, b) => new Date(a.waktu) - new Date(b.waktu));
    if (!butir.length) return '<p class="teks-redup">Belum ada riwayat tahap.</p>';

    return `
      <ul class="riwayat-daftar">
        ${butir.map((item) => `
          <li class="riwayat-item">
            <p class="riwayat-tanggal">${esc(formatWaktu(item.waktu))}</p>
            <p class="riwayat-judul">${esc(window.SIPohon.labelTahap(item.tahap))}</p>
            <p class="riwayat-teks">${esc(item.keterangan)}</p>
          </li>
        `).join('')}
      </ul>
    `;
  }

  function mulai() {
    const form = document.getElementById('form-cek');
    const wadahHasil = document.getElementById('hasil-cek');
    if (!form || !wadahHasil) return;

    const inputKode = document.getElementById('kode-laporan');
    const inputSandi = document.getElementById('sandi-laporan');
    const tombolLihat = document.getElementById('tombol-lihat-sandi');
    const tombolCek = document.getElementById('tombol-cek');
    const errorKode = document.getElementById('error-kode');
    const errorSandi = document.getElementById('error-sandi');
    const errorUmum = document.getElementById('error-umum');

    if (!window.SIPohon || typeof window.SIPohon.cekLaporanServer !== 'function') {
      form.hidden = true;
      wadahHasil.innerHTML = `
        <section class="bagian kartu kartu-isi keadaan-kosong">
          <h2>Pengecekan belum tersedia</h2>
          <p class="teks-redup">Data laporan belum bisa dimuat. Muat ulang halaman ini beberapa saat lagi.</p>
        </section>
      `;
      return;
    }

    let sedangMengecek = false;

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

    const ikonMata = tombolLihat.querySelector('.ikon-mata-terbuka');
    const ikonMataCoret = tombolLihat.querySelector('.ikon-mata-coret');

    function aturTampilanSandi(tampil) {
      inputSandi.type = tampil ? 'text' : 'password';
      if (ikonMata) ikonMata.toggleAttribute('hidden', tampil);
      if (ikonMataCoret) ikonMataCoret.toggleAttribute('hidden', !tampil);
      tombolLihat.setAttribute('aria-pressed', String(tampil));
      tombolLihat.setAttribute('aria-label', tampil ? 'Sembunyikan sandi' : 'Tampilkan sandi');
    }

    function tampilkanHasil(hasil) {
      const rincian = [
        ['ID Laporan', '<strong>' + esc(hasil.kode) + '</strong>'],
        ['Kode pohon', hasil.pohonId
          ? '<a href="index.html?id=' + encodeURIComponent(hasil.pohonId) + '">' + esc(hasil.pohonId) + '</a>'
          : '-'],
        ['Tanggal laporan', esc(formatWaktu(hasil.dibuatPada))]
      ].map((entri) => '<p><span>' + entri[0] + '</span> ' + entri[1] + '</p>').join('');

      const tidakValid = hasil.status === 'tidak_valid'
        ? '<div class="pesan pesan-peringatan" role="status">Laporan ini tidak dapat diproses. Alasan petugas: <strong>' + esc(hasil.alasanStatus || '-') + '</strong></div>'
        : '';
      const digabung = hasil.digabung
        ? '<div class="pesan pesan-info" role="status">Laporan Anda digabung dengan laporan lain di pohon yang sama dan mengikuti progresnya</div>'
        : '';
      const catatan = hasil.catatan
        ? '<div class="lapor-catatan"><strong>Catatan petugas</strong>' + esc(hasil.catatan) + '</div>'
        : '';

      // Penanda yang sama persis dengan halaman pohon (js/progres.js).
      const penanda = window.SIPohonUI && window.SIPohonUI.progresHtml
        ? '<div class="wadah-progres">' + window.SIPohonUI.progresHtml({
            id: hasil.kode,
            tahap: hasil.tahap,
            subTahap: hasil.subTahap,
            perkiraanSelesai: hasil.perkiraanSelesai,
            waktu: hasil.dibuatPada
          }) + '</div>'
        : '';

      form.hidden = true;
      wadahHasil.innerHTML = `
        <section class="bagian kartu kartu-isi" aria-labelledby="judul-hasil">
          <h2 id="judul-hasil">Hasil Pengecekan</h2>
          <div class="lapor-rincian">${rincian}</div>
          ${tidakValid}
          ${digabung}
          <p class="lapor-deskripsi">${esc(hasil.deskripsi)}</p>
          ${penanda}
          ${catatan}
          <div class="riwayat-cek">
            <h3>Riwayat Tahap</h3>
            ${riwayatHtml(hasil.riwayat)}
          </div>
          <div class="aksi-hasil">
            <button class="tombol tombol-sekunder tombol-kecil" type="button" id="tombol-cek-lain">Cek laporan lain</button>
          </div>
        </section>
      `;

      const tombolLain = document.getElementById('tombol-cek-lain');
      if (tombolLain) {
        tombolLain.addEventListener('click', () => {
          wadahHasil.innerHTML = '';
          form.hidden = false;
          form.reset();
          aturTampilanSandi(false);
          sembunyikanPesan(errorKode, errorSandi, errorUmum);
          inputKode.focus();
        });
      }
    }

    // ID dari tautan "Salin tautan cek"; sandi tetap harus diketik manual.
    const parameter = new URLSearchParams(window.location.search);
    const kodeAwal = String(parameter.get('kode') || '').trim().toUpperCase();
    if (kodeAwal) {
      inputKode.value = kodeAwal;
      inputSandi.focus();
    }

    tombolLihat.addEventListener('click', () => {
      aturTampilanSandi(inputSandi.type === 'password');
      inputSandi.focus();
    });

    inputKode.addEventListener('input', () => {
      sembunyikanPesan(errorKode, errorUmum);
    });
    inputSandi.addEventListener('input', () => {
      sembunyikanPesan(errorSandi, errorUmum);
    });

    form.addEventListener('submit', async (peristiwa) => {
      peristiwa.preventDefault();
      if (sedangMengecek) return;

      sembunyikanPesan(errorKode, errorSandi, errorUmum);
      const kode = inputKode.value.trim().toUpperCase();
      const sandi = inputSandi.value.trim();
      let fokusKe = null;

      if (!kode) {
        tampilkanPesan(errorKode, 'ID Laporan wajib diisi.');
        fokusKe = inputKode;
      }
      if (!sandi) {
        tampilkanPesan(errorSandi, 'Sandi wajib diisi.');
        if (!fokusKe) fokusKe = inputSandi;
      }
      if (fokusKe) {
        fokusKe.focus();
        return;
      }

      sedangMengecek = true;
      tombolCek.disabled = true;
      tombolCek.textContent = 'Mengecek...';

      try {
        const hasil = await window.SIPohon.cekLaporanServer(kode, sandi);
        tampilkanHasil(hasil);
      } catch (kesalahan) {
        tampilkanPesan(
          errorUmum,
          (kesalahan && (kesalahan.pesan || kesalahan.message)) || 'Laporan belum bisa dicek. Coba lagi.'
        );
      } finally {
        // Sandi tidak disimpan: dihapus dari kolom setelah dicek, sukses atau gagal.
        inputSandi.value = '';
        aturTampilanSandi(false);
        sedangMengecek = false;
        tombolCek.disabled = false;
        tombolCek.textContent = 'Cek Laporan';
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mulai);
  } else {
    mulai();
  }
})();
