-- =====================================================================
-- GANTI KAWASAN CONTOH: Taman Malioboro -> Taman Denggung (Sleman)
-- Cara pakai: Supabase > SQL Editor > New query > tempel semua > Run
-- Aman dijalankan ulang: hanya menyentuh pohon yang masih bernama
-- "Taman Malioboro", jadi posisi yang sudah kamu pindahkan sendiri tidak ditimpa.
--
-- CATATAN: koordinat di bawah hanya PERKIRAAN di sekitar titik tengah
-- Taman Denggung (sekitar -7.7217, 110.3609). Pin belum tentu tepat jatuh di
-- area taman. Rapikan lewat form Ubah Pohon (klik posisi di peta) nanti.
-- =====================================================================

-- Pohon baru yang ditambah lewat dashboard ikut memakai nama kawasan ini
alter table public.pohon alter column kawasan set default 'Taman Denggung';

update public.pohon p
set kawasan = 'Taman Denggung',
    lat = v.lat,
    lng = v.lng
from (values
  -- di dalam taman
  ('PH-YOG-042', -7.72174, 110.36090),
  ('PH-YOG-002', -7.72150, 110.36060),
  ('PH-YOG-003', -7.72190, 110.36120),
  ('PH-YOG-005', -7.72205, 110.36065),
  ('PH-YOG-006', -7.72145, 110.36115),
  ('PH-YOG-009', -7.72215, 110.36100),
  ('PH-YOG-010', -7.72160, 110.36135),
  ('PH-YOG-011', -7.72185, 110.36040),
  -- di jalan sekitar taman
  ('PH-YOG-001', -7.72105, 110.36090),
  ('PH-YOG-004', -7.72250, 110.36090),
  ('PH-YOG-007', -7.72174, 110.36175),
  ('PH-YOG-008', -7.72174, 110.36005),
  ('PH-YOG-012', -7.72110, 110.36170)
) as v(id, lat, lng)
where p.id = v.id
  and p.kawasan = 'Taman Malioboro';
