#!/usr/bin/env python3
"""
Generate VO Bahasa Indonesia untuk video galau pilih jurusan (34 detik).
Karakter: CampusStudent beku (freeze-campus-student-2026-12-31).

File TERPISAH — TIDAK menimpa vo-full.mp3 / nadia-34s.mp3.
Hasil: public/vo/takut-apa.mp3

Gaya santai (rate -5%, kayak cerita ke teman), dinormalisasi per kalimat
ke slot-nya pakai atempo maks 1.6x + pad diam (sama seperti versi 87s):
  0–5s   "Teman-temanmu sudah kerja, tapi kamu masih kirim lamaran setiap hari?"
  5–10s  "Puluhan lamaran sudah dikirim, tapi belum ada panggilan."
  10–13s "Mungkin ada satu hal yang terlewat."
  13–19s "Coba cek: apakah keterampilan yang kamu tunjukkan sudah sesuai
          dengan posisi yang kamu incar?"
  19–27s "Ambil lima lowongan untuk posisi yang sama."
         lalu jeda, "Bandingkan, lalu catat keterampilan yang paling
          sering diminta."
  27–34s "Sekarang, keterampilan apa yang paling sering muncul
          di lowongan incaranmu?" lalu diam di akhir agar penonton membaca.

Cara jalanin (sekali saja, lalu commit hasilnya):
  /tmp/tts-venv/bin/python scripts/nadia-vo.py
"""

import asyncio
import subprocess
import sys
from pathlib import Path

import edge_tts

VOICE = "id-ID-GadisNeural"  # perempuan Indonesia, natural
RATE = "+25%"  # v3: jauh lebih cepat + semangat untuk Reels
PITCH = "+4Hz"  # energi naik, tidak monoton
OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "vo"
WORK = OUT_DIR / "_takut_parts"

FPS = 30
TOTAL_S = 30.0

# (start_dtk, teks, slot_durasi_dtk) — segment: 0-6 / 6-13 / 13-20 / 20-28 / 28-34
LINES: list[tuple[float, str, float]] = [
    (0.3, "Teman-temanmu mulai sukses. Kamu masih bingung mau jadi apa?", 3.6),
    (4.2, "Ada yang udah kerja. Ada yang bangun bisnis. Ada yang lanjut S2.", 4.1),
    (8.8, "Terus kamu?", 1.2),
    (11.5, "Tapi pernah kepikiran nggak, mungkin masalahnya bukan kamu tertinggal?", 4.3),
    (16.8, "Mungkin kamu cuma terlalu sibuk ngikutin arah hidup orang lain.", 4.0),
    (20.9, "Karena sebelum tahu mau ke mana, kamu perlu tahu apa yang sebenarnya kamu mau.", 4.8),
    (26.1, "Sekarang jujur. Kamu lagi ngejar mimpi sendiri, atau ekspektasi orang lain?", 3.9),
]# Catatan: elipsis tidak dipakai di VO (edge-tts aman dengan koma).


async def gen_line(text: str, out: Path) -> None:
    last_exc: Exception | None = None
    for attempt in range(5):
        try:
            communicate = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH)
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
    for i, ((start_s, _text, slot_s), raw) in enumerate(zip(LINES, raw_files), start=1):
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

    tail = TOTAL_S - cursor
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
    full = OUT_DIR / "takut-apa.mp3"
    run([
        "ffmpeg", "-y", "-v", "error", *inputs,
        "-filter_complex", filt, "-map", "[out]",
        "-ar", "44100", "-ac", "1", "-b:a", "128k", str(full),
    ])
    got = duration_of(full)
    print(f"\nVO jadi: {full}  ({got:.2f}s, target {TOTAL_S:.2f}s)")
    ok = abs(got - TOTAL_S) < 0.5
    print("Durasi cocok." if ok else "PERINGATAN: durasi meleset > 0.5 dtk!")
    print("Folder _galau_parts adalah file kerja — tidak perlu di-commit (sudah di-gitignore).")
    print("Commit public/vo/takut-apa.mp3 ke git agar render CI bisa memakainya.")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
