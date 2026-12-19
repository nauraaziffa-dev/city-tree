-- =====================================================================
-- Sistem Informasi Pohon Perkotaan Yogyakarta - skema database Supabase
-- Cara pakai: Supabase > SQL Editor > New query > tempel semua > Run
-- Aman dijalankan ulang (memakai "if not exists" dan "drop ... if exists").
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- 1. TABEL
-- ---------------------------------------------------------------------

-- Info per JENIS pohon (diisi sekali, dipakai semua pohon sejenis)
create table if not exists public.jenis_pohon (
  id                 bigint generated always as identity primary key,
  nama               text not null,
  nama_latin         text,
  asal               text,
  ciri               text,
  kegunaan           text,
  perawatan          text,
  manfaat_lingkungan text,
  bentuk_tajuk       text not null default 'bulat'
                     check (bentuk_tajuk in ('bulat', 'kerucut', 'melebar', 'payung')),
  dibuat_pada        timestamptz not null default now()
);

-- Satu baris = satu pohon di lapangan
create table if not exists public.pohon (
  id              text primary key check (id ~ '^PH-YOG-[0-9]{3,}$'),
  jenis_id        bigint not null references public.jenis_pohon (id),
  kawasan         text not null default 'Taman Kota D',
  lokasi_tipe     text not null default 'taman' check (lokasi_tipe in ('taman', 'jalan')),
  lat             double precision check (lat between -90 and 90),
  lng             double precision check (lng between -180 and 180),
  usia            integer check (usia >= 0),
  resapan_tingkat text check (resapan_tingkat in ('rendah', 'sedang', 'tinggi')),
  resapan_liter   integer check (resapan_liter >= 0),
  jadwal_pangkas  date,
  kesehatan       integer not null default 100 check (kesehatan between 0 and 100),
  status          text not null default 'aman'
                  check (status in ('aman', 'perhatian', 'kritis', 'dikerjakan')),
  dibuat_pada     timestamptz not null default now()
);

-- Riwayat pemeliharaan pohon (tampil di halaman publik)
create table if not exists public.riwayat_pohon (
  id         bigint generated always as identity primary key,
  pohon_id   text not null references public.pohon (id) on delete cascade,
  tanggal    date not null default current_date,
  keterangan text not null,
  oleh       text
);

-- Laporan warga. Warga TIDAK bisa membaca tabel ini langsung.
create table if not exists public.laporan (
  id                bigint generated always as identity primary key,
  kode              text not null unique,
  sandi_hash        text not null,
  pohon_id          text not null references public.pohon (id) on delete cascade,
  deskripsi         text not null check (char_length(deskripsi) between 10 and 500),
  foto_path         text not null,
  tahap             integer not null default 1 check (tahap between 1 and 5),
  sub_tahap         text check (sub_tahap in ('survei', 'pengerjaan', 'pemeriksaan_akhir')),
  tim               text,
  catatan_pelapor   text,
  perkiraan_selesai date,
  dibuat_pada       timestamptz not null default now(),
  diperbarui_pada   timestamptz not null default now()
);

create index if not exists laporan_pohon_idx on public.laporan (pohon_id, tahap);

-- Jejak tahap tiap laporan (tampil di halaman Cek Laporan)
create table if not exists public.riwayat_laporan (
  id         bigint generated always as identity primary key,
  laporan_id bigint not null references public.laporan (id) on delete cascade,
  tahap      integer not null,
  keterangan text,
  waktu      timestamptz not null default now()
);

-- Pembatas percobaan salah saat cek laporan (hanya dipakai fungsi cek_laporan)
create table if not exists public.percobaan_cek (
  kode    text primary key,
  gagal   integer not null default 0,
  terakhir timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 2. ATURAN AKSES (Row Level Security)
--    anon          = pengunjung/warga tanpa login
--    authenticated = petugas yang sudah login (akun dibuat manual)
-- ---------------------------------------------------------------------

alter table public.jenis_pohon     enable row level security;
alter table public.pohon           enable row level security;
alter table public.riwayat_pohon   enable row level security;
alter table public.laporan         enable row level security;
alter table public.riwayat_laporan enable row level security;
alter table public.percobaan_cek   enable row level security;

-- Warga boleh MEMBACA info pohon; hanya petugas yang boleh mengubah
drop policy if exists "baca jenis pohon"     on public.jenis_pohon;
drop policy if exists "petugas kelola jenis" on public.jenis_pohon;
create policy "baca jenis pohon"     on public.jenis_pohon for select to anon, authenticated using (true);
create policy "petugas kelola jenis" on public.jenis_pohon for all to authenticated using (true) with check (true);

drop policy if exists "baca pohon"           on public.pohon;
drop policy if exists "petugas kelola pohon" on public.pohon;
create policy "baca pohon"           on public.pohon for select to anon, authenticated using (true);
create policy "petugas kelola pohon" on public.pohon for all to authenticated using (true) with check (true);

drop policy if exists "baca riwayat pohon"     on public.riwayat_pohon;
drop policy if exists "petugas kelola riwayat" on public.riwayat_pohon;
create policy "baca riwayat pohon"     on public.riwayat_pohon for select to anon, authenticated using (true);
create policy "petugas kelola riwayat" on public.riwayat_pohon for all to authenticated using (true) with check (true);

-- Laporan: HANYA petugas. Warga lewat fungsi buat_laporan / cek_laporan di bawah.
drop policy if exists "petugas kelola laporan" on public.laporan;
create policy "petugas kelola laporan" on public.laporan for all to authenticated using (true) with check (true);

drop policy if exists "petugas kelola riwayat laporan" on public.riwayat_laporan;
create policy "petugas kelola riwayat laporan" on public.riwayat_laporan for all to authenticated using (true) with check (true);

-- percobaan_cek: sengaja TANPA policy (tidak ada yang bisa mengaksesnya langsung)

-- Hak akses tingkat tabel (RLS di atas yang menyaring barisnya)
grant usage on schema public to anon, authenticated;
grant select on public.jenis_pohon, public.pohon, public.riwayat_pohon to anon, authenticated;
grant insert, update, delete on public.jenis_pohon, public.pohon, public.riwayat_pohon to authenticated;
grant select, insert, update, delete on public.laporan, public.riwayat_laporan to authenticated;
grant usage, select on all sequences in schema public to authenticated;
revoke all on public.laporan, public.riwayat_laporan, public.percobaan_cek from anon;
revoke all on public.percobaan_cek from authenticated;

-- ---------------------------------------------------------------------
-- 3. FUNGSI
-- ---------------------------------------------------------------------

-- Pembuat teks acak yang mudah dibaca (tanpa huruf I, L, O dan angka 0, 1)
create or replace function public.acak_kode(n integer)
returns text
language sql
volatile
set search_path = public, extensions
as $$
  select string_agg(
    substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789',
           1 + (get_byte(gen_random_bytes(1), 0) % 31), 1), '')
  from generate_series(1, n);
$$;

revoke execute on function public.acak_kode(integer) from public, anon, authenticated;

-- Warga membuat laporan. ID Laporan dan kata sandi dibuat di sini lalu
-- dikembalikan SEKALI; yang disimpan hanya hash kata sandinya.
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

-- Warga mengecek laporannya dengan ID Laporan + kata sandi.
-- 5 kali salah = dikunci 15 menit untuk ID tersebut.
create or replace function public.cek_laporan(p_kode text, p_sandi text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_kode text := upper(trim(coalesce(p_kode, '')));
  v     laporan%rowtype;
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

  if not found or v.sandi_hash <> crypt(p_sandi, v.sandi_hash) then
    insert into percobaan_cek (kode, gagal, terakhir) values (v_kode, 1, now())
    on conflict (kode) do update
      set gagal = case when percobaan_cek.terakhir > now() - interval '15 minutes'
                       then percobaan_cek.gagal + 1 else 1 end,
          terakhir = now();
    return jsonb_build_object('ok', false, 'alasan', 'salah');
  end if;

  delete from percobaan_cek where kode = v_kode;

  return jsonb_build_object(
    'ok', true,
    'kode', v.kode,
    'pohon_id', v.pohon_id,
    'deskripsi', v.deskripsi,
    'tahap', v.tahap,
    'sub_tahap', v.sub_tahap,
    'catatan', v.catatan_pelapor,
    'perkiraan_selesai', v.perkiraan_selesai,
    'dibuat_pada', v.dibuat_pada,
    'riwayat', (select coalesce(jsonb_agg(jsonb_build_object(
                  'tahap', r.tahap, 'keterangan', r.keterangan, 'waktu', r.waktu)
                  order by r.waktu), '[]'::jsonb)
                from riwayat_laporan r where r.laporan_id = v.id)
  );
end;
$$;

-- Halaman publik pohon: tahap perawatan yang sedang berjalan (tanpa isi laporan)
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
     where l.pohon_id = p_pohon_id and l.tahap < 5
     order by l.dibuat_pada desc
     limit 1),
    'null'::jsonb);
$$;

revoke execute on function public.buat_laporan(text, text, text) from public;
revoke execute on function public.cek_laporan(text, text) from public;
revoke execute on function public.progres_pohon(text) from public;
grant execute on function public.buat_laporan(text, text, text) to anon, authenticated;
grant execute on function public.cek_laporan(text, text) to anon, authenticated;
grant execute on function public.progres_pohon(text) to anon, authenticated;

-- Saat petugas mengubah tahap laporan: catat riwayat dan waktu pembaruan
create or replace function public.catat_perubahan_tahap()
returns trigger
language plpgsql
as $$
begin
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
  new.diperbarui_pada := now();
  return new;
end;
$$;

drop trigger if exists trg_laporan_tahap on public.laporan;
create trigger trg_laporan_tahap
  before update on public.laporan
  for each row execute function public.catat_perubahan_tahap();

-- ---------------------------------------------------------------------
-- 4. PENYIMPANAN FOTO (Storage)
--    Warga boleh MENGUNGGAH foto; hanya petugas yang boleh MELIHATNYA.
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto-laporan', 'foto-laporan', false, 1048576, array['image/jpeg'])
on conflict (id) do nothing;

drop policy if exists "warga unggah foto laporan"  on storage.objects;
drop policy if exists "petugas baca foto laporan"  on storage.objects;
create policy "warga unggah foto laporan" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'foto-laporan');
create policy "petugas baca foto laporan" on storage.objects
  for select to authenticated using (bucket_id = 'foto-laporan');
