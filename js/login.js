/**
 * login.js — logika halaman masuk petugas (login.html).
 */
(function () {
  'use strict';

  const PESAN_SALAH = 'Username atau password salah.';
  const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function mulai() {
    const form = document.getElementById('form-login');
    if (!form) return;

    const inputEmail = document.getElementById('email-login');
    const inputSandi = document.getElementById('sandi-login');
    const tombolLihat = document.getElementById('tombol-lihat-sandi');
    const tombolMasuk = document.getElementById('tombol-masuk');
    const errorEmail = document.getElementById('error-email');
    const errorSandi = document.getElementById('error-sandi');
    const errorUmum = document.getElementById('error-umum');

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

    function bukaForm() {
      form.hidden = false;
      if (inputEmail) inputEmail.focus();
    }

    if (!window.SIPohon || typeof window.SIPohon.masuk !== 'function' ||
        typeof window.SIPohon.ambilSesi !== 'function') {
      bukaForm();
      tampilkanPesan(errorUmum, 'Login belum tersedia. Muat ulang halaman beberapa saat lagi.');
      if (tombolMasuk) tombolMasuk.disabled = true;
      return;
    }

    // Sudah login tidak perlu melihat form: langsung lanjut ke dashboard.
    window.SIPohon.ambilSesi().then((sesi) => {
      if (sesi) {
        window.location.replace('dashboard.html');
        return;
      }
      bukaForm();
    }).catch(() => {
      // Gagal memeriksa sesi: form tetap dibuka agar petugas bisa mencoba masuk.
      bukaForm();
    });

    const ikonMata = tombolLihat.querySelector('.ikon-mata-terbuka');
    const ikonMataCoret = tombolLihat.querySelector('.ikon-mata-coret');

    function aturTampilanSandi(tampil) {
      inputSandi.type = tampil ? 'text' : 'password';
      if (ikonMata) ikonMata.toggleAttribute('hidden', tampil);
      if (ikonMataCoret) ikonMataCoret.toggleAttribute('hidden', !tampil);
      tombolLihat.setAttribute('aria-pressed', String(tampil));
      tombolLihat.setAttribute('aria-label', tampil ? 'Sembunyikan password' : 'Tampilkan password');
    }

    tombolLihat.addEventListener('click', () => {
      aturTampilanSandi(inputSandi.type === 'password');
      inputSandi.focus();
    });

    inputEmail.addEventListener('input', () => sembunyikanPesan(errorEmail, errorUmum));
    inputSandi.addEventListener('input', () => sembunyikanPesan(errorSandi, errorUmum));

    let sedangMasuk = false;

    form.addEventListener('submit', async (peristiwa) => {
      peristiwa.preventDefault();
      // Klik ganda atau Enter berulang diabaikan selama proses berjalan.
      if (sedangMasuk) return;

      sembunyikanPesan(errorEmail, errorSandi, errorUmum);
      const email = inputEmail.value.trim().toLowerCase();
      const sandi = inputSandi.value;
      let fokusKe = null;

      if (!email) {
        tampilkanPesan(errorEmail, 'Username wajib diisi.');
        fokusKe = inputEmail;
      } else if (!POLA_EMAIL.test(email)) {
        tampilkanPesan(errorEmail, 'Username tidak valid.');
        fokusKe = inputEmail;
      }
      if (!sandi) {
        tampilkanPesan(errorSandi, 'Password wajib diisi.');
        if (!fokusKe) fokusKe = inputSandi;
      }
      if (fokusKe) {
        fokusKe.focus();
        return;
      }

      sedangMasuk = true;
      tombolMasuk.disabled = true;
      tombolMasuk.textContent = 'Memproses...';

      try {
        await window.SIPohon.masuk(email, sandi);
        window.location.replace('dashboard.html');
      } catch (kesalahan) {
        // Pesan teknis tidak ditampilkan agar tidak membocorkan informasi akun.
        tampilkanPesan(errorUmum, PESAN_SALAH);
      } finally {
        // Sandi dibuang setelah dipakai, tidak disimpan di halaman mana pun.
        inputSandi.value = '';
        aturTampilanSandi(false);
        sedangMasuk = false;
        tombolMasuk.disabled = false;
        tombolMasuk.textContent = 'Masuk';
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mulai);
  } else {
    mulai();
  }
})();
