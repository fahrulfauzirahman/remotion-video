#!/usr/bin/env python3
"""
Generate voice-over (VO) Bahasa Indonesia untuk template elevateCAMPUS.

Teks di bawah HARUS sinkron dengan caption di template.tsx
(defaultElevateProps) — urutan & kalimatnya sama persis, supaya VO,
caption, dan reveal visual bergerak bersamaan.

Timing target (sama dengan template @30fps):
  hook   : mulai 0.3s
  aspek  : reveal @ 0.7 / 3.3 / 5.9 dtk di dalam scene (9 dtk per aspek)
  catatan: mulai 0.6 dtk di dalam scene
  penutup: mulai 0.7 dtk di dalam scene

Strategi sinkron (penting):
  Setiap kalimat di-generate dengan edge-tts (rate +20%), lalu
  DINORMALISASI ke slot reveal-nya pakai atempo ATAU apad-trim:
  kalimat tidak boleh lebih panjang dari slot-nya; kalau lebih
  panjang ia dipercepat (atempo maks 2x) supaya pas. Ini mencegah
  VO "bocor" ke reveal berikutnya secara kumulatif — masalah yang
  terjadi kalau kalimat dibiarkan mengalir bebas.

Semua chunk dinormalisasi ke WAV 44.1kHz mono s16, lalu digabung
pakai filter `concat` ffmpeg (bukan concat demuxer, yang rapuh
terhadap campuran wav/mp3).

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
RATE = "+20%"  # lebih cepat agar pas di slot reveal yang ketat
OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "vo"
WORK = OUT_DIR / "_parts"

FPS = 30
HOOK = 5 * FPS
ASPECT = 9 * FPS
NOTE = 6 * FPS
OUTRO = 6 * FPS
ASPECTS = 3  # samakan dengan jumlah aspek di defaultElevateProps

# (start_frame, teks, slot_durasi_dtk) — teks = caption template persis.
# slot = waktu sampai reveal/scene berikutnya; audio dinormalisasi ke slot ini.
LINES: list[tuple[int, str, float]] = [
    (int(0.3 * FPS), "S1, S2, atau S3: gelar apa yang sedang kamu perjuangkan?", 5.3),
    # Aspek 1 — mulai di frame HOOK
    (HOOK + int(0.9 * FPS), "Sarjana menguasai dasar ilmu dan teknik.", 2.6),
    (HOOK + int(3.5 * FPS), "Magister mendalami bidang spesifik secara profesional.", 2.6),
    (HOOK + int(6.1 * FPS), "Doktor mengembangkan konsep baru.", 2.7),
    # Aspek 2
    (HOOK + ASPECT + int(0.9 * FPS), "Sarjana berpikir sistematis dan aplikatif.", 2.6),
    (HOOK + ASPECT + int(3.5 * FPS), "Magister: analitis, kritis, dan strategis.", 2.6),
    (HOOK + ASPECT + int(6.1 * FPS), "Doktor berpikir visioner untuk jangka panjang.", 2.7),
    # Aspek 3
    (HOOK + 2 * ASPECT + int(0.9 * FPS), "Sarjana mengenal riset lewat skripsi.", 2.6),
    (HOOK + 2 * ASPECT + int(3.5 * FPS), "Magister mengerjakan riset terapan lewat tesis.", 2.6),
    (HOOK + 2 * ASPECT + int(6.1 * FPS), "Doktor menghasilkan pengetahuan baru.", 2.7),
    # Catatan
    (HOOK + ASPECTS * ASPECT + int(0.6 * FPS), "Catatan: tugas akhir tidak harus skripsi, tesis, atau disertasi.", 5.2),
    # Penutup
    (HOOK + ASPECTS * ASPECT + NOTE + int(0.7 * FPS), "Jadi: kuasai, kembangkan, lalu perbarui ilmu.", 5.1),
]


async def gen_line(text: str, out: Path) -> None:
    communicate = edge_tts.Communicate(text, VOICE, rate=RATE)
    await communicate.save(str(out))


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
    """Potong/cepatkan audio src agar tepat sepanjang slot_s (dtk)."""
    dur = duration_of(src)
    if dur <= slot_s:
        vf = f"apad=whole_dur={slot_s:.3f},atrim=end={slot_s:.3f}"
        algo = "pad"
    else:
        factor = min(2.0, dur / slot_s)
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
        # Koreksi drift kecil: kalau normalisasi sedikit meleset,
        # kursor mengikuti posisi aktual; gap berikutnya menyerapnya.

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
