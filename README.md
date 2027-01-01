# Explore Titan

Buka `index.html` di browser. Bisa tanpa internet.

## Kontrol
- Joystick atau tombol panah: jalan
- Tahan **Shift** sambil bergerak untuk berlari. Atau ketuk **Lari** di dekat joystick untuk mengaktifkan mode lari. Ketuk lagi untuk kembali berjalan.
- Geser layar: putar kamera
- Ketuk peta mini di kiri atas untuk membuka denah lantai dasar. Garis putus-putus menunjukkan jalan ke teater.
- Tombol ikon atau spasi: loncat
- Ketuk ikon penari untuk membuka roda emote. Pilih Joged Jawa, Disco, Shuffle, Robot, Hip Hop, Dab, Koplo, atau Wave.
- Ketuk ikon penari lagi untuk mengganti tarian. Tekan **Berhenti** di tengah roda, jalan, loncat, atau serang untuk berhenti.
- Ketuk di luar roda atau tekan Esc untuk menutup tanpa mengubah tarian. Saat roda terbuka, tombol panah memilih tarian dan Enter memulainya.
- Tombol ikon tinju: pukul atau tendang NPC

## Buat Karakter
Pilih salah satu dari enam preset di menu awal, lalu sesuaikan penampilan sebelum menekan **Play**. Nama pemain boleh dikosongkan untuk memakai nama preset.

- **Wajah** menawarkan tiga wajah asli dan tiga wajah piksel. Untuk memakai foto JPG, PNG, atau WebP, tekan **Unggah foto**, geser gambar, sesuaikan pembesaran, lalu tekan **Pakai foto**. Tombol **Potong ulang** membuka foto asli dengan posisi terakhir. **Hapus** mengembalikan wajah bawaan yang dipilih.
- **Rambut** menyediakan Klasik, Cepak, Jambul, Bob, Cepol, dan Botak. Pilih warna di bawah daftar gaya.
- **Baju** menyediakan kaus Titan, Kantor, Safari, Renang, Jaket, dan Polos. Warna baju bisa diganti kecuali untuk Renang.
- **Tubuh** mengatur tinggi 145–195 cm dan warna kulit. Warna kulit juga berlaku pada wajah piksel. Foto tetap memakai warna aslinya.
- Geser model atau gunakan tombol kiri dan kanan di sampingnya untuk memutar. Ikon kaca pembesar beralih antara tampilan wajah dan seluruh tubuh. Tombol dadu mengacak penampilan, sedangkan tombol panah melingkar mengembalikan preset terakhir.

Foto diproses di browser dan tidak dikirim ke server. Foto dan perubahan karakter hanya berlaku sampai halaman dimuat ulang atau ditutup.

## Karakter dan NPC
Karakter menghadap kamera saat mulai menari. Geser layar untuk melihat gerakan dari sudut lain.

Ketuk pengunjung atau satpam untuk menyapa. Pengunjung akan berhenti sebentar dan menghadap pemain.

## Menuju Titan Theater
Dari posisi awal, jalan ke kanan sampai karpet merah. Masuk lewat pintu kaca tengah di antara dua toilet. Pintu terbuka otomatis. Ikuti tangga dan lorong tengah di antara empat baris kursi sampai ke panggung.

## Konser Titan Theater
Penyanyi, gitaris, dan drummer tampil bersama dua penari dari karakter bawaan. Musik instrumental terdengar saat mendekati teater. Ikon pengeras suara membisukan atau menyalakan musik tanpa mengubah tempo tarian.

Di dalam teater, tekan **Tonton** untuk melihat seluruh panggung. Tekan **Kembali**, geser kamera, atau mulai berjalan untuk melanjutkan eksplorasi.

## Fire Drill
Pilih **Fire Drill** di menu awal untuk langsung ke lantai 11. Saat menjelajah, naik lift ke lantai 11 lalu tekan **Fire Drill** di kanan atas atau dekati dan ketuk pintu merah di ujung ruang kerja.

- Tekan **Mulai**. Petugas berhelm kuning turun dan berbelok otomatis. Garis kuning menunjukkan jalurmu.
- Gunakan **← / →**, **A / D**, tombol di layar, atau geser layar ke samping untuk melewati celah. Tahan tombol untuk berpindah beberapa jalur.
- Hindari orang yang diam maupun yang berjalan ke samping. Sekali bertabrakan, permainan berakhir.
- Skor bertambah 10 poin per detik. Makin tinggi skor, makin cepat laju dan makin padat tangga. Setelah lantai dasar, permainan berlanjut dari lantai 11 tanpa mengulang skor. Rekor tersimpan di browser.
- Tekan **P** atau tombol jeda untuk berhenti sejenak. Tekan **×** untuk kembali ke ruang kerja.

## Isi
- `index.html`, `css/style.css`: tampilan
- `js/game.js`: dunia, kontrol, gerak, dan kamera
- `js/builder.js`, `js/studio-art.js`, dan `css/builder.css` untuk editor karakter dan pemotongan foto
- `js/avatar.js`: model karakter, kostum, dan gerakan sendi
- `js/emotes.js`: roda pilihan dan animasi tarian
- `js/fire-drill.js`, `js/fire-drill-art.js`, `css/fire-drill.css` dan `assets/fire.svg` untuk permainan Fire Drill
- `js/npc.js`: pengunjung dan satpam
- `js/ground-floor.js`: tata ruang lobi, tangga, lift, dan teater
- `js/concert.js` dan `assets/titan-groove.mp3` memuat animasi panggung dan musik orisinal 120 BPM
- `js/map.js`: peta mini dan denah lantai dasar
- `lib/`: Three.js r128
- `assets/ival_face.jpg`, `assets/amru_face.jpg`, `assets/rizky_face.jpg`: tekstur wajah karakter
- `js/offline-faces.js` memuat salinan ketiga tekstur saat halaman dibuka lewat `file://`. Setelah mengganti foto bawaan, jalankan `node scripts/offline-faces.cjs` dari folder proyek untuk memperbarui salinan.
- `assets/`: sprite 2D versi awal (tidak dipakai game 3D)

## Main di HP
Upload seluruh folder ke hosting statis (Netlify, GitHub Pages, dan sejenisnya), lalu buka link-nya.

## Baru
- Editor karakter 3D dengan preset dan foto wajah
- Pintu kaca otomatis, lift ke lantai 11
- Tangga ke ruang kerja lantai 2, Titan Theater, jalan turun melewati gate
- Home pixel, wajah karakter baru, dan tombol pukul/tendang NPC

## Senjata
Satu katana dan satu pistol air muncul di tempat acak (cincin kuning). Dekati untuk mengambil. Katana punya empat jurus berantai: ketuk terus tombol serang. Tombol panah bolak-balik muncul untuk ganti senjata.
