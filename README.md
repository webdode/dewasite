# Dewasite Web Design — www.dewasite.com

Website jasa pembuatan website **Dewasite Web Design** lengkap dengan portofolio 10 proyek (pratinjau tampilan desktop & ponsel + tautan website live klien).

Dibangun dengan **HTML + CSS + JavaScript murni** (tanpa build step), total aset ~1,3 MB (seluruh foto WebP), di-hosting di **GitHub + Cloudflare Workers**.

## 📁 Struktur

```text
dewasite/
├── index.html             ← halaman utama (hero, layanan, portofolio, harga, FAQ, kontak)
├── 404.html
├── css/style.css
├── js/main.js             ← nomor WhatsApp diatur di sini (WA_NUMBER)
├── images/                ← logo, og-image, ikon, thumbnail portofolio (semua WebP)
├── _headers               ← header keamanan & cache (Cloudflare)
├── robots.txt, sitemap.xml, llms.txt, site.webmanifest, favicon.ico
├── CNAME                  ← www.dewasite.com
├── wrangler.jsonc         ← konfigurasi Cloudflare Workers (static assets)
├── .assetsignore          ← file yang tidak ikut online (tools, README, dll)
├── tools/                 ← skrip pembantu (screenshot & optimasi WebP)
└── screenshots/           ← screenshot sumber WebP (lokal saja, di-.gitignore)
```

## ✏️ Pengaturan utama

1. **Nomor WhatsApp** — `6285156611770` (diatur di `js/main.js`, `index.html`, dan `llms.txt`).
2. **Email** — `gatotmananta@gmail.com`.
3. **Harga paket** — bagian `<!-- PRICING -->` di `index.html`.

## 🚀 Deploy

Setiap `git push origin main` otomatis memicu build & deploy di Cloudflare Workers ke **https://www.dewasite.com/** (dengan redirect 301 otomatis dari `dewasite.com` → `www.dewasite.com`).

## 🔄 Menambah portofolio baru

1. Ambil screenshot desktop (`1440×900`) & mobile (`390×844`) dan jalankan `python3 tools/build_images.py screenshots` untuk menghasilkan thumbnail WebP di `images/portfolio/`.
2. Salin satu blok `<article class="work-card">` di `index.html` dan isi `data-slug`, `data-title`, dan (jika online) `data-live`.
3. `git add . && git commit -m "Tambah portofolio" && git push origin main`.
