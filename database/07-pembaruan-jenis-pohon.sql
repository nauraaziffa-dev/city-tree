-- =====================================================================
-- PEMBARUAN 5: daftar jenis pohon disesuaikan dengan hasil survei lapangan di kawasan contoh
-- Cara pakai: Supabase > SQL Editor > New query > tempel semua > Run
-- Aman dijalankan ulang. Hanya mengubah data yang masih berupa data awal:
-- teks atau pilihan jenis yang sudah kamu ubah sendiri lewat dashboard tidak ditimpa.
--
-- 13 jenis akhir: Ketapang kencana, Ketapang, Pule, Palem ekor tupai, Beringin,
-- Palem kurma kenari, Angsana, Mahoni (daun lebar), Glodogan tiang, Asam jawa,
-- Flamboyan, Cempaka putih, Matoa.
--
-- Isi teks adalah informasi botani umum. Verifikasi ke sumber terpercaya sebelum
-- dipamerkan. Data per pohon (usia, resapan, kesehatan, posisi) tetap data contoh.
--
-- PENTING: bila kamu sudah mengunggah foto untuk jenis yang akan dihapus
-- (Trembesi, Tanjung, Bungur, Kiara payung, Sawo kecik, Johar), hapus fotonya dulu
-- lewat dashboard, karena skrip ini tidak bisa menghapus file di Storage.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. JENIS BARU (6 jenis)
-- ---------------------------------------------------------------------
insert into public.jenis_pohon
  (nama, nama_latin, asal, ciri, kegunaan, perawatan, manfaat_lingkungan, bentuk_tajuk)
select v.* from (values
('Ketapang kencana', 'Terminalia mantaly',
 'Madagaskar. Di Indonesia dikenal sebagai ketapang kencana dan banyak ditanam sebagai pohon hias di jalan dan taman kota.',
 'Tinggi sekitar 8-15 m. Cabang tumbuh mendatar bertingkat sehingga tajuknya tampak berlapis rapi. Daunnya jauh lebih kecil daripada ketapang biasa, berbentuk bulat telur terbalik, berkelompok di ujung ranting, dan dapat memerah atau menguning sebelum gugur di musim kemarau.',
 'Dimanfaatkan terutama sebagai pohon hias dan peneduh di tepi jalan, taman, dan halaman gedung.',
 'Rapikan cabang mendatar yang menjuntai terlalu rendah dan ranting yang tumbuh menyilang. Sapu daun yang gugur di musim kemarau agar tidak menutup saluran air.',
 'Tajuknya yang berlapis menyaring cahaya matahari menjadi naungan yang merata. Ukurannya yang lebih ringkas daripada ketapang biasa membuatnya sesuai untuk jalur dengan ruang tumbuh terbatas.',
 'melebar'),
('Pule', 'Alstonia scholaris',
 'Asia Selatan dan Asia Tenggara hingga Australia bagian utara, termasuk Indonesia.',
 'Tinggi 20-40 m dengan batang lurus dan cabang yang tumbuh melingkar bertingkat. Daun mengilap tersusun melingkar, 4 sampai 7 helai pada tiap buku ranting. Bunga kecil putih kekuningan beraroma kuat, buah berupa polong panjang ramping yang menggantung berpasangan. Seluruh bagian pohon mengeluarkan getah putih bila dilukai.',
 'Kayunya ringan dan mudah dipahat, di Bali dikenal untuk topeng dan patung. Kulit batangnya dipakai dalam pengobatan tradisional, tetapi mengandung senyawa aktif sehingga tidak dianjurkan dipakai tanpa saran tenaga kesehatan.',
 'Getah putihnya dapat mengiritasi kulit, sehingga petugas sebaiknya memakai sarung tangan saat memangkas. Periksa dahan besar sebelum musim hujan karena tajuknya tinggi dan lebar. Aroma bunganya yang kuat dapat terasa mengganggu bagi sebagian orang.',
 'Batang yang menjulang dengan tajuk bertingkat memberi naungan di ketinggian sehingga ruang di bawahnya tetap lapang. Bunganya menarik serangga penyerbuk, dan bijinya yang berumbai rambut halus tersebar oleh angin.',
 'kerucut'),
('Palem ekor tupai', 'Wodyetia bifurcata',
 'Australia bagian timur laut (Queensland). Jenis ini baru dikenal ilmu pengetahuan pada akhir abad ke-20 dan kini ditanam luas di daerah tropis.',
 'Tinggi sekitar 6-12 m dengan batang tunggal berwarna abu-abu yang halus dan bercincin. Anak daun pada pelepah tersusun melingkar mengelilingi tangkai sehingga pelepahnya tampak seperti ekor tupai. Buah bulat lonjong berwarna merah jingga saat matang.',
 'Ditanam hanya sebagai tanaman hias, terutama berderet di tepi jalan, halaman, dan taman. Buahnya tidak untuk dimakan.',
 'Pelepah tua gugur dengan sendirinya dan dapat jatuh mengenai pejalan kaki, sehingga pelepah kering yang masih menggantung perlu dibersihkan dari area ramai. Menyukai sinar matahari penuh dan kurang tahan tanah yang tergenang.',
 'Tajuknya kecil sehingga hampir tidak memberi naungan, tetapi akarnya serabut dan tidak merusak trotoar sehingga aman ditanam berderet di jalur yang sempit. Daunnya yang unik menjadi penanda visual yang kuat di tepi jalan.',
 'payung'),
('Palem kurma kenari', 'Phoenix canariensis',
 'Kepulauan Canary di Samudra Atlantik (wilayah Spanyol). Kini ditanam di banyak kota tropis dan subtropis sebagai tanaman hias.',
 'Tinggi 10-20 m dengan batang tunggal yang tebal, ditutupi pola bekas pangkal pelepah. Mahkotanya rimbun terdiri dari puluhan pelepah menyirip yang melengkung, hijau tua, dengan duri tajam di pangkal pelepah. Buah kecil berwarna jingga saat matang.',
 'Ditanam sebagai tanaman hias dan penanda jalan masuk atau halaman. Buahnya kecil dengan daging tipis sehingga tidak dipanen seperti kurma sungguhan.',
 'Duri di pangkal pelepah sangat tajam, jadi pemangkasan pelepah tua wajib memakai sarung tangan tebal dan kacamata pelindung. Waspadai kumbang penggerek pucuk (kumbang moncong merah) yang dikenal menyerang palem jenis ini; mahkota yang layu mendadak perlu segera dilaporkan.',
 'Mahkota yang rimbun sepanjang tahun dan batangnya yang kokoh menjadi penanda yang mudah dikenali dari kejauhan. Umurnya panjang dan tidak menggugurkan seluruh daunnya sekaligus, sehingga tampilan taman tetap hijau.',
 'payung'),
('Cempaka putih', 'Magnolia x alba (Michelia alba)',
 'Jenis budidaya yang telah lama ditanam di Asia Tenggara; asal-usul liarnya tidak pasti. Di Jawa pohon ini sudah akrab sebagai tanaman pekarangan dan taman.',
 'Tinggi 10-20 m dengan batang lurus dan tajuk menyerupai kerucut yang rapat. Daun tunggal berbentuk lonjong, hijau mengilap, berujung runcing. Bunga putih krem berkelopak sempit dan memanjang, sangat harum, muncul di ketiak daun; jarang menghasilkan buah.',
 'Bunganya dipakai sebagai sesaji, hiasan, dan bahan wewangian serta minyak atsiri.',
 'Perhatikan kecukupan air saat kemarau panjang. Pungut bunga layu dari jalur pejalan kaki dan pangkas ranting kering secara ringan.',
 'Harum bunganya menjadi daya tarik tersendiri di taman dan menarik serangga penyerbuk. Tajuk yang rapat dan tegak menaungi tanpa memakan banyak ruang.',
 'kerucut'),
('Matoa', 'Pometia pinnata',
 'Papua dan wilayah Pasifik hingga Asia Tenggara. Dikenal sebagai buah khas Papua dan kini ditanam di banyak daerah di Indonesia.',
 'Tinggi 20-40 m dengan batang lurus dan tajuk lebat. Daun majemuk menyirip genap dengan anak daun besar; daun muda berwarna kemerahan. Buah bulat lonjong berukuran kecil dengan daging bening yang manis.',
 'Buahnya dimakan segar, dan rasanya sering dibandingkan dengan kelengkeng atau leci. Kayunya kuat dan dipakai untuk bahan bangunan dan perabot.',
 'Tumbuh tinggi dan lebat sehingga ranting dan dahan perlu dirapikan secara berkala. Buah matang yang jatuh perlu disapu agar tidak mengundang serangga dan membuat jalan licin.',
 'Tajuk yang rindang dan daun muda yang berwarna kemerahan memperkaya suasana taman. Buahnya menjadi pakan bagi burung dan satwa kecil yang mampir ke kota.',
 'bulat')
) as v(nama, nama_latin, asal, ciri, kegunaan, perawatan, manfaat_lingkungan, bentuk_tajuk)
where not exists (select 1 from public.jenis_pohon j where j.nama = v.nama);

-- ---------------------------------------------------------------------
-- 2. MAHONI: dari Swietenia mahagoni menjadi mahoni daun lebar (S. macrophylla)
--    (hanya bila masih berupa data awal)
-- ---------------------------------------------------------------------
update public.jenis_pohon
set nama_latin = 'Swietenia macrophylla',
    asal = 'Amerika Tengah dan bagian utara Amerika Selatan, dari Meksiko selatan hingga kawasan Amazon. Banyak ditanam di Indonesia sebagai peneduh jalan dan hutan tanaman.',
    ciri = 'Tinggi dapat mencapai lebih dari 30 m dengan batang lurus berpangkal lebar. Daun majemuk menyirip genap dengan anak daun yang lebih besar daripada mahoni biasa (Swietenia mahagoni). Buah berupa kapsul berkayu besar yang pecah menjadi lima bagian dan melepaskan biji bersayap.',
    kegunaan = 'Kayunya dikenal sebagai mahoni daun lebar dan menjadi bahan mebel, panel, dan kerajinan bernilai tinggi. Perdagangan kayu mahoni dari alam diatur secara internasional lewat CITES.',
    perawatan = 'Tajuknya tinggi dan berat, sehingga dahan besar dan ranting kering diperiksa rutin, terutama menjelang musim hujan. Biji bersayap dan kapsul tua yang jatuh perlu dibersihkan dari jalur pejalan kaki. Waspadai hama penggerek pucuk yang dikenal menyerang jenis mahoni.',
    manfaat_lingkungan = 'Tajuknya yang tinggi dan rimbun menurunkan suhu di bawahnya dan memberi naungan luas, sedangkan batang yang lurus menyisakan ruang di bawah tajuk bagi pejalan kaki.',
    bentuk_tajuk = 'bulat'
where nama = 'Mahoni' and nama_latin = 'Swietenia mahagoni';

-- ---------------------------------------------------------------------
-- 3. PINDAHKAN POHON KE JENIS BARU
--    (kode pohon, posisi, dan data lain tidak berubah; hanya bila jenisnya
--     masih jenis awal, jadi pilihan yang kamu ubah sendiri tidak ditimpa)
-- ---------------------------------------------------------------------
update public.pohon p
set jenis_id = (select j.id from public.jenis_pohon j where j.nama = v.jenis_baru)
from (values
  ('PH-YOG-002', 'Trembesi',     'Matoa'),
  ('PH-YOG-005', 'Tanjung',      'Cempaka putih'),
  ('PH-YOG-007', 'Bungur',       'Ketapang kencana'),
  ('PH-YOG-008', 'Kiara payung', 'Palem ekor tupai'),
  ('PH-YOG-011', 'Sawo kecik',   'Palem kurma kenari'),
  ('PH-YOG-012', 'Johar',        'Pule')
) as v(id, jenis_lama, jenis_baru)
where p.id = v.id
  and p.jenis_id = (select j.id from public.jenis_pohon j where j.nama = v.jenis_lama)
  and exists (select 1 from public.jenis_pohon j where j.nama = v.jenis_baru);

-- ---------------------------------------------------------------------
-- 4. HAPUS JENIS LAMA YANG TIDAK DIPAKAI LAGI (hanya yang tidak dipakai pohon mana pun)
-- ---------------------------------------------------------------------
delete from public.jenis_pohon j
where j.nama in ('Trembesi', 'Tanjung', 'Bungur', 'Kiara payung', 'Sawo kecik', 'Johar')
  and not exists (select 1 from public.pohon p where p.jenis_id = j.id);
