#!/usr/bin/env python3
"""
Dewasite — siapkan salinan demo portofolio di portfolio/<slug>/

Yang dilakukan skrip ini (idempotent, aman dijalankan berulang):
1. Menyalin ulang setiap project dari folder sumber (default: ../<slug>) TANPA
   file internal (.git, dist, README, skrip build, Apps Script, CNAME, sitemap, dll).
2. Mengubah path root-absolute (mis. href="/css/style.css") menjadi relatif,
   supaya website klien tetap berfungsi walau di-host di sub-folder
   /portfolio/<slug>/ milik dewasite.com.
3. Menyisipkan <meta name="robots" content="noindex"> agar demo tidak dianggap
   konten duplikat oleh Google (website asli klien tetap yang diindeks).
4. Menambahkan tombol kecil "← Dewasite" (hanya tampil bila demo dibuka di tab
   sendiri, tidak tampil di dalam pratinjau iframe).

Pemakaian:
    python3 tools/prepare_demos.py               # sumber = folder induk repo
    python3 tools/prepare_demos.py /path/sumber  # sumber kustom
"""
import os, re, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
SRC = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.dirname(REPO)
DEST = os.path.join(REPO, "portfolio")

SLUGS = [
    "bali-river-adventure", "batlantas-kaos", "dewa-bike-tour-v2", "eka-mas-homestay",
    "gekko-tubing-bali", "gekko-tubing-bali-v2", "rivertubingbali", "suteja-wood-art",
    "toko-kasir-app", "waffleman",
]
EXCLUDES = [
    ".git", "dist", "node_modules", ".DS_Store", "*.md", "*.py", "scripts", "apps-script",
    "google-apps-script", "google-apps-script.js", "CNAME", "wrangler.jsonc", "wrangler.toml",
    "_headers", "_redirects", "BingSiteAuth.xml", "google*.html", "sitemap.xml", "robots.txt",
    "llms.txt", "tools", ".wrangler", ".assetsignore",
]

ATTR_RE = re.compile(r'(\s(?:src|href|action|poster|data-[\w-]+)\s*=\s*)(["\'])/(?!/)([^"\']*)\2', re.I)
SRCSET_RE = re.compile(r'(\ssrcset\s*=\s*)(["\'])([^"\']*)\2', re.I)
CSSURL_RE = re.compile(r'url\(\s*(["\']?)/(?!/)([^)"\']*)\1\s*\)', re.I)
ROBOTS_RE = re.compile(r'<meta[^>]+name=["\']robots["\'][^>]*>\s*', re.I)
MARK = "<!-- dewasite-demo -->"

BADGE = """%s
<style>#dws-badge{position:fixed;left:14px;bottom:14px;z-index:2147483646;display:none;align-items:center;gap:8px;padding:9px 14px 9px 10px;border-radius:999px;background:rgba(12,14,24,.88);color:#fff!important;font:600 13px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-decoration:none!important;box-shadow:0 8px 24px rgba(0,0,0,.25);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);letter-spacing:.01em}#dws-badge:hover{background:#4f46e5}#dws-badge b{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%%;background:linear-gradient(135deg,#6366f1,#22d3ee);font-size:12px}</style>
<a id="dws-badge" href="%s#portofolio" title="Kembali ke portofolio Dewasite Web Design"><b>D</b>&larr; Portofolio Dewasite</a>
<script>(function(){try{if(window.self===window.top){document.getElementById('dws-badge').style.display='inline-flex';}}catch(e){}})();</script>
"""


def rel_prefix(file_dir, root):
    rel = os.path.relpath(root, file_dir)
    return "" if rel == "." else rel.replace(os.sep, "/") + "/"


def fix_path(prefix, path):
    if path == "" or path.startswith("#"):
        return (prefix or "./") + path
    return prefix + path


def process_html(fp, root):
    t = open(fp, encoding="utf-8", errors="ignore").read()
    if MARK in t:
        return
    prefix = rel_prefix(os.path.dirname(fp), root)
    t = ATTR_RE.sub(lambda m: m.group(1) + m.group(2) + fix_path(prefix, m.group(3)) + m.group(2), t)

    def srcset(m):
        parts = []
        for c in m.group(3).split(","):
            c2 = c.strip()
            if c2.startswith("/") and not c2.startswith("//"):
                c2 = prefix + c2[1:]
            parts.append(c2)
        return m.group(1) + m.group(2) + ", ".join(parts) + m.group(2)

    t = SRCSET_RE.sub(srcset, t)
    t = CSSURL_RE.sub(lambda m: "url(" + m.group(1) + prefix + m.group(2) + m.group(1) + ")", t)
    t = ROBOTS_RE.sub("", t)
    head_tag = '<meta name="robots" content="noindex, follow">'
    t = re.sub(r"</head>", head_tag + "\n</head>", t, count=1, flags=re.I)
    back = rel_prefix(os.path.dirname(fp), os.path.dirname(os.path.dirname(root)))
    badge = BADGE % (MARK, back or "./")
    if re.search(r"</body>", t, re.I):
        t = re.sub(r"</body>", lambda _: badge + "</body>", t, count=1, flags=re.I)
    else:
        t += badge
    open(fp, "w", encoding="utf-8").write(t)


def process_css(fp, root):
    t = open(fp, encoding="utf-8", errors="ignore").read()
    prefix = rel_prefix(os.path.dirname(fp), root)
    t2 = CSSURL_RE.sub(lambda m: "url(" + m.group(1) + prefix + m.group(2) + m.group(1) + ")", t)
    if t2 != t:
        open(fp, "w", encoding="utf-8").write(t2)


def convert_images_to_webp(dst):
    """Konversi semua .jpg/.jpeg/.png di dalam demo menjadi .webp dan perbarui referensi lokal."""
    try:
        from PIL import Image
    except ImportError:
        return 0
    converted = {}
    for dp, _, fns in os.walk(dst):
        for f in fns:
            if f.lower().endswith((".jpg", ".jpeg", ".png")):
                fp = os.path.join(dp, f)
                im = Image.open(fp)
                if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
                    im = im.convert("RGBA")
                else:
                    im = im.convert("RGB")
                new_fp = os.path.splitext(fp)[0] + ".webp"
                if not os.path.exists(new_fp):
                    im.save(new_fp, "WEBP", quality=82, method=6)
                os.remove(fp)
                old_rel = os.path.relpath(fp, dst).replace(os.sep, "/")
                new_rel = os.path.relpath(new_fp, dst).replace(os.sep, "/")
                converted[old_rel] = new_rel
    if not converted:
        return 0
    pairs = sorted(converted.items(), key=lambda kv: -len(kv[0]))
    q_re = re.compile(r'(["\'])([^"\'\n]+?)\1|url\(([^)\n]+?)\)')
    for dp, _, fns in os.walk(dst):
        for f in fns:
            if not f.endswith((".html", ".css", ".js", ".webmanifest")):
                continue
            fp = os.path.join(dp, f)
            t = open(fp, encoding="utf-8", errors="ignore").read()
            orig = t
            for old_rel, new_rel in pairs:
                old_base, new_base = os.path.basename(old_rel), os.path.basename(new_rel)
                def repl(m):
                    if m.group(1):
                        q, val = m.group(1), m.group(2)
                        if val.startswith(("http://", "https://", "//")):
                            return m.group(0)
                        if old_rel in val:
                            val = val.replace(old_rel, new_rel)
                        elif "/" not in old_rel and (val == old_base or val.startswith(old_base + "?") or val.endswith("/" + old_base)):
                            val = val.replace(old_base, new_base)
                        return q + val + q
                    val = m.group(3)
                    if val.strip(" '\"").startswith(("http://", "https://", "//")):
                        return m.group(0)
                    if old_rel in val:
                        val = val.replace(old_rel, new_rel)
                    return "url(" + val + ")"
                t = q_re.sub(repl, t)
            if t != orig:
                t = re.sub(r'("src"\s*:\s*"[^"]+\.webp"[^}]*"type"\s*:\s*)"image/png"', r'\1"image/webp"', t)
                open(fp, "w", encoding="utf-8").write(t)
    return len(converted)


def main():
    os.makedirs(DEST, exist_ok=True)
    for slug in SLUGS:
        src = os.path.join(SRC, slug)
        dst = os.path.join(DEST, slug)
        if not os.path.isdir(src):
            print(f"!! lewati {slug}: folder sumber tidak ditemukan ({src})")
            continue
        cmd = ["rsync", "-a", "--delete"] + sum([["--exclude", e] for e in EXCLUDES], []) + [src + "/", dst + "/"]
        subprocess.run(cmd, check=True)
        n = 0
        for dp, dns, fns in os.walk(dst):
            for f in fns:
                fp = os.path.join(dp, f)
                if f.endswith(".html"):
                    process_html(fp, dst); n += 1
                elif f.endswith(".css"):
                    process_css(fp, dst)
        w = convert_images_to_webp(dst)
        print(f"OK {slug}: {n} halaman HTML, {w} gambar -> WebP")


if __name__ == "__main__":
    main()
