-- =====================================================================
-- PEMBARUAN 2: satu KODE LAPORAN untuk pelapor (bukan lagi ID + sandi terpisah)
-- Contoh kode: LP-K7M2QR-9XRTBM  (6 karakter pertama = ID, 6 terakhir = sandi)
-- Cara pakai: JALANKAN SETELAH 02-pembaruan-alur-laporan.sql
--   Supabase > SQL Editor > New query > tempel semua > Run
-- Aman dijalankan ulang. Laporan lama tetap bisa dicek: kode lengkapnya
-- adalah ID lama + sandi lama, contoh LP-ABC234-KMNPQRST.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. buat_laporan: sandi jadi 6 karakter, hasil memuat kode_lengkap
--    (kunci "kode" dan "sandi" tetap ada supaya kode lama tidak patah)
-- ---------------------------------------------------------------------
create or replace function public.buat_laporan(p_pohon_id text, p_deskripsi text, p_foto_path text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_kode  text;
  v_sandi text;
  v_id    bigint;
begin
  if not exists (select 1 from pohon where id = p_pohon_id) then
    raise exception 'Pohon tidak ditemukan';
  end if;

  if p_deskripsi is null or char_length(trim(p_deskripsi)) < 10 or char_length(p_deskripsi) > 500 then
    raise exception 'Deskripsi harus 10 sampai 500 karakter';
  end if;

  if p_foto_path is null or p_foto_path !~ '^[A-Za-z0-9_./-]{10,200}$'
     or not exists (select 1 from storage.objects
                    where bucket_id = 'foto-laporan' and name = p_foto_path) then
    raise exception 'Foto laporan wajib diunggah';
  end if;

  if exists (select 1 from laporan
             where pohon_id = p_pohon_id and status = 'aktif' and tahap between 2 and 4) then
    raise exception 'Pohon ini sedang ditangani petugas';
  end if;

  if (select count(*) from laporan
      where pohon_id = p_pohon_id and status = 'aktif' and tahap = 1) >= 3 then
    raise exception 'Sudah ada 3 laporan yang menunggu untuk pohon ini';
  end if;

  if (select count(*) from laporan
      where pohon_id = p_pohon_id and dibuat_pada > now() - interval '1 hour') >= 5 then
    raise exception 'Terlalu banyak laporan untuk pohon ini, coba lagi nanti';
  end if;

  loop
    v_kode := 'LP-' || acak_kode(6);
    exit when not exists (select 1 from laporan where kode = v_kode);
  end loop;

  v_sandi := acak_kode(6);

  insert into laporan (kode, sandi_hash, pohon_id, deskripsi, foto_path)
  values (v_kode, crypt(v_sandi, gen_salt('bf')), p_pohon_id, trim(p_deskripsi), p_foto_path)
  returning id into v_id;

  insert into riwayat_laporan (laporan_id, tahap, keterangan)
  values (v_id, 1, 'Laporan diterima');

  return jsonb_build_object(
    'kode', v_kode,
    'sandi', v_sandi,
    'kode_lengkap', v_kode || '-' || v_sandi);
end;
$$;

-- ---------------------------------------------------------------------
-- 2. cek_laporan_kode: satu kolom isian.
--    Menerima huruf besar/kecil, dengan atau tanpa tanda hubung/spasi.
--    Memakai cek_laporan (dua parameter) yang sudah ada, jadi pembatas
--    percobaan salah (5x salah = dikunci 15 menit) tetap berlaku.
-- ---------------------------------------------------------------------
create or replace function public.cek_laporan_kode(p_kode_lengkap text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  s text := upper(regexp_replace(coalesce(p_kode_lengkap, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  -- 'LP' + 6 karakter ID + sandi (6 untuk laporan baru, 8 untuk laporan lama)
  if char_length(s) < 10 or char_length(s) > 30 or left(s, 2) <> 'LP' then
    return jsonb_build_object('ok', false, 'alasan', 'salah');
  end if;

  return public.cek_laporan('LP-' || substr(s, 3, 6), substr(s, 9));
end;
$$;

revoke execute on function public.buat_laporan(text, text, text) from public;
revoke execute on function public.cek_laporan_kode(text) from public;
grant execute on function public.buat_laporan(text, text, text) to anon, authenticated;
grant execute on function public.cek_laporan_kode(text) to anon, authenticated;
