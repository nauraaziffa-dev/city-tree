/**
 * progres.js — penanda progres 5 bulatan yang dipakai bersama.
 * Dimuat oleh index.html (halaman pohon) dan cek.html (halaman cek laporan).
 */
(function () {
  'use strict';

  const IKON_CENTANG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m5 12.5 4.5 4.5L19 7"/></svg>';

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

  function progresHtml(laporan) {
    if (!laporan) return '';

    const tahap = Math.min(5, Math.max(1, Number(laporan.tahap) || 1));
    const labelProgres = window.SIPohon.LABEL_PROGRES;
    const lebarGaris = (tahap - 1) * 20;

    const langkah = labelProgres.map((label, indeks) => {
      const nomor = indeks + 1;
      let kelas = '';
      let isi = String(nomor);
      let keterangan = '';

      if (nomor < tahap) {
        kelas = ' selesai';
        isi = IKON_CENTANG;
        keterangan = '<span class="sr-only"> (selesai)</span>';
      } else if (nomor === tahap) {
        kelas = ' sekarang';
        keterangan = '<span class="sr-only"> (tahap saat ini)</span>';
      }

      return `
        <li class="progres-langkah${kelas}"${nomor === tahap ? ' aria-current="step"' : ''}>
          <span class="progres-lingkaran" aria-hidden="true">${isi}</span>
          <span class="progres-label">${esc(label)}${keterangan}</span>
        </li>
      `;
    }).join('');

    const tahapTeks = window.SIPohon.labelTahapLengkap(tahap, laporan.subTahap);
    const perkiraan = window.SIPohon.perkiraanSelesai(laporan);
    const tim = laporan.tim
      ? `<p>Tim lapangan: <strong>${esc(laporan.tim)}</strong></p>`
      : '';
    const kodeLaporan = laporan.id || 'Laporan berjalan';

    return `
      <div class="progres-pohon">
        <div class="progres-kepala">
          <p class="progres-judul">Progres perawatan</p>
          <p class="progres-kode">${esc(kodeLaporan)}</p>
        </div>
        <ol class="progres-daftar" style="--progres-lebar: ${lebarGaris}%" aria-label="Progres perawatan ${esc(kodeLaporan)}">
          ${langkah}
        </ol>
        <div class="progres-keterangan">
          <p>Tahap saat ini: <strong>${esc(tahapTeks)}</strong></p>
          <p>Perkiraan selesai: <strong>${esc(perkiraan)}</strong></p>
          ${tim}
        </div>
      </div>
    `;
  }

  window.SIPohonUI = Object.freeze({ progresHtml });
})();
