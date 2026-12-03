-- =====================================================================
-- PEMBARUAN 1 untuk supabase-skema.sql
-- Isi: catatan hasil, status duplikat/tidak valid, batas laporan per pohon,
--      riwayat pohon otomatis saat laporan Selesai, entri manual petugas.
-- Cara pakai: JALANKAN SETELAH supabase-skema.sql.
--   Supabase > SQL Editor > New query > tempel semua > Run
-- Aman dijalankan ulang. Tidak menghapus data yang sudah ada.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. KOLOM BARU
-- ---------------------------------------------------------------------

alter table public.laporan
  add column if not exists status text not null default 'aktif'
    check (status in ('aktif', 'duplikat', 'tidak_valid')),
  add column if not exists alasan_status text,
  add column if not exists laporan_utama_id bigint
    references public.laporan (id) on delete set null,
  add column if not exists catatan_hasil text
    check (catatan_hasil is null or char_length(catatan_hasil) <= 300);

-- Laporan "tidak valid" wajib punya alasan (dibaca pelapor di halaman Cek Laporan)
alter table public.laporan drop constraint if exists laporan_alasan_status_ok;
alter table public.laporan add constraint laporan_alasan_status_ok
  check (
    (status <> 'tidak_valid' or char_length(trim(coalesce(alasan_status, ''))) >= 5)
    and (alasan_status is null or char_length(alasan_status) <= 300)
  );

alter table public.riwayat_pohon
  add column if not exists jenis_pekerjaan text,
  add column if not exists sumber text not null default 'manual'
    check (sumber in ('laporan', 'manual')),
  add column if not exists laporan_id bigint
    references public.laporan (id) on delete set null;

-- Satu laporan hanya boleh menghasilkan satu entri riwayat pohon
create unique index if not exists riwayat_pohon_laporan_uniq
  on public.riwayat_pohon (laporan_id) where laporan_id is not null;

-- ---------------------------------------------------------------------
-- 2. PEMICU: dijalankan saat petugas mengubah laporan
--    - mencatat riwayat tahap (seperti sebelumnya)
--    - mencatat penandaan duplikat / tidak valid
--    - tahap 4: status pohon jadi "dikerjakan"
--    - tahap 5: wajib ada catatan hasil, riwayat pohon (publik) bertambah,
--               status pohon kembali "aman"
-- ---------------------------------------------------------------------

create or replace function public.catat_perubahan_tahap()
returns trigger
language plpgsql
as $$
begin
  -- Laporan utama (untuk duplikat) harus laporan lain, pohon sama, dan masih aktif
  if new.laporan_utama_id is not null
     and new.laporan_utama_id is distinct from old.laporan_utama_id then
    if new.laporan_utama_id = new.id
       or not exists (select 1 from laporan
                      where id = new.laporan_utama_id
                        and pohon_id = new.pohon_id
                        and status = 'aktif') then
      raise exception 'Laporan utama harus laporan aktif lain pada pohon yang sama';
    end if;
  end if;

  -- Tautan ke laporan utama hanya berlaku untuk status duplikat
  if new.status <> 'duplikat' then
    new.laporan_utama_id := null;
  end if;

  if new.status is distinct from old.status then
    insert into riwayat_laporan (laporan_id, tahap, keterangan)
    values (new.id, new.tahap,
      case new.status
        when 'duplikat'    then 'Ditandai sebagai laporan ganda'
        when 'tidak_valid' then 'Laporan tidak dapat diproses'
        else 'Laporan diaktifkan kembali'
      end);
  end if;

  if new.tahap is distinct from old.tahap and new.status <> 'aktif' then
    raise exception 'Laporan duplikat atau tidak valid tidak bisa diproses';
  end if;

  if new.tahap is distinct from old.tahap and new.tahap = 5
     and char_length(trim(coalesce(new.catatan_hasil, ''))) < 5 then
    raise exception 'Catatan hasil wajib diisi sebelum laporan ditandai selesai';
  end if;

  if new.tahap is distinct from old.tahap or new.sub_tahap is distinct from old.sub_tahap then
    insert into riwayat_laporan (laporan_id, tahap, keterangan)
    values (new.id, new.tahap,
      case new.tahap
        when 2 then 'Laporan diverifikasi'
        when 3 then 'Tim lapangan ditugaskan'
        when 4 then 'Pengerjaan: ' || coalesce(replace(new.sub_tahap, '_', ' '), 'dimulai')
        when 5 then 'Perawatan selesai'
        else 'Diperbarui'
      end);
  end if;

  if new.tahap is distinct from old.tahap then
    if new.tahap = 4 then
      update pohon set status = 'dikerjakan' where id = new.pohon_id;
    elsif new.tahap = 5 then
      insert into riwayat_pohon (pohon_id, tanggal, keterangan, oleh, sumber, laporan_id)
      values (new.pohon_id, current_date, trim(new.catatan_hasil),
              coalesce(new.tim, 'Petugas DLH'), 'laporan', new.id)
      on conflict (laporan_id) where laporan_id is not null do nothing;
      update pohon set status = 'aman' where id = new.pohon_id;
    end if;
  end if;

  new.diperbarui_pada := now();
  return new;
end;
$$;

drop trigger if exists trg_laporan_tahap on public.laporan;
create trigger trg_laporan_tahap
  before update on public.laporan
  for each row execute function public.catat_perubahan_tahap();

-- ---------------------------------------------------------------------
-- 3. FUNGSI UNTUK WARGA (diperbarui)
-- ---------------------------------------------------------------------

-- Membuat laporan. Ditambah aturan:
--   * pohon sedang ditangani (tahap 2-4)  -> ditolak
--   * sudah ada 3 laporan menunggu (tahap 1) -> ditolak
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

  -- Batas sederhana anti-spam: maksimal 5 laporan per pohon per jam
  if (select count(*) from laporan
      where pohon_id = p_pohon_id and dibuat_pada > now() - interval '1 hour') >= 5 then
    raise exception 'Terlalu banyak laporan untuk pohon ini, coba lagi nanti';
  end if;

  loop
    v_kode := 'LP-' || acak_kode(6);
    exit when not exists (select 1 from laporan where kode = v_kode);
  end loop;

  v_sandi := acak_kode(8);

  insert into laporan (kode, sandi_hash, pohon_id, deskripsi, foto_path)
  values (v_kode, crypt(v_sandi, gen_salt('bf')), p_pohon_id, trim(p_deskripsi), p_foto_path)
  returning id into v_id;

  insert into riwayat_laporan (laporan_id, tahap, keterangan)
  values (v_id, 1, 'Laporan diterima');

  return jsonb_build_object('kode', v_kode, 'sandi', v_sandi);
end;
$$;

-- Cek laporan (ID + sandi). Ditambah: status, alasan, dan laporan duplikat
-- yang mengikuti progres laporan utamanya.
-- Sandi dibandingkan tanpa membedakan huruf besar/kecil (sandi asli memang huruf besar).
create or replace function public.cek_laporan(p_kode text, p_sandi text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_kode text := upper(trim(coalesce(p_kode, '')));
  v     laporan%rowtype;
  u     laporan%rowtype;
  c     percobaan_cek%rowtype;
begin
  if char_length(v_kode) = 0 or char_length(v_kode) > 20 or p_sandi is null or char_length(p_sandi) > 64 then
    return jsonb_build_object('ok', false, 'alasan', 'salah');
  end if;

  select * into c from percobaan_cek where kode = v_kode;
  if found and c.gagal >= 5 and c.terakhir > now() - interval '15 minutes' then
    return jsonb_build_object('ok', false, 'alasan', 'terkunci');
  end if;

  select * into v from laporan where kode = v_kode;

  if not found or v.sandi_hash <> crypt(upper(trim(p_sandi)), v.sandi_hash) then
    insert into percobaan_cek (kode, gagal, terakhir) values (v_kode, 1, now())
    on conflict (kode) do update
      set gagal = case when percobaan_cek.terakhir > now() - interval '15 minutes'
                       then percobaan_cek.gagal + 1 else 1 end,
          terakhir = now();
    return jsonb_build_object('ok', false, 'alasan', 'salah');
  end if;

  delete from percobaan_cek where kode = v_kode;

  -- Laporan duplikat mengikuti progres laporan utamanya
  u := v;
  if v.status = 'duplikat' and v.laporan_utama_id is not null then
    select * into u from laporan where id = v.laporan_utama_id;
    if not found then
      u := v;
    end if;
  end if;

  return jsonb_build_object(
    'ok', true,
    'kode', v.kode,
    'pohon_id', v.pohon_id,
    'deskripsi', v.deskripsi,
    'status', v.status,
    'alasan_status', v.alasan_status,
    'digabung', (u.id <> v.id),
    'tahap', u.tahap,
    'sub_tahap', u.sub_tahap,
    'catatan', coalesce(v.catatan_pelapor, u.catatan_pelapor),
    'perkiraan_selesai', u.perkiraan_selesai,
    'dibuat_pada', v.dibuat_pada,
    'riwayat', (select coalesce(jsonb_agg(jsonb_build_object(
                  'tahap', r.tahap, 'keterangan', r.keterangan, 'waktu', r.waktu)
                  order by r.waktu), '[]'::jsonb)
                from riwayat_laporan r where r.laporan_id in (v.id, u.id))
  );
end;
$$;

-- Halaman publik pohon: tahap berjalan. Hanya laporan aktif; bila ada beberapa,
-- yang paling maju yang dipakai.
create or replace function public.progres_pohon(p_pohon_id text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select jsonb_build_object(
              'tahap', l.tahap,
              'sub_tahap', l.sub_tahap,
              'perkiraan_selesai', l.perkiraan_selesai,
              'diperbarui_pada', l.diperbarui_pada)
     from laporan l
     where l.pohon_id = p_pohon_id and l.status = 'aktif' and l.tahap < 5
     order by l.tahap desc, l.dibuat_pada desc
     limit 1),
    'null'::jsonb);
$$;

-- BARU: apakah form lapor di halaman pohon boleh dibuka?
-- terbuka = true/false; alasan = null | 'sedang_ditangani' | 'penuh'
create or replace function public.status_form_lapor(p_pohon_id text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with x as (
    select count(*) filter (where tahap = 1)         as menunggu,
           count(*) filter (where tahap between 2 and 4) as ditangani
    from laporan
    where pohon_id = p_pohon_id and status = 'aktif'
  )
  select jsonb_build_object(
    'terbuka', (ditangani = 0 and menunggu < 3),
    'alasan', case when ditangani > 0 then 'sedang_ditangani'
                   when menunggu >= 3 then 'penuh'
                   else null end,
    'menunggu', menunggu)
  from x;
$$;

revoke execute on function public.buat_laporan(text, text, text) from public;
revoke execute on function public.cek_laporan(text, text) from public;
revoke execute on function public.progres_pohon(text) from public;
revoke execute on function public.status_form_lapor(text) from public;
grant execute on function public.buat_laporan(text, text, text) to anon, authenticated;
grant execute on function public.cek_laporan(text, text) to anon, authenticated;
grant execute on function public.progres_pohon(text) to anon, authenticated;
grant execute on function public.status_form_lapor(text) to anon, authenticated;
