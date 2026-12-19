-- =====================================================================
-- PEMBARUAN 4: foto per jenis pohon (tampil di kartu halaman publik)
-- Cara pakai: JALANKAN SETELAH 04-pembaruan-arsip.sql
--   Supabase > SQL Editor > New query > tempel semua > Run
-- Aman dijalankan ulang. Tidak menghapus data apa pun.
-- =====================================================================

-- 1. Kolom foto dan kredit di tabel jenis_pohon
alter table public.jenis_pohon
  add column if not exists foto_path  text,
  add column if not exists foto_kredit text;

alter table public.jenis_pohon drop constraint if exists jenis_pohon_foto_kredit_ok;
alter table public.jenis_pohon add constraint jenis_pohon_foto_kredit_ok
  check (foto_kredit is null or char_length(foto_kredit) <= 200);

-- 2. Bucket PUBLIK untuk foto jenis (foto pohon umum, bukan data pribadi).
--    Batas 400 KB per file; PNG/WebP/JPEG.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto-jenis', 'foto-jenis', true, 409600,
        array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 3. Aturan akses: semua orang boleh melihat; hanya petugas yang boleh
--    mengunggah, mengganti, dan menghapus.
drop policy if exists "baca foto jenis"          on storage.objects;
drop policy if exists "petugas unggah foto jenis" on storage.objects;
drop policy if exists "petugas ubah foto jenis"   on storage.objects;
drop policy if exists "petugas hapus foto jenis"  on storage.objects;

create policy "baca foto jenis" on storage.objects
  for select to anon, authenticated using (bucket_id = 'foto-jenis');
create policy "petugas unggah foto jenis" on storage.objects
  for insert to authenticated with check (bucket_id = 'foto-jenis');
create policy "petugas ubah foto jenis" on storage.objects
  for update to authenticated using (bucket_id = 'foto-jenis')
  with check (bucket_id = 'foto-jenis');
create policy "petugas hapus foto jenis" on storage.objects
  for delete to authenticated using (bucket_id = 'foto-jenis');
