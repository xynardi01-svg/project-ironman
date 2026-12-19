# Program 14 Minggu — Pemantau Lari & Pull-Up (PWA)

Aplikasi web offline untuk memantau program latihan 21 Des 2026 – 28 Mar 2027.
Data tersimpan di HP (localStorage). Tanpa server, tanpa login.

## Deploy ke GitHub Pages
1. Buat repo baru di GitHub (mis. `program-latihan`), public.
2. Upload SEMUA isi folder ini (index.html, style.css, app.js, plan.js, sw.js, manifest.webmanifest, folder icons).
3. Repo → Settings → Pages → Source: "Deploy from a branch", Branch: `main`, folder `/ (root)` → Save.
4. Tunggu ±1 menit, buka `https://USERNAME.github.io/program-latihan/`.

## Pasang jadi aplikasi di Android
- Chrome → buka link di atas → menu ⋮ → "Instal aplikasi" (atau "Tambahkan ke layar utama").
- Mau file .apk sungguhan: buka https://www.pwabuilder.com, tempel URL GitHub Pages, pilih Android → Download. Hasilnya paket APK/AAB.

## Update aplikasi
Ubah file, lalu naikkan `VERSION` di `sw.js` (mis. `pl14-v2`) supaya HP mengambil versi baru.

## Mengubah program
Semua angka latihan ada di `plan.js` (objek `W`, per minggu).
