#!/usr/bin/env python3
"""
Generate voice-over (VO) Bahasa Indonesia untuk template elevateCAMPUS.

Gaya: santai, kayak cerita ke teman ("perendah pitch" dari versi cepat
sebelumnya — baca pelan, jeda natural, TAPI tetap di dalam slot reveal).
Rate edge-tts cuma -5% (sebelumnya +20%); kalimat yang masih lebih
panjang dari slot-nya dinormalisasi pakai atempo seperlunya (maks 1.6x),
selebihnya di-pad diam. Jadi pacing terasa santai tapi sinkron tidak geser.

Timing target (sama dengan template @30fps, TOTAL 87 detik):
  hook   : 8 dtk   (VO mulai 0.4s)
  aspek  : 19 dtk per aspek, reveal @ 1.2 / 7.2 / 13.2 dtk di dalam scene
  catatan: 11 dtk  (VO mulai 1.0 dtk)
  penutup: 11 dtk  (VO mulai 1.2 dtk)

Semua chunk dinormalisasi ke WAV 44.1kHz mono s16, lalu digabung
pakai filter `concat` ffmpeg (bukan concat demuxer).

Cara jalanin (sekali saja, lalu commit hasilnya — render CI tidak
perlu menjalankan script ini, tinggal memakai file jadinya):
  python3 -m venv /tmp/tts-venv && /tmp/tts-venv/bin/pip install edge-tts
  /tmp/tts-venv/bin/python scripts/generate-vo.py

Hasil: public/vo/vo-full.mp3
Dipakai template lewat <Audio src={staticFile("vo/vo-full.mp3")} />.
"""

import asyncio
import subprocess
import sys
from pathlib import Path

import edge_tts

VOICE = "id-ID-GadisNeural"  # perempuan Indonesia, natural
RATE = "-5%"  # santai — pelan dikit, kayak cerita ke teman
OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "vo"
WORK = OUT_DIR / "_parts"

FPS = 30
HOOK = 8 * FPS
ASPECT = 19 * FPS
NOTE = 11 * FPS
OUTRO = 11 * FPS
ASPECTS = 3  # samakan dengan jumlah aspek di defaultElevateProps

# (start_frame, teks, slot_durasi_dtk) — kalimat terakhir = caption template
# untuk kalimat yang sama, supaya yang dibaca VO dan yang tampil sinkron.
LINES: list[tuple[int, str, float]] = [
    # --- Hook (8 dtk) ---
    (int(0.4 * FPS), "Guys, jujur aja ya… S1, S2, atau S3 — gelar apa sih yang lagi kamu perjuangkan sekarang?", 7.4),
    # --- Aspek 1 · Fokus belajar (mulai frame 8s; reveal 1.2/7.2/13.2) ---
    (HOOK + int(1.2 * FPS), "Gini, buat yang masih S1, fokusnya ke dasar ilmu dan teknik dulu, pelan-pelan aja.", 5.8),
    (HOOK + int(7.2 * FPS), "Nah, kalau sudah S2, biasanya mulai mendalami satu bidang spesifik secara profesional.", 5.8),
    (HOOK + int(13.2 * FPS), "Terus kalau S3, itu sudah level mengembangkan ilmu dan konsep baru.", 5.6),
    # --- Aspek 2 · Cara berpikir utama ---
    (HOOK + ASPECT + int(1.2 * FPS), "Cara mikirnya juga beda. Sarjana itu biasanya sistematis dan aplikatif.", 5.8),
    (HOOK + ASPECT + int(7.2 * FPS), "Magister? Analitis, kritis, dan strategis. Lebih tajam ngelihat masalahnya.", 5.8),
    (HOOK + ASPECT + int(13.2 * FPS), "Sedangkan doktor, cara berpikirnya visioner — mikirin dampak jangka panjang.", 5.6),
    # --- Aspek 3 · Hubungan dengan riset ---
    (HOOK + 2 * ASPECT + int(1.2 * FPS), "Soal riset, sarjana kenalan dulu lewat skripsi.", 5.8),
    (HOOK + 2 * ASPECT + int(7.2 * FPS), "Magister lanjut ke riset terapan lewat tesis.", 5.8),
    (HOOK + 2 * ASPECT + int(13.2 * FPS), "Dan doktor? Menghasilkan pengetahuan yang benar-benar baru.", 5.6),
    # --- Catatan (11 dtk, muat gambar stressed-boy/thinking-girl) ---
    (HOOK + ASPECTS * ASPECT + int(1.0 * FPS), "Oh iya, satu catatan penting. Tugas akhir itu nggak harus selalu skripsi, tesis, atau disertasi, kok.", 9.6),
    # --- Penutup (11 dtk) ---
    (HOOK + ASPECTS * ASPECT + NOTE + int(1.2 * FPS), "Jadi intinya gini ya… kuasai dulu, kembangkan, lalu perbarui ilmu. Santai aja, semua ada prosesnya.", 9.6),
]


async def gen_line(text: str, out: Path) -> None:
    last_exc: Exception | None = None
    for attempt in range(5):
        try:
            communicate = edge_tts.Communicate(text, VOICE, rate=RATE)
            await communicate.save(str(out))
            return
        except Exception as exc:  # IncompleteAudio dsb. — server kadang putus
            last_exc = exc
            wait = 2 * (attempt + 1)
            print(f"    retry {attempt + 1}/5 ({exc.__class__.__name__}) tunggu {wait}s…")
            await asyncio.sleep(wait)
    raise RuntimeError(f"Gagal generate VO setelah 5 percobaan: {text}") from last_exc


def run(cmd: list[str]) -> None:
    subprocess.run(cmd, check=True, capture_output=True, text=True)


def duration_of(path: Path) -> float:
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", str(path)],
        capture_output=True, text=True, check=True,
    )
    return float(r.stdout.strip())


def normalize_to_slot(src: Path, dst: Path, slot_s: float) -> float:
    """Potong/cepatkan audio src agar tepat sepanjang slot_s (dtk).
    Maks atempo 1.6x — di atas itu kalimat kepotong dan tidak enak didengar."""
    dur = duration_of(src)
    if dur <= slot_s:
        vf = f"apad=whole_dur={slot_s:.3f},atrim=end={slot_s:.3f}"
        algo = "pad (kalimat selesai duluan, sisa slot diam)"
    else:
        factor = dur / slot_s
        if factor > 1.6:
            print(f"    PERINGATAN: kalimat butuh atempo x{factor:.2f} (>1.6x) — pertimbangkan potong teksnya")
            factor = 1.6
        vf = f"atempo={factor:.4f},apad=whole_dur={slot_s:.3f},atrim=end={slot_s:.3f}"
        algo = f"atempo x{factor:.2f}"
    run([
        "ffmpeg", "-y", "-v", "error", "-i", str(src),
        "-af", f"aresample=44100,{vf},aformat=sample_fmts=s16:channel_layouts=mono",
        str(dst),
    ])
    print(f"    {dur:.2f}s -> {slot_s:.2f}s ({algo})")
    return duration_of(dst)


def make_silence(dst: Path, dur_s: float) -> None:
    run([
        "ffmpeg", "-y", "-v", "error", "-f", "lavfi",
        "-i", "anullsrc=r=44100:cl=mono", "-t", f"{dur_s:.3f}",
        "-af", "aformat=sample_fmts=s16:channel_layouts=mono", str(dst),
    ])


def main() -> int:
    WORK.mkdir(parents=True, exist_ok=True)
    raw_dir = WORK / "raw"
    raw_dir.mkdir(exist_ok=True)
    total_s = (HOOK + ASPECTS * ASPECT + NOTE + OUTRO) / FPS

    # 1) Generate kalimat mentah.
    raw_files: list[Path] = []
    for i, (_start, text, _slot) in enumerate(LINES, start=1):
        out = raw_dir / f"raw-{i:02d}.mp3"
        print(f"[{i:02d}] {text}")
        asyncio.run(gen_line(text, out))
        raw_files.append(out)

    # 2) Susun timeline: silence menuju start, lalu kalimat yang
    #    dinormalisasi ke slot-nya. Kursor selalu kembali ke jadwal.
    chunks: list[Path] = []
    cursor = 0.0
    for i, ((start_frame, _text, slot_s), raw) in enumerate(zip(LINES, raw_files), start=1):
        start_s = start_frame / FPS
        gap = start_s - cursor
        if gap > 0.02:
            sil = WORK / f"silence-{i:02d}.wav"
            make_silence(sil, gap)
            chunks.append(sil)
            cursor += gap
        norm = WORK / f"line-{i:02d}.wav"
        print(f"  line {i:02d} @ {start_s:.2f}s slot {slot_s:.2f}s:")
        actual = normalize_to_slot(raw, norm, slot_s)
        chunks.append(norm)
        cursor += actual

    tail = total_s - cursor
    if tail > 0.02:
        sil = WORK / "silence-tail.wav"
        make_silence(sil, tail)
        chunks.append(sil)
        cursor += tail

    # 3) Gabung semua chunk WAV dengan filter concat.
    inputs: list[str] = []
    for c in chunks:
        inputs += ["-i", str(c)]
    n = len(chunks)
    labels = "".join(f"[{i}:a]" for i in range(n))
    filt = f"{labels}concat=n={n}:v=0:a=1[out]"
    full = OUT_DIR / "vo-full.mp3"
    run([
        "ffmpeg", "-y", "-v", "error", *inputs,
        "-filter_complex", filt, "-map", "[out]",
        "-ar", "44100", "-ac", "1", "-b:a", "128k", str(full),
    ])
    got = duration_of(full)
    print(f"\nVO jadi: {full}  ({got:.2f}s, target {total_s:.2f}s)")
    ok = abs(got - total_s) < 0.5
    print("Durasi cocok." if ok else "PERINGATAN: durasi meleset > 0.5 dtk!")
    print("Folder _parts adalah file kerja — tidak perlu di-commit (sudah di-gitignore).")
    print("Commit public/vo/vo-full.mp3 ke git agar render CI bisa memakainya.")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
