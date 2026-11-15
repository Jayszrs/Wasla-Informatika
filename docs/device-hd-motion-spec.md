# Perbaikan mockup perangkat dan pencarian layanan

## Tujuan dan tampilan awal

Pengunjung Wasla Informatika perlu melihat website nyata di laptop dan HP, lalu memutar mockup tanpa membuka tautan secara tidak sengaja. Laptop menjadi objek utama, HP menjadi pendamping. Posisi diam harus terbaca dan setiap perangkat memiliki celah fisik dari mesh lainnya.

## Gerak dan runtime

Gunakan Three.js yang sudah tersedia dan satu konteks GPU bersama. Susunan pasangan dihitung dari batas geometri aktual. Seluruh pasangan berputar sebagai satu kelompok sehingga jaraknya tetap.

Urutan: tampilkan fallback HTML, decode gambar, render perangkat, terima input. Drag horizontal memutar kelompok; setelah dilepas sudut berhenti pada pilihan pengguna. Sentuhan vertikal tetap menggulir halaman. Tap membuka tujuan asli, panah keyboard memutar, Home/Escape mengembalikan posisi awal. Capture pointer dimulai pada sentuhan awal. Gesture vertikal dan pembatalan pointer mengakhiri drag tanpa menahan scroll.

Reduced motion mempertahankan tampilan statis dan input langsung; hover dan rotasi akibat scroll dinonaktifkan. Interaksi manual tetap tersedia. Pergantian tab, resize, route, dan unmount membersihkan state serta resource scene.

## Ketajaman

Perhalus sudut mesh dan bevel. Gunakan kualitas gambar layar tinggi dan anisotropy untuk sudut miring. Raster canvas sampai DPR 2 di desktop dan DPR 3 di ponsel, dengan batas empat juta piksel, tanpa render loop saat diam atau di luar viewport. Gambar tetap dibatasi resolusi sumber; tidak di-upscale secara generatif. Fallback disembunyikan saat model siap agar dua susunan perangkat tidak terlihat bersamaan ketika transisi.

## Bukti penerimaan

- Screenshot desktop, mobile retina, reduced motion, dan beberapa sudut rotasi.
- Sentuhan CDP: horizontal drag, drag berulang, pembatalan, scroll vertikal, tap sesudah drag, dan tidak berpindah halaman saat drag.
- Celah geometri, resolusi canvas/tekstur, satu konteks GPU, dan pergantian route.
- Metadata, konten terlihat, tautan layanan website/software, canonical, hreflang, sitemap, dan JSON-LD tanpa JavaScript.
- TypeScript, lint, build produksi, dan tes relevan.

Sentuhan diuji melalui emulasi browser; pengujian perangkat fisik tidak diklaim.
