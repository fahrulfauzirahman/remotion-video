# remotion-video

Project Remotion (React → video MP4). **Render dilakukan di GitHub Actions**,
hasilnya di-download sebagai Artifact. Lokal hanya untuk edit + preview.

## Setup lokal

```bash
npm install
npm run dev        # Remotion Studio (preview)
npm run render:ci  # render lokal ke out/video.mp4 (opsional)
```

> Catatan: di mesin dengan macOS lama (<15) CLI lokal bisa crash
> (`Bus error`). Itu sebabnya render utama lewat GitHub Actions (Ubuntu).

## Render via GitHub Actions

Workflow: `.github/workflows/render.yml` — **"Render Remotion Video"**

### Cara 1 — Manual (disarankan)

1. Push repo ke GitHub:
   ```bash
   git add -A && git commit -m "feat: initial remotion project + GH Actions render"
   git push -u origin main
   ```
2. Di GitHub: tab **Actions** → **Render Remotion Video** → **Run workflow**
3. Isi (semua opsional, sudah ada default):
   - `composition`: `MyComp`
   - `props`: kosong, atau JSON seperti `{"title":"Halo"}`
   - `output`: `out/video.mp4`
4. Selesai render → scroll ke bawah halaman run → **Artifacts** →
   `remotion-video-<run_number>` → download → di dalamnya ada `video.mp4`
   (artifact disimpan 30 hari).

### Cara 2 — Otomatis per branch

Push ke branch `render/**` akan langsung men-trigger render:

```bash
git push origin HEAD:render/my-video-v1
```

## Tambah video baru

1. Buat composition baru di `src/` (register di `src/Root.tsx`).
2. Commit + push.
3. Run workflow, isi `composition` dengan ID barunya.

Contoh render lokal:

```bash
npx remotion render MyComp out/video.mp4
npx remotion render MyComp out/video.mp4 --props='{"title":"Halo"}'
npx remotion compositions   # list semua composition ID
```

## License key (opsional)

Kalau butuh lisensi Remotion berbayar, simpan di GitHub:
**Settings → Secrets and variables → Actions → `REMOTION_LICENSE_KEY`**.
Workflow hanya mengirim `--license-key` kalau secret itu terisi.
Untuk pemakaian personal/Hobby tidak perlu.

## Struktur

```
src/
  index.ts        # entry, registerRoot
  Root.tsx        # daftar Composition
  Composition.tsx # contoh: MyComp (1280x720, 30fps, 5 dtk, props: title)
.github/workflows/render.yml
out/              # hasil render (gitignored)
```
