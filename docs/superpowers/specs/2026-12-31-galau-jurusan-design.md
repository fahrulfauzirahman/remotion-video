# Video Galau Pilih Jurusan — Design

**Goal:** Video Reels baru ±34 detik tentang calon mahasiswa yang galau pilih jurusan dan merasa kurang persiapan, memakai karakter SVG kit yang dibekukan (tag `freeze-campus-student-2026-12-31`, commit `f3dba5b`).

**Why:** Penonton target (siswa kelas 12 / calon maba) merasa "semua orang sudah tahu mau ke mana, saya belum" dan "saya kurang persiapan". Video ini memvalidasi perasaan itu, lalu memberi langkah kecil yang masuk akal — bukan janji sukses.

## Konten (naskah disetujui user)

| Waktu | VO | Caption di layar | Aksi karakter |
|---|---|---|---|
| 0–6 dtk | "Sebentar lagi lulus… tapi jurusannya masih belum tahu." | sama | `thinking`, kepala miring halus |
| 6–13 dtk | "Lihat teman sudah pilih, kamu malah makin galau." | sama | 3 kartu jurusan melayang; `thinking`→`neutral` |
| 13–20 dtk | "Bukan karena kamu nggak mampu. Kamu cuma belum sempat mempersiapkan." | sama | `neutral`→`blink`, checklist persiapan kosong |
| 20–28 dtk | "Mulai dari yang kecil: kenali minatmu, cari tahu isi jurusannya, pelan-pelan." | sama | `smile`, checklist tercentang satu-satu |
| 28–34 dtk | "Pelan-pelan ya. Kamu nggak sendirian." | sama + CTA "Pelan-pelan ya — kamu nggak sendirian" | `laugh` + lambaian forearm, CTA muncul |

## Batasan keras (dari keputusan user)

- Karakter `CampusStudent` **dibekukan** di tag `freeze-campus-student-2026-12-31`: jangan ubah viewBox per pose, pivot kaki (sudut langkah selalu 0), pivot siku lambaian, dan pemetaan ekspresi (translate pusat alis). Hanya boleh di-*export* agar bisa dipakai ulang; nilai-nilainya tidak boleh berubah.
- Karakter **berdiri diam**; yang dimainkan hanya badan atas (lambaian forearm, anggukan/miring kepala, ganti ekspresi, blink).
- Ukuran & posisi kaki tidak boleh berubah antar-pose (terverifikasi: geser ≤1px).
- VO Indonesia santai (`id-ID-GadisNeural`, rate −5%), caption sinkron per kalimat, total ±34 detik @30fps = 1020 frame, 1080×1920.
- Safe-zone Reels: teks utama di y 270–560, konten bawah tidak masuk bottom 430px.
- Render hanya via GitHub Actions (mesin lokal macOS <15 tidak bisa menjalankan Remotion CLI).

## Pendekatan yang dipilih

**A. VO penuh + caption (dipilih user).** Alternatif B (tanpa VO, teks saja) ditolak karena pesan harus dibaca semua; C (VO hook saja) ditolak karena naskah emosionalnya butuh dibacakan.

## Arsitektur

1. `src/campus-student.tsx` — hasil extract dari `new-flat-campus.tsx`: `CampusStudent` (frozen, nilai identik) + helper `DrawPaths`, `RigGroup`, `rot`, tipe `PoseName`/`ExprName` di-export. `new-flat-campus.tsx` import dari sana (perilaku tidak berubah).
2. `scripts/galau-vo.py` — generate VO per kalimat mengikuti pola `scripts/nadia-vo.py` (edge-tts retry, normalisasi atempo maks 1.6x, pad silence, concat filter_complex) → `public/vo/galau-jurusan.mp3`.
3. `src/galau-jurusan.tsx` — komposisi `GalauJurusan` (1020 frame): latar flat campus yang sama gayanya dengan demo (langit, gedung, tanah, jalan), karakter di tengah, kartu jurusan + checklist sebagai properti adegan, caption bar sinkron VO, ekspresi per segment waktu. Didaftarkan di `src/Root.tsx` di luar folder brand.
4. Render: `gh workflow run render.yml -f composition=GalauJurusan -f output=out/galau-jurusan.mp4`, unduh artifact dengan retry, verifikasi ffprobe + frame grab di tiap beat.

## Yang terserah builder

- Detail timing di dalam tiap segment (kapan persis kartu muncul, dsb.) selama sinkron dengan VO.
- Label kartu jurusan (jurusan umum: Kedokteran, Teknik, Psikologi, dll. — pilih 3).
- Ukuran/posisi persis properti adegan selama tidak menutupi wajah karakter dan tetap di safe-zone.
