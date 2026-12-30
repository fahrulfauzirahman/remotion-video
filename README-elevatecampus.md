# elevateCAMPUS — Template Remotion

Brand pertama di repo multi-brand `remotion-video`.
Struktur: `src/brands/elevatecampus/` (theme, characters, icons, layout, template).

## Composition

- ID: `ElevateCampus-Template`
- Folder: `elevateCAMPUS/ElevateCampus-Template` di Studio
- Ukuran: 1080×1920 (9:16), 30fps
- Durasi: otomatis — hook 5s + aspek (9s × jumlah aspek) + catatan 6s (opsional) + penutup 6s.
  Default 3 aspek + catatan = 44 detik.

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
