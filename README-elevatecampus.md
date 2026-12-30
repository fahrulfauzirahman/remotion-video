# elevateCAMPUS — Template Remotion

Brand pertama di repo multi-brand `remotion-video`.
Struktur: `src/brands/elevatecampus/` (theme, characters, icons, layout, template).

## Composition

### ElevateCampus-NadiaLamaran (storyboard Nadia, 34 detik)

- ID: `ElevateCampus-NadiaLamaran` — file `src/brands/elevatecampus/nadia.tsx`
- 1080×1920, 30fps, **34 detik** persis storyboard (6 scene: 0–5, 5–10, 10–13, 13–19, 19–27, 27–34s)
- Karakter = **sprite hasil isolasi** dari ilustrasi user (`public/sprites/`), BUKAN gambar utuh:
  `nadia-sad.png`, `nadia-smile.png`, `stressed-boy.png`, `avatar-andi.png`, `avatar-sinta.png`, `avatar-raka.png`
  (dibuat sekali pakai `scripts/isolate-sprites.py` — polygon mask + feather)
- VO: `public/vo/nadia-34s.mp3` (script `scripts/nadia-vo.py`) — file TERPISAH,
  tidak menimpa `vo-full.mp3` template 87s
- Render: `gh workflow run render.yml --ref main -f composition=ElevateCampus-NadiaLamaran -f output=out/nadia-lamaran.mp4`

### ElevateCampus-Template (template 87 detik)
- Folder: `elevateCAMPUS/ElevateCampus-Template` di Studio
- Ukuran: 1080×1920 (9:16), 30fps
- Durasi: otomatis — hook 5s + aspek (9s × jumlah aspek) + catatan 6s (opsional) + penutup 6s.
  Default 3 aspek + catatan + penutup = **87 detik** (hook 8s + 3×19s + catatan 11s + penutup 11s) — di bawah batas 89s.

## Cara bikin video baru (tinggal isi props)

Edit `defaultElevateProps` di `src/brands/elevatecampus/template.tsx`,
atau render dengan props JSON dari GitHub Actions:

```bash
gh workflow run render.yml --ref main -f composition=ElevateCampus-Template -f output=out/elevatecampus.mp4
```

Yang bisa diganti lewat props:
- `hookEyebrow`, `hookTitle`, `hookCaption`
- `slots` — 3 jalur (label, nama, skin/hijab, warna baju, aksen)
- `aspects[]` — tiap aspek: judul, kartu+ikon per slot, caption per reveal, pose
- `note*` — scene catatan (opsional, `showNote: false` untuk menghilangkan)
- `summaryItems` (3 kata kunci) + `summaryTitle/Caption`
- `ctaText` / `ctaSubText` — **kosong = clean** (memang tidak dirender). Isi sendiri nanti.

Ikon yang tersedia: target, bulb, search, gear, chart, book, grad, rocket,
check, heart, calendar, money, users, compass, layers, star, question.

Karakter: SVG digambar pakai kode (bukan gambar AI) — pose `idle|happy|thinking|celebrate|point`,
ekspresi `happy|neutral|thinking|surprised`, opsi `gown` (toga) & `skin: "hijab"`.

## Warna (brandbook)

Semua token ada di `src/brands/elevatecampus/theme.ts`:
Red 500 `#C62828` (utama), Gold 500 `#FFB800`, Cream 200 `#FEFAF3`, Dark 500 `#21150F`.

## Render

Render utama lewat GitHub Actions (mesin lokal macOS lama tidak bisa render):
tab Actions → **Render Remotion Video** → Run workflow → composition `ElevateCampus-Template`.
Hasil MP4 di-download dari Artifacts run tersebut.

## Safe-zone Reels (WAJIB)

Konten dipadatkan di tengah. Jangan taruh elemen penting di:
- **Atas ~270px** — tertutup header IG Reels
- **Bawah ~430px** — tertutup caption IG, tombol Follow, progress bar
- **Kanan ~140px** — tertutup tombol Like/Comment/Share

Konstanta ada di `src/brands/elevatecampus/layout.tsx` (`SAFE`, `SAFE_BOTTOM_Y` = 1490).
Zona konten efektif: **y 270–1490, x 60–940** (kanvas 1080×1920).

## Font

**DM Sans** dari Google Fonts via `@remotion/google-fonts` — lihat `src/brands/elevatecampus/font.ts`.
Semua teks template memakai `FONT` dari file itu. Jangan pakai system-ui untuk brand ini.

## Voice-over (VO)

Template memakai VO Bahasa Indonesia agar narasi sinkron dengan caption:
suara `id-ID-GadisNeural` (edge-tts, rate -5% — santai ala cerita ke teman), digabung pakai ffmpeg.

- Audio jadi: `public/vo/vo-full.mp3` (87 detik, sinkron per-reveal @ 1.2/7.2/13.2s)
- Script: `scripts/generate-vo.py` — teks di script HARUS sama dengan
  caption di `defaultElevateProps` (template.tsx)
- Kontrol di props: `voSrc` (kosong `""` = tanpa VO)

Ganti naskahnya:

```bash
# 1) edit LINES di scripts/generate-vo.py (samakan dengan caption template)
/tmp/tts-venv/bin/python scripts/generate-vo.py
#    (kalau venv belum ada: python3 -m venv /tmp/tts-venv && /tmp/tts-venv/bin/pip install edge-tts)
# 2) commit public/vo/vo-full.mp3, lalu render via GitHub Actions seperti biasa
```

Ganti suara: ubah `VOICE` di script (contoh lain: `id-ID-ArdiNeural` — laki-laki).

## Sprite karakter (isolasi dari ilustrasi user)

Prinsipnya: **gambar utuh TIDAK pernah di-insert**. Yang dipakai adalah
karakter yang di-isolate (background & prop lain dibuang pakai polygon mask),
lalu sprite-nya yang dianimasikan.

- Sumber: `public/illustrations/` (5 gambar yang dikirim user)
- Hasil isolate: `public/sprites/` — `nadia-sad.png`, `nadia-smile.png`,
  `stressed-boy.png`, `avatar-andi.png`, `avatar-sinta.png`, `avatar-raka.png`
  (avatar = wajah lingkaran untuk kartu notifikasi)
- Script: `scripts/isolate-sprites.py` (`/tmp/tts-venv/bin/python scripts/isolate-sprites.py`)
- Catatan nama file sumber tertukar isinya: `desk-girl.png` isinya cowok berdiri,
  `thinking-boy.png` isinya cewek senyum di meja. Yang menentukan isi gambarnya.

Karakter SVG tetap dipakai di scene aspek template 87s (pose per reveal).
