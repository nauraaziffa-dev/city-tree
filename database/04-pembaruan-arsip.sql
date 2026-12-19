-- =====================================================================
-- PEMBARUAN 3: arsip laporan dan penghapusan foto oleh petugas
-- Cara pakai: JALANKAN SETELAH 03-pembaruan-kode-laporan.sql
--   Supabase > SQL Editor > New query > tempel semua > Run
-- Aman dijalankan ulang. Tidak menghapus data apa pun.
-- =====================================================================

-- 1. Penanda bahwa foto laporan sudah dihapus (path foto tetap tersimpan sebagai arsip)
alter table public.laporan
  add column if not exists foto_dihapus_pada timestamptz;

-- 2. Petugas boleh menghapus file foto di bucket foto-laporan.
--    (Membaca dan mengunggah sudah diatur di skema awal.)
drop policy if exists "petugas hapus foto laporan" on storage.objects;
create policy "petugas hapus foto laporan" on storage.objects
  for delete to authenticated using (bucket_id = 'foto-laporan');

-- 3. Pemicu laporan: hanya penghapusan foto TIDAK boleh mengubah waktu pembaruan,
--    karena waktu itu dipakai dashboard untuk menentukan kapan laporan masuk arsip.
--    (Selain itu isinya sama dengan versi di 02-pembaruan-alur-laporan.sql.)
create or replace function public.catat_perubahan_tahap()
returns trigger
language plpgsql
as $$
begin
  if (to_jsonb(new) - 'foto_dihapus_pada' - 'diperbarui_pada')
     = (to_jsonb(old) - 'foto_dihapus_pada' - 'diperbarui_pada') then
    return new;
  end if;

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
