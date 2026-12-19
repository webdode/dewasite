# Dewasite Web Design — www.dewasite.com

Website jasa pembuatan website **Dewasite Web Design** lengkap dengan portofolio 10 proyek yang bisa dicoba langsung (live preview desktop / tablet / ponsel).

Dibangun dengan **HTML + CSS + JavaScript murni** (tanpa build step), siap di-hosting di **GitHub + Cloudflare**.

## 📁 Struktur

Sama seperti website Anda yang lain: semua file website ada langsung di folder utama (root), siap di-push ke GitHub dan di-online-kan lewat Cloudflare.

```text
dewasite/
├── index.html             ← halaman utama (hero, layanan, portofolio, harga, FAQ, kontak)
├── 404.html
├── css/style.css
├── js/main.js             ← nomor WhatsApp diatur di sini (WA_NUMBER)
├── images/                ← og-image, ikon, thumbnail portofolio (WebP)
├── portfolio/<slug>/      ← salinan demo 10 website portofolio (noindex)
├── _headers               ← header keamanan & cache (Cloudflare)
├── robots.txt, sitemap.xml, llms.txt, site.webmanifest, favicon.*
├── CNAME                  ← www.dewasite.com (untuk GitHub Pages)
├── wrangler.jsonc         ← konfigurasi Cloudflare Workers (static assets)
├── .assetsignore          ← file yang tidak ikut online (tools, README, dll)
├── tools/                 ← skrip pembantu (salin demo, screenshot, gambar)
└── screenshots/           ← screenshot mentah PNG (lokal saja, di-.gitignore)
```

## ✏️ Yang perlu Anda sesuaikan

1. **Nomor WhatsApp** — saat ini `6281339545689`. Ganti di `js/main.js` (`WA_NUMBER`) **dan** cari-ganti `6281339545689` / `+62 813-3954-5689` di `index.html` & `llms.txt`.
2. **Email** — `hello@dewasite.com` (buat dulu via Cloudflare Email Routing, gratis).
3. **Harga paket** — bagian `<!-- PRICING -->` di `index.html` (Starter 1,5 jt · Bisnis 3,5 jt · Pro 7,5 jt).

## 🚀 Deploy: GitHub + Cloudflare (direkomendasikan)

1. **Push ke GitHub**
   ```bash
   cd dewasite
   git init && git add . && git commit -m "Dewasite Web Design"
   git branch -M main
   git remote add origin https://github.com/<username>/dewasite.git
   git push -u origin main
   ```
2. **Hubungkan ke Cloudflare** — Dashboard → *Workers & Pages* → *Create* → *Import a repository* → pilih repo `dewasite`.
   - Build command: *(kosongkan)*
   - Deploy command: `npx wrangler deploy`
   - Cloudflare membaca `wrangler.jsonc` dan meng-online-kan folder utama (kecuali yang ada di `.assetsignore`).
   Setiap `git push` ke `main` akan otomatis deploy ulang.
3. **Domain** — Worker `dewasite` → *Settings* → *Domains & Routes* → *Add* → *Custom domain* → `www.dewasite.com`.
   (Domain `dewasite.com` harus sudah memakai nameserver Cloudflare.)
4. **Redirect tanpa-www → www** — *dewasite.com* → *Rules* → *Redirect Rules* → template "Redirect from root to WWW"
   (`dewasite.com/*` → `https://www.dewasite.com/${1}`, 301). Pastikan ada DNS record proxied untuk `dewasite.com`
   (mis. `AAAA @ 100::`, Proxied).
5. **SEO** — daftarkan `https://www.dewasite.com/` di Google Search Console & kirim `sitemap.xml`.

> Alternatif Cloudflare Pages: *Create → Pages → Connect to Git*, tanpa build command, Build output directory: `/`.

### Alternatif: GitHub Pages
Settings → Pages → Source: **Deploy from a branch** → `main` / `(root)`. File `CNAME` sudah berisi `www.dewasite.com`; di Cloudflare DNS buat `CNAME www → <username>.github.io`.

## 🔄 Menambah / memperbarui portofolio

Project sumber berada di folder induk (`../bali-river-adventure`, dst).

```bash
python3 tools/prepare_demos.py     # salin ulang semua demo ke portfolio/ + perbaiki path + noindex
```

Untuk project baru: tambahkan slug di `SLUGS` (`tools/prepare_demos.py`), jalankan skrip, buat screenshot, lalu salin satu blok `<article class="work-card">` di `index.html` dan ubah isinya.

**Screenshot (macOS):**
```bash
swiftc -O tools/shot.swift -o /tmp/shot
# jobs.tsv: <path index.html> <TAB> <output.png> <TAB> <lebar> <TAB> <tinggi> <TAB> <jeda detik> [<TAB> <css tambahan>]
printf "portfolio/SLUG/index.html\tscreenshots/SLUG-desktop.png\t1440\t900\t5\n" >  /tmp/jobs.tsv
printf "portfolio/SLUG/index.html\tscreenshots/SLUG-mobile.png\t390\t844\t5\n"   >> /tmp/jobs.tsv
/tmp/shot /tmp/jobs.tsv
python3 tools/build_images.py screenshots
```
Bila teks hero tidak muncul di screenshot (animasi), tambahkan kolom CSS:
`*,*::before,*::after{transition-duration:0s!important;animation-duration:0s!important}.reveal{opacity:1!important}`

## ℹ️ Catatan demo portofolio
- Demo di `/portfolio/<slug>/` adalah salinan website klien; diberi `noindex` (meta + header `X-Robots-Tag`) agar tidak bersaing di Google dengan website asli klien (canonical tetap ke domain klien).
- Tombol kecil **"← Portofolio Dewasite"** muncul saat demo dibuka di tab sendiri (tidak muncul di dalam pratinjau).
- Form booking/WhatsApp di demo tetap terhubung ke kontak & Google Sheets asli klien.
