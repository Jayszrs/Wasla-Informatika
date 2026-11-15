# Mockup HD, sentuhan mobile, dan SEO website/software

## Perubahan

Laptop dan HP sekarang disusun dari bounding box mesh aktual, termasuk deck laptop dan tombol perangkat. Celah model pada pasangan yang diuji sebesar 0,220 unit. Pasangan berputar bersama, sehingga jarak fisik ini tetap pada sudut yang diizinkan. Fallback HTML disembunyikan segera setelah render siap untuk menghindari dua susunan perangkat terlihat bersamaan.

Geometri memakai bevel dan kurva yang lebih halus. Gambar layar memakai kualitas 90, pilihan ukuran responsif lebih besar, smoothing tinggi, serta anisotropy sampai 8. Raster dibatasi DPR 2 di desktop dan DPR 3 pada ponsel, maksimum empat juta piksel dan dimensi 3072 × 2048. Satu konteks GPU tetap digunakan dan scene tidak menjalankan loop terus-menerus saat diam. Detail gambar tetap mengikuti resolusi sumber asli.

Canvas menerima input sentuh langsung. Pointer capture dimulai pada sentuhan awal, arah gesture ditentukan sebelum rotasi, dan sentuhan vertikal tetap memakai scroll browser. Gesture yang dibatalkan membersihkan state. Drag tidak membuka link atau galeri; tap baru dan Enter tetap dapat membuka tujuan. Reduced motion menonaktifkan hover/rotasi akibat scroll dan mempertahankan rotasi manual langsung.

Judul/H1 beranda menjadi **Jasa Pembuatan Website & Software**. Halaman `/layanan/custom-software` diberi fokus **Jasa Pembuatan Software Custom di Jabodetabek**, dengan penjelasan kebutuhan, cakupan, proses, estimasi, dan tautan proyek. Halaman website, konsultasi IT, panduan, dan footer menghubungkan layanan tersebut. Deskripsi, gambar Open Graph, Service JSON-LD, terjemahan Inggris, serta tanggal pembaruan sitemap diselaraskan. Tidak ada klaim peringkat, review, atau angka bisnis yang ditambahkan.

## Verifikasi

- Build produksi dan TypeScript berhasil.
- Dua belas tes unit berhasil.
- Delapan belas tes browser relevan berhasil: delapan pemeriksaan HD/sentuhan, tiga interaksi perangkat, lima SEO, satu konteks GPU/persistensi canvas, dan satu pemulihan gambar galeri.
- Pengujian sentuh mengirim urutan CDP touchStart/touchMove/touchEnd atau touchCancel pada browser mobile, bukan sekadar event JavaScript buatan. Ini tetap emulasi, bukan pengujian perangkat fisik.
- Model DH OCC dan SPD diperiksa pada viewport 390 dan 1440 px, pada posisi awal serta sudut kiri/kanan. Native scroll, tap setelah drag, pembatalan, keyboard, dan reduced motion diperiksa. Sampel normal-motion juga diperiksa pada build produksi.
- SEO diperiksa dengan JavaScript dimatikan: canonical, robots, Open Graph, JSON-LD, konten terlihat, dan tautan internal. Versi Inggris, hreflang, sitemap, serta pemilihan layanan Custom Software di formulir konsultasi berhasil.
- ESLint selesai tanpa error; empat warning lama berada di `src/frontend/studio/workspace.tsx`.

Screenshot rangkaian sudut dan gesture berada di `.local/device-hd-review/`. Screenshot halaman software dan Open Graph berada di `.local/seo-review/`. Preview produksi lokal menggunakan `http://127.0.0.1:3001`.

## Penilaian motion

Gerak membantu pengunjung memeriksa tampilan produk nyata. Model dan teks tetap jelas saat diam. Perangkat tidak memiliki animasi berulang; drag dapat dihentikan dan diulang. Input keyboard, sentuh, dan reduced motion mempertahankan fungsi. Gate tampilan diam dan interaksi lulus berdasarkan screenshot serta pengujian browser; tidak ada klaim FPS pada perangkat fisik.

Review React mempertahankan konten SEO sebagai Server Components, pemuatan Three.js secara dinamis, input transien di luar state React, cleanup listener/resource, serta struktur heading dan link semantik.

## Rujukan teknis

- [Three.js Texture](https://threejs.org/docs/pages/Texture.html): pemilihan warna tekstur dan anisotropy untuk tampilan miring.
- [MDN touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action): koordinasi gesture aplikasi dengan pan/zoom browser.
- [Google SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide): judul deskriptif, konten yang membantu pengguna, dan tautan yang dapat ditelusuri.

Perubahan belum dipublikasikan ke hosting atau database produksi.
