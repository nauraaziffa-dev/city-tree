-- =====================================================================
-- DATA AWAL: 13 jenis pohon, 13 pohon (kawasan contoh Taman Kota D), riwayat contoh
-- Cara pakai: JALANKAN SETELAH 01-skema.sql dan 02-pembaruan-alur-laporan.sql
--   Supabase > SQL Editor > New query > tempel semua > Run
-- Aman dijalankan ulang: data yang sudah ada tidak ditimpa dan tidak digandakan.
--
-- CATATAN PENTING
-- * Isi jenis_pohon (asal, ciri, kegunaan, perawatan, manfaat) adalah informasi
--   umum botani. Verifikasi ulang ke sumber terpercaya sebelum dipamerkan.
-- * Data per pohon (koordinat, usia, daya resapan, kesehatan, status, jadwal, riwayat)
--   adalah DATA CONTOH untuk demo. Ganti dengan hasil survei lapangan lewat dashboard.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. JENIS POHON (13 jenis, semuanya berbeda)
-- ---------------------------------------------------------------------
insert into public.jenis_pohon
  (nama, nama_latin, asal, ciri, kegunaan, perawatan, manfaat_lingkungan, bentuk_tajuk)
select v.* from (values
('Mahoni', 'Swietenia mahagoni',
 'Kepulauan Karibia, antara lain Kuba, Jamaika, dan Hispaniola. Didatangkan ke Jawa pada masa kolonial dan kini umum ditanam sebagai peneduh jalan.',
 'Tinggi sekitar 15-25 m. Batang lurus berkulit cokelat keabuan dengan alur dangkal. Daun majemuk menyirip genap, hijau mengilap. Buah berupa kapsul cokelat yang pecah menjadi lima bagian dan melepaskan biji bersayap.',
 'Kayunya padat, berwarna merah kecokelatan, dan termasuk kayu mebel bernilai tinggi. Bijinya dipakai dalam pengobatan tradisional, tetapi khasiat dan takarannya belum baku sehingga tidak dianjurkan dikonsumsi tanpa saran tenaga kesehatan.',
 'Pangkas cabang kering dan dahan yang menjuntai ke jalan secara berkala. Bersihkan buah dan biji yang jatuh karena mengotori trotoar. Periksa pangkal batang dari tanda busuk atau jamur.',
 'Tajuk rimbun relatif sepanjang tahun sehingga keteduhannya stabil. Sejumlah penelitian menunjukkan daunnya mampu menjerap partikel timbal dari asap kendaraan, sehingga sering dipilih untuk jalur berlalu lintas padat.',
 'bulat'),
('Asam jawa', 'Tamarindus indica',
 'Afrika tropis, lalu menyebar sejak lama ke Asia Selatan dan Asia Tenggara. Kata jawa pada namanya tidak berarti asalnya dari Pulau Jawa.',
 'Tinggi 12-25 m dengan batang besar berkulit kasar dan bercelah. Daun majemuk dengan puluhan anak daun kecil yang tersusun rapi. Buah berupa polong cokelat berdaging asam-manis yang membungkus biji keras.',
 'Daging buahnya dipakai sebagai bumbu masak, bahan jamu seperti kunyit asam, serta minuman dan manisan. Kayunya keras dan awet untuk perabot dan arang.',
 'Periksa dahan tua yang berongga atau lapuk karena dapat patah tiba-tiba. Sapu buah matang yang jatuh agar jalan di bawahnya tidak licin.',
 'Tajuk yang padat menahan terik matahari dan debu sehingga trotoar di bawahnya terasa lebih sejuk. Bunga dan buahnya menjadi sumber makanan bagi lebah dan burung.',
 'bulat'),
('Trembesi', 'Samanea saman',
 'Amerika tropis, dari Meksiko hingga bagian utara Amerika Selatan. Telah lama ditanam di Indonesia sebagai pohon peneduh.',
 'Tinggi 15-25 m dengan tajuk sangat lebar berbentuk payung yang dapat melebihi 20 m. Daun majemuk menyirip ganda yang menguncup saat malam dan saat mendung. Bunga berupa jumbai merah muda, buah berupa polong cokelat kehitaman.',
 'Kayunya, yang dikenal sebagai kayu suar, dipakai untuk ukiran, mebel, dan kerajinan. Polongnya yang manis dimanfaatkan sebagai pakan ternak.',
 'Butuh ruang tumbuh luas karena akar yang menyebar dapat mengangkat paving dan trotoar. Dahan besar dipangkas hati-hati oleh tim terlatih agar tajuk tetap seimbang.',
 'Tajuk yang sangat luas menaungi area besar dan menurunkan suhu di bawahnya. Sebagai tanaman polong, akarnya bersimbiosis dengan bakteri pengikat nitrogen yang ikut menyuburkan tanah sekitar.',
 'payung'),
('Beringin', 'Ficus benjamina',
 'Asia Selatan dan Asia Tenggara hingga Australia bagian utara.',
 'Tinggi 15-30 m dengan cabang menjuntai dan akar udara yang turun dari dahan. Daun kecil, licin, berujung meruncing. Buah kecil berwarna merah hingga jingga bergerombol di ketiak daun.',
 'Dalam budaya Jawa, beringin dimaknai sebagai simbol pengayoman, misalnya ringin kurung di Alun-Alun Utara Yogyakarta. Banyak ditanam sebagai pohon peneduh dan penanda tempat.',
 'Kendalikan akar udara dan akar tunjang yang tumbuh dekat bangunan atau saluran. Getahnya dapat mengiritasi kulit sehingga petugas sebaiknya memakai sarung tangan saat memangkas.',
 'Buahnya menjadi pakan burung dan satwa kecil, sehingga pohon ini mengundang keanekaragaman hayati ke tengah kota. Tajuknya yang rapat dan lebar memberi naungan yang sejuk.',
 'melebar'),
('Angsana', 'Pterocarpus indicus',
 'Asia Tenggara hingga Pasifik, termasuk Indonesia.',
 'Tinggi sekitar 15-30 m dengan tajuk melebar. Daun majemuk menyirip ganjil. Bunga kuning harum yang mekar serempak dalam waktu singkat, buah berupa polong bulat pipih bersayap.',
 'Kayunya, dikenal sebagai linggua, berserat indah dan dipakai untuk mebel serta ukiran. Getahnya yang berwarna merah secara tradisional dimanfaatkan sebagai pewarna.',
 'Rentan penyakit layu akibat jamur Fusarium, sehingga daun yang menguning mendadak dan ranting yang mengering perlu segera dilaporkan. Cabang rapuh dipangkas sebelum musim hujan dan angin kencang.',
 'Bunganya yang harum dan mekar serempak menjadi sumber nektar bagi lebah dan serangga penyerbuk lain. Daun yang gugur menjadi serasah yang kembali menutup dan memperkaya tanah di bawahnya.',
 'melebar'),
('Tanjung', 'Mimusops elengi',
 'Asia Selatan dan Asia Tenggara, termasuk Indonesia.',
 'Tinggi 10-20 m dengan tajuk rapat dan membulat. Daun tebal, hijau tua, mengilap. Bunga kecil berwarna putih krem dan harum, buah lonjong kecil berwarna jingga kemerahan saat matang.',
 'Bunganya yang harum dirangkai sebagai hiasan dan wewangian tradisional. Kulit batang, bunga, dan buahnya juga dikenal dalam pengobatan tradisional di Asia Selatan. Kayunya keras.',
 'Pertumbuhannya relatif lambat sehingga pemangkasan cukup ringan, sebatas merapikan ranting kering dan bagian yang mengganggu pejalan kaki. Sapu bunga dan buah yang gugur agar tidak mengotori jalan.',
 'Daun yang tebal dan tajuk yang padat membantu menahan debu serta meredam sebagian kebisingan jalan. Buahnya yang matang dimakan burung dan tupai.',
 'bulat'),
('Ketapang', 'Terminalia catappa',
 'Wilayah pesisir Asia tropis dan Kepulauan Pasifik.',
 'Tinggi 10-25 m. Cabang tumbuh mendatar dan bertingkat sehingga tajuknya tampak berlapis. Daun besar berbentuk bulat telur terbalik dan berubah merah atau kuning sebelum gugur. Buah lonjong pipih berserat dengan biji di dalamnya.',
 'Bijinya, yang dikenal sebagai kenari ketapang, dapat dimakan setelah buahnya dikupas. Daun keringnya dipakai penghobi ikan hias untuk memberi tanin pada air akuarium.',
 'Menggugurkan daun secara bergantian sehingga lantai di bawahnya perlu disapu rutin. Cabang mendatar yang rendah dipangkas agar tidak menghalangi pejalan kaki dan kendaraan.',
 'Tajuk berlapis menyaring cahaya matahari dan memberi naungan lebar. Karena tahan angin dan cukup toleran terhadap tanah berpasir atau kurang subur, pohon ini cocok untuk lokasi yang kurang ideal.',
 'melebar'),
('Bungur', 'Lagerstroemia speciosa',
 'Asia Selatan dan Asia Tenggara tropis.',
 'Tinggi 10-20 m. Daun besar berwarna hijau tua yang menguning atau memerah sebelum rontok di musim kemarau. Bunga bergerombol berwarna ungu muda hingga merah muda yang mekar bergantian dalam satu tandan, buah berupa kapsul bulat berkayu.',
 'Daunnya dikenal dalam pengobatan tradisional dengan nama banaba dan banyak diteliti, tetapi bukan pengganti obat dari dokter. Kayunya kuat dan dipakai sebagai bahan bangunan ringan.',
 'Pangkas ranting kering setelah masa berbunga. Jadwalkan pembersihan bunga layu dan daun gugur saat musim kemarau.',
 'Bunganya yang cerah dan mekar lama menarik lebah serta kupu-kupu, sekaligus mempercantik koridor jalan. Tajuknya yang terbuka membiarkan sebagian cahaya lolos sehingga cocok di sisi bangunan.',
 'bulat'),
('Kiara payung', 'Filicium decipiens',
 'India bagian selatan dan Sri Lanka.',
 'Tinggi 8-15 m dengan tajuk padat berbentuk payung. Daun majemuk dengan tangkai bersayap sehingga tampak seperti daun pakis, berwarna hijau tua mengilap. Buah kecil berwarna ungu kehitaman.',
 'Hampir seluruhnya dimanfaatkan sebagai tanaman hias dan peneduh di taman, median jalan, dan halaman gedung.',
 'Pertumbuhannya lambat dan bentuk tajuknya sudah rapi, sehingga cukup dirapikan sesekali. Periksa daun dari hama penghisap seperti kutu putih.',
 'Daun yang rapat sepanjang tahun menghasilkan naungan teduh yang stabil dan menahan debu. Ukurannya yang sedang membuatnya sesuai untuk ruang tanam yang terbatas.',
 'payung'),
('Glodogan tiang', 'Polyalthia longifolia',
 'India dan Sri Lanka.',
 'Tinggi 8-12 m dengan batang lurus dan cabang yang tumbuh ke bawah serta merapat, membentuk tajuk sempit seperti tiang. Daun panjang, hijau mengilap, bertepi bergelombang. Buah kecil bergerombol berwarna ungu kehitaman.',
 'Kegunaan utamanya sebagai tanaman hias dan penanda garis jalan atau halaman karena bentuknya yang tegak dan rapi.',
 'Pangkas ujung batang yang terlalu tinggi dan mendekati kabel. Jangan memotong pucuk utama tanpa alasan kuat karena bentuk khasnya dapat rusak.',
 'Tajuknya yang sempit cocok untuk jalur hijau sempit dan area dengan ruang terbatas. Daun yang rapat membantu menahan debu dan meredam sebagian suara kendaraan.',
 'kerucut'),
('Flamboyan', 'Delonix regia',
 'Madagaskar; di habitat aslinya tergolong terancam punah. Kini ditanam luas di daerah tropis.',
 'Tinggi 8-15 m dengan tajuk melebar seperti payung. Daun majemuk menyirip ganda berwarna hijau muda. Bunga merah-jingga mencolok yang mekar serempak, buah berupa polong panjang berwarna cokelat tua.',
 'Terutama ditanam sebagai pohon hias karena bunganya. Polong keringnya kadang dijadikan bahan kerajinan.',
 'Dahannya relatif rapuh dan akarnya dangkal sehingga mudah tumbang saat angin kencang. Periksa dahan lapuk dan kondisi pangkal batang secara teratur, terutama sebelum musim hujan.',
 'Bunga merahnya menyediakan nektar bagi lebah dan burung pemakan nektar. Tajuk yang lebar memberi naungan ringan di bawahnya.',
 'payung'),
('Sawo kecik', 'Manilkara kauki',
 'Asia Tenggara, termasuk Indonesia, hingga Asia Selatan dan Australia bagian utara.',
 'Tinggi 15-25 m dengan tajuk rapat dan batang berkulit gelap bercelah. Daun tunggal mengilap yang tersusun mengumpul di ujung ranting. Buah kecil lonjong berwarna kuning hingga cokelat dan berasa manis saat matang.',
 'Kayunya sangat keras, padat, dan awet sehingga dipakai untuk tiang, perkakas, dan ukiran. Dalam budaya Jawa, namanya dimaknai sarwo becik (serba baik) dan pohon ini banyak ditanam di lingkungan Keraton. Buah yang matang dapat dimakan.',
 'Pertumbuhannya sangat lambat sehingga hampir tidak memerlukan pemangkasan besar. Cukup bersihkan ranting kering dan pastikan area pangkal batang tidak tertutup beton atau paving.',
 'Tajuk rindang dan umur yang panjang menjadikannya penyimpan karbon jangka panjang. Buahnya yang manis menjadi pakan burung dan kelelawar buah.',
 'bulat'),
('Johar', 'Senna siamea',
 'Asia Selatan dan Asia Tenggara.',
 'Tinggi 10-20 m dengan batang lurus, tajuk melebar dan rimbun. Daun majemuk menyirip genap dengan anak daun bulat memanjang. Bunga kuning cerah bergerombol tegak, buah berupa polong pipih memanjang.',
 'Kayunya keras dan kuat, dipakai untuk bahan bangunan, perabot, dan kayu bakar. Pucuk mudanya dimakan di beberapa daerah setelah diolah, tetapi pengolahan yang kurang tepat dapat menimbulkan keluhan pencernaan sehingga tidak dianjurkan dimakan sembarangan.',
 'Tumbuh cepat sehingga perlu dipangkas rutin agar tajuk tidak terlalu berat. Dahannya dapat patah saat angin kencang, terutama pada pohon dengan tajuk yang tidak seimbang.',
 'Tahan kekeringan dan mudah tumbuh di lahan kurang ideal, sehingga sering dipilih untuk penghijauan cepat. Bunga kuningnya menyediakan serbuk sari bagi serangga penyerbuk.',
 'melebar')
) as v(nama, nama_latin, asal, ciri, kegunaan, perawatan, manfaat_lingkungan, bentuk_tajuk)
where not exists (select 1 from public.jenis_pohon j where j.nama = v.nama);

-- ---------------------------------------------------------------------
-- 2. POHON (13 pohon: 8 di dalam taman, 5 di jalan sekitar taman)
--    Koordinat, usia, daya resapan (liter/hari), kesehatan, status, dan jadwal
--    pangkas adalah DATA CONTOH.
-- ---------------------------------------------------------------------
insert into public.pohon
  (id, jenis_id, kawasan, lokasi_tipe, lat, lng, usia,
   resapan_tingkat, resapan_liter, jadwal_pangkas, kesehatan, status)
select v.id,
       (select j.id from public.jenis_pohon j where j.nama = v.jenis),
       'Taman Kota D', v.lokasi, v.lat, v.lng, v.usia,
       v.resapan, v.liter, v.jadwal::date, v.kesehatan, v.status
from (values
('PH-YOG-001', 'Asam jawa',      'jalan', -7.72105, 110.3609, 60, 'sedang', 200, '2027-02-10', 82, 'aman'),
('PH-YOG-002', 'Trembesi',       'taman', -7.7215, 110.3606, 45, 'tinggi', 420, '2027-03-15', 90, 'aman'),
('PH-YOG-003', 'Beringin',       'taman', -7.7219, 110.3612, 55, 'tinggi', 380, '2027-04-12', 88, 'aman'),
('PH-YOG-004', 'Angsana',        'jalan', -7.7225, 110.3609, 40, 'sedang', 240, '2026-12-08', 58, 'perhatian'),
('PH-YOG-005', 'Tanjung',        'taman', -7.72205, 110.36065, 30, 'sedang', 180, '2027-05-10', 92, 'aman'),
('PH-YOG-006', 'Ketapang',       'taman', -7.72145, 110.36115, 35, 'sedang', 220, '2027-02-24', 79, 'aman'),
('PH-YOG-007', 'Bungur',         'jalan', -7.72174, 110.36175, 25, 'sedang', 140, '2027-06-07', 85, 'aman'),
('PH-YOG-008', 'Kiara payung',   'jalan', -7.72174, 110.36005, 20, 'rendah',  90, '2027-07-05', 91, 'aman'),
('PH-YOG-009', 'Glodogan tiang', 'taman', -7.72215, 110.361, 18, 'rendah',  60, '2026-12-15', 64, 'perhatian'),
('PH-YOG-010', 'Flamboyan',      'taman', -7.7216, 110.36135, 28, 'sedang', 230, '2026-12-03', 34, 'kritis'),
('PH-YOG-011', 'Sawo kecik',     'taman', -7.72185, 110.3604, 70, 'sedang', 160, '2027-08-09', 95, 'aman'),
('PH-YOG-012', 'Johar',          'jalan', -7.7211, 110.3617, 32, 'sedang', 170, '2027-01-18', 61, 'perhatian'),
('PH-YOG-042', 'Mahoni',         'taman', -7.72174, 110.3609, 50, 'tinggi', 300, '2027-01-25', 87, 'aman')
) as v(id, jenis, lokasi, lat, lng, usia, resapan, liter, jadwal, kesehatan, status)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 3. RIWAYAT PEMELIHARAAN CONTOH (sumber: manual)
-- ---------------------------------------------------------------------
insert into public.riwayat_pohon (pohon_id, tanggal, keterangan, oleh, jenis_pekerjaan, sumber)
select v.pohon_id, v.tanggal::date, v.keterangan, v.oleh, v.jenis, 'manual'
from (values
('PH-YOG-042', '2026-03-03', 'Pemeriksaan batang dan kondisi daun, tidak ditemukan kerusakan berarti.', 'Tim Survei & Perawatan', 'Pemeriksaan kesehatan'),
('PH-YOG-042', '2026-07-14', 'Pemangkasan cabang kering dan perapian tajuk.', 'Tim Pemangkasan A', 'Pemangkasan'),
('PH-YOG-001', '2026-02-17', 'Pemangkasan ranting yang menutupi lampu jalan.', 'Tim Pemangkasan B', 'Pemangkasan'),
('PH-YOG-002', '2026-04-21', 'Pemangkasan dahan besar yang menjuntai ke jalur pejalan kaki.', 'Tim Pemangkasan A', 'Pemangkasan'),
('PH-YOG-003', '2026-05-20', 'Perapian akar udara dan cabang yang rendah.', 'Tim Pemangkasan B', 'Pemangkasan'),
('PH-YOG-004', '2026-09-09', 'Pemeriksaan tajuk: ditemukan daun menguning dan ranting kering, dijadwalkan pemangkasan.', 'Tim Survei & Perawatan', 'Pemeriksaan kesehatan'),
('PH-YOG-010', '2026-10-05', 'Pemeriksaan batang: ditemukan dahan lapuk, dijadwalkan pemangkasan.', 'Tim Survei & Perawatan', 'Pemeriksaan kesehatan')
) as v(pohon_id, tanggal, keterangan, oleh, jenis)
where not exists (
  select 1 from public.riwayat_pohon r
  where r.pohon_id = v.pohon_id and r.tanggal = v.tanggal::date and r.keterangan = v.keterangan
);
