# Galau Pilih Jurusan Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Video Reels 34 detik (VO penuh + caption) tentang calon mahasiswa galau pilih jurusan, memakai karakter beku `CampusStudent`.

**Architecture:** Ekstrak komponen beku ke `src/campus-student.tsx` (tanpa mengubah nilainya), buat VO per kalimat dengan pola `scripts/nadia-vo.py`, lalu komposisi baru `src/galau-jurusan.tsx` dengan 5 segment waktu yang sinkron VO↔caption↔ekspresi.

**Tech Stack:** Remotion 4.0.552, React 19, TypeScript, edge-tts, ffmpeg, GitHub Actions render.

**Spec:** `docs/superpowers/specs/2026-12-31-galau-jurusan-design.md`

## Global Constraints

- Karakter dibekukan di tag `freeze-campus-student-2026-12-31` (commit `f3dba5b`) — jangan ubah nilai viewBox/pivot/ekspresi; hanya export.
- Karakter berdiri diam; kaki sudut selalu 0; hanya badan atas yang bergerak.
- 1020 frame @30fps (34s), 1080×1920; teks utama di safe-zone (hindari top 270px & bottom 430px kecuali caption bar yang memang di zona bawah-aman).
- Render hanya via GitHub Actions; lokal hanya lint/tsc/VO.

## Review Focus

- Pergantian pose hold→wave menggeser kaki >2px (regresi freeze) — diukur dari frame hasil render.
- Ekspresi hasil translate pusat alis meleset dari wajah (fitur mengambang di luar kepala).
- VO kalimat mana pun melebihi slot waktunya (atempo >1.6x) sehingga caption & VO tidak sinkron.
- Kartu/checklist adegan menutupi wajah karakter.
- Lambaian memutar seluruh lengan (bukan hanya forearm) sehingga bahu lepas.

---

### Task 1: Ekstrak komponen beku `CampusStudent`

**Files:**
- Create: `src/campus-student.tsx`
- Modify: `src/new-flat-campus.tsx` (hapus definisi lokal `DrawPaths`/`RigGroup`/`rot`/`CampusStudent`, import dari `./campus-student`)
- Test: `npm run lint` + render konfirmasi NewFlatCampus (Task 4)

**Interfaces:**
- Produces: `export const CampusStudent: React.FC<{pose: PoseName; expression: ExprName; waveAmp: number; nod: number; phase: number}>`, `export type PoseName = "hold" | "wave" | "step"`, `export type ExprName = keyof typeof EXPRESSIONS`.

- [ ] **Step 1:** Pindahkan blok `DrawPaths`, `RigGroup`, `rot`, `CampusStudent` dari `new-flat-campus.tsx` ke `src/campus-student.tsx` **persis sama nilainya** (salin, jangan ketik ulang). Tambahkan `export` pada `CampusStudent`, `PoseName`, `ExprName`. Import `POSES, POSE_FACES, EXPRESSIONS, RigNode, SvgPath` dari `./rig-data`. Tambahkan komentar header di file baru: `// BEKU di tag freeze-campus-student-2026-12-31 — jangan ubah nilai di bawah tanpa revisi eksplisit.`
- [ ] **Step 2:** Di `new-flat-campus.tsx`, hapus definisi lokal tersebut dan tambahkan `import { CampusStudent, type PoseName, type ExprName } from "./campus-student";`. Perkecil import rig-data sesuai yang masih dipakai file itu.
- [ ] **Step 3:** `npm run lint` → harus lulus (eslint + tsc bersih).
- [ ] **Step 4:** Commit `refactor: ekstrak CampusStudent beku ke campus-student.tsx`.

### Task 2: Voice-over galau-jurusan

**Files:**
- Create: `scripts/galau-vo.py`
- Create: `public/vo/galau-jurusan.mp3`

**Interfaces:**
- Produces: file audio 34.00s yang dipakai `<Audio src={staticFile("vo/galau-jurusan.mp3")}>`.

- [ ] **Step 1:** Salin struktur `scripts/nadia-vo.py` (edge-tts `id-ID-GadisNeural` rate −5%, retry 5x, normalisasi WAV 44.1kHz mono, atempo maks 1.60x, pad/trimsilence, concat `filter_complex`) ke `scripts/galau-vo.py` dengan LINES berikut (start, teks, slot):
  - (0.4, "Sebentar lagi lulus… tapi jurusannya masih belum tahu.", 5.1)
  - (6.0, "Lihat teman sudah pilih, kamu malah makin galau.", 4.6)
  - (13.4, "Bukan karena kamu nggak mampu. Kamu cuma belum sempat mempersiapkan.", 6.1)
  - (20.4, "Mulai dari yang kecil: kenali minatmu, cari tahu isi jurusannya, pelan-pelan.", 7.1)
  - (28.4, "Pelan-pelan ya. Kamu nggak sendirian.", 5.1)
  Total target 34.0s. Output `public/vo/galau-jurusan.mp3` (128k mono).
- [ ] **Step 2:** Jalankan dengan venv yang punya edge-tts (mis. `/tmp/tts-venv/bin/python`) → tidak ada peringatan atempo >1.60x.
- [ ] **Step 3:** `ffprobe` durasi = 34.00±0.05s. Commit script + mp3: `vo: generate VO galau-jurusan (34s)`.

### Task 3: Komposisi `GalauJurusan`

**Files:**
- Create: `src/galau-jurusan.tsx`
- Modify: `src/Root.tsx` (register `<GalauJurusanComposition/>` di luar folder brand)

**Interfaces:**
- Consumes: `CampusStudent, PoseName, ExprName` dari `src/campus-student.tsx`; `staticFile` + `Audio` dari `@remotion/media`/`remotion` (ikuti pola `nadia.tsx`).
- Produces: Composition `id="GalauJurusan"`, 1020 frame, 30fps, 1080×1920.

- [ ] **Step 1:** Tulis scene: latar gaya demo (langit gradasi, matahari, awan, gedung parallax, tanah+jalan, pohon) — boleh salin pola `Building`/`Tree`/`Cloud` dari `new-flat-campus.tsx`. Karakter di tengah bawah memakai box framing yang sama dengan demo (viewBox beku 929×619, box 1350×900, left −135, bottom 142). Judul kecil di atas (y≈280): "Lulus sebentar lagi…".
- [ ] **Step 2:** Segment waktu (frame @30fps) & ekspresi:
  - 0–180: pose `hold`, `thinking`, headTilt idle + nod kecil; caption kalimat 1.
  - 180–390: pose `hold`, `thinking` lalu `neutral` (≥300f); 3 kartu jurusan (label 3 jurusan umum) melayang berurutan di kiri/kanan kepala; caption kalimat 2.
  - 390–600: pose `hold`, `neutral`→`blink` sesekali; checklist 3 item kosong di kanan; caption kalimat 3.
  - 600–840: pose `hold`, `smile`; checklist tercentang satu-satu; caption kalimat 4.
  - 840–1020: pose `wave`, `laugh`, `waveAmp` penuh; caption kalimat 5 + pill CTA "Pelan-pelan ya — kamu nggak sendirian".
  Kartu/checklist tidak boleh menutupi wajah: posisikan di luar bbox wajah di layar.
- [ ] **Step 3:** Caption bar sinkron: teks per kalimat muncul di start-frame VO-nya (12/180/402/612/852f), gaya bar gelap rounded (ikuti `CaptionBar` pola di `layout.tsx` tapi lokal di file ini — jangan import brand).
- [ ] **Step 4:** `<Audio src={staticFile("vo/galau-jurusan.mp3")}>` di root scene. Register di `Root.tsx`. `npm run lint` lulus. Commit `feat: komposisi GalauJurusan (34s, VO + caption)`.

### Task 4: Render & verifikasi

**Files:**
- Create: `out/galau-jurusan.mp4`

- [ ] **Step 1:** `gh workflow run render.yml --ref main -f composition=GalauJurusan -f output=out/galau-jurusan.mp4`; watch sampai sukses; unduh artifact dengan retry loop (maks 5x, sleep 8).
- [ ] **Step 2:** `ffprobe`: h264, 1080×1920, 30/1, durasi 34.00±0.1s.
- [ ] **Step 3:** Ambil frame di 2s, 9s, 16s, 24s, 31s; periksa visual: wajah tidak tertutup kartu/checklist/caption; ekspresi sesuai beat. Ukur bbox sepatu pada frame 13.0s (hold) vs 14.5s (wave): geser harus ≤2px (Review Focus #1).
- [ ] **Step 4:** Salin ke `out/galau-jurusan.mp4`. Commit bila ada perubahan kode (`demo: ...`).
