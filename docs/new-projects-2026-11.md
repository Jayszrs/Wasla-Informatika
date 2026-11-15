# Tambahan portofolio — 15 November 2026

Tujuh proyek ditambahkan ke CMS lokal dan alur inisialisasi database. Halaman detail memakai template portofolio yang sudah ada, termasuk mockup 3D laptop/ponsel, galeri yang bisa diperbesar, navigasi keyboard, metadata berbagi, serta versi Indonesia dan Inggris.

| Proyek | Halaman detail | Gambar |
| --- | --- | ---: |
| Danau Cipeucang | `/portofolio/danau-cipeucang` | 4 |
| ARKA — Kasir UMKM Cimuning | `/portofolio/arka-kasir-umkm` | 3 |
| E-Modul Cimuning Digital Hub | `/portofolio/e-modul-cimuning` | 4 |
| Profil RW 024 Cimuning | `/portofolio/rw-024-cimuning` | 4 |
| Profil RW 007 Cimuning | `/portofolio/rw-007-cimuning` | 4 |
| Surat Pengantar Digital Cimuning | `/portofolio/surat-pengantar-digital-cimuning` | 5 |
| DH Operation Command Center | `/portofolio/dh-operation-command-center` | 3 |

Daftar publik menjadi 14 proyek. Beranda menampilkan delapan proyek pilihan terbaru, berdasarkan waktu pembuatan dengan ID sebagai pembeda bila waktunya sama. Seluruh tujuh proyek baru muncul pada pilihan terbaru; proyek lama tetap tersedia di portofolio.

## Sumber dan batas dokumentasi

Semua 27 gambar merupakan capture browser dari situs yang diberikan pemilik. Aset WebP berukuran total 2.025.100 byte, disimpan di `public/images/projects/new/`. URL sumber, ukuran viewport, caption, dan waktu pengambilan tersedia di [manifest capture](evidence/new-project-captures.json).

- Danau Cipeucang: beranda, daya tarik, galeri, dan mobile. Status ilustrasi AI pada situs sumber dijelaskan dalam konten portofolio.
- ARKA: halaman distribusi APK, panduan pemasangan, dan mobile. Tidak mengklaim mendokumentasikan antarmuka aplikasi Android.
- E-Modul: sampul, dua bagian isi PDF, dan mobile. Dokumen asli memuat 56 halaman; tampilan desktop dapat memperlihatkan dua halaman sekaligus.
- RW 024 dan RW 007: beranda, pengurus atau panduan, galeri, dan mobile. Konten situs merupakan data demo; statistik dan identitas contoh tidak diklaim sebagai data warga terverifikasi.
- SPD: beranda, layanan, panduan, login warga, dan mobile. Capture error database sementara dibuang dan diambil ulang setelah sumber kembali normal. Dialog sambutan ditutup menggunakan kontrol situs.
- DH OCC: login, panduan pemulihan akun, dan mobile. Dashboard memerlukan autentikasi dan tidak ditampilkan. Tidak ada pengajuan surat, permintaan reset, atau pesan eksternal yang dikirim.

## Penyimpanan dan pemakaian

Konten sumber ada di `src/shared/data/website-projects.json`; terjemahannya ada di `src/shared/english-projects.ts`. Jalankan `npm run db:projects` untuk menambahkan proyek ke database yang dikonfigurasi. Skrip membuat backup lokal sebelum transaksi, hanya memasukkan slug yang belum ada, menggunakan ulang media berdasarkan URL, dan tidak menimpa edit CMS. Inisialisasi melalui `npm run db:migrate` juga memasukkan proyek yang belum tersedia.

Impor pertama menambah tujuh proyek. Impor kedua menambah nol proyek. Perbandingan dengan backup mengonfirmasi seluruh record proyek/media lama tetap sama. Database lokal juga memiliki empat konsep lama yang tidak dipublikasikan; konsep tersebut tidak dimasukkan ke hitungan 14 proyek publik.

`npm run capture:projects` mengambil ulang seluruh capture. Untuk subset, gunakan misalnya `npm run capture:projects -- --only=danau-cipeucang`. Pengambilan ulang memperbarui file lokal dan manifest; edit caption atau media CMS yang sudah ada tetap dikelola melalui Studio.

Perubahan belum diterapkan ke database atau deployment produksi. Pada lingkungan tujuan, kirim aset bersama kode dan jalankan impor menggunakan koneksi database lingkungan tersebut.

CMS memakai cache konten publik selama 300 detik. Impor CLI ke server yang sedang berjalan dapat membutuhkan hingga lima menit sebelum daftar lama diperbarui; perubahan melalui Studio menggunakan invalidasi cache aplikasi.

## Validasi

- TypeScript dan build produksi berhasil.
- ESLint selesai tanpa error; empat warning yang sudah ada berada di `src/frontend/studio/workspace.tsx`.
- Seluruh 12 tes unit berhasil.
- Seluruh 15 tes khusus proyek baru berhasil: tujuh detail pada dua ukuran layar (1440 dan 390 px), daftar 14 proyek, pilihan terbaru di beranda, filter komunitas, versi Inggris, dan sitemap.
- Tes pemulihan gambar galeri, drag mockup, serta rotasi tablet dan keyboard berhasil. Helper drag menunggu target stabil sebelum membaca koordinat dan memeriksa bahwa fase drag benar-benar aktif.
- Tes rute publik, metadata, filter, FAQ, dan navigasi konsultasi berhasil setelah acuan judul lama dan selector ambigu disesuaikan dengan UI saat ini. Total 19 tes browser yang relevan berhasil, termasuk pengujian ulang terarah.
- Screenshot hasil render 14 kombinasi proyek/viewport dan ringkasan pemeriksaan aset disimpan di `.local/new-project-review/`.
