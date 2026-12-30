#!/usr/bin/env python3
"""
Isolate karakter dari ilustrasi referensi user -> sprite PNG transparan.

User TIDAK mau gambar utuh di-insert. Yang dipakai di video adalah
karakter yang DI-ISOLATE (background + prop lain dibuang pakai polygon
mask), lalu sprite-nya yang dianimasikan di Remotion.

Sumber (public/illustrations/, RGBA transparan):
  thinking-girl.png  = Nadia khawatir di meja (laptop) -> nadia-sad
  thinking-boy.png   = Nadia senyum/mikir di meja      -> nadia-smile
  stressed-boy.png   = cowok stressed duduk meluk lutut -> stressed-boy
  desk-girl.png      = cowok berdiri mikir (buku+tas)   -> avatar Andi (wajah)
  thinking-boy.png   wajah cewek                        -> avatar Sinta
  hero-trio.jpg      wajah cowok tengah                 -> avatar Raka

Jalanin sekali saja (hasil PNG di-commit, render CI tidak menjalankan ini):
  /tmp/tts-venv/bin/python scripts/isolate-sprites.py
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ILLUS = ROOT / "public" / "illustrations"
OUT = ROOT / "public" / "sprites"
OUT.mkdir(parents=True, exist_ok=True)


def pct_box(w: int, h: int, pts_pct: list[tuple[float, float]]) -> list[tuple[int, int]]:
    return [(int(x / 100 * w), int(y / 100 * h)) for x, y in pts_pct]


def isolate(src: str, dst: str, polygon_pct: list[tuple[float, float]], feather: int = 3) -> None:
    img = Image.open(ILLUS / src).convert("RGBA")
    w, h = img.size
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).polygon(pct_box(w, h, polygon_pct), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(feather))
    alpha = img.getchannel("A").point(lambda a: a)  # salin
    # alpha_final = alpha_asli * mask / 255
    import numpy as np

    a = np.asarray(alpha).astype(np.int32)
    m = np.asarray(mask).astype(np.int32)
    out_a = np.clip(a * m // 255, 0, 255).astype("uint8")
    img.putalpha(Image.fromarray(out_a, "L"))
    bbox = Image.fromarray(out_a, "L").getbbox()
    if bbox is None:
        raise RuntimeError(f"polygon kosong untuk {src}")
    pad = 10
    bbox = (max(0, bbox[0] - pad), max(0, bbox[1] - pad), min(w, bbox[2] + pad), min(h, bbox[3] + pad))
    cropped = img.crop(bbox)
    cropped.save(OUT / dst)
    print(f"{dst}: {cropped.size[0]}x{cropped.size[1]} <- {src} {w}x{h}")


def avatar(src: str, dst: str, cx_pct: float, cy_pct: float, side_pct_of_w: float, out_px: int = 420) -> None:
    img = Image.open(ILLUS / src).convert("RGB")
    w, h = img.size
    side = int(side_pct_of_w / 100 * w)
    cx, cy = int(cx_pct / 100 * w), int(cy_pct / 100 * h)
    x0 = max(0, min(w - side, cx - side // 2))
    y0 = max(0, min(h - side, cy - side // 2))
    crop = img.crop((x0, y0, x0 + side, y0 + side)).resize((out_px, out_px), Image.LANCZOS).convert("RGBA")
    mask = Image.new("L", (out_px, out_px), 0)
    ImageDraw.Draw(mask).ellipse((2, 2, out_px - 2, out_px - 2), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(2))
    crop.putalpha(mask)
    crop.save(OUT / dst)
    print(f"{dst}: {out_px}x{out_px} <- {src} face@({cx_pct},{cy_pct}) side {side_pct_of_w}%")


# Nadia khawatir — rambut panjang, sweater krem, lengan di meja + laptop gelap.
# Dibuang: jam, kalender, checklist, tanaman, buku, mug, kertas, sticky note.
NADIA_SAD = [
    (49, 18.5), (57, 22), (61, 26), (64.5, 34), (63, 40), (66, 48), (67, 58),
    (71, 66), (74.5, 72), (74, 77.5), (58, 78.5), (40, 78.5), (30, 79), (18, 78),
    (12.5, 75), (11.5, 64), (12.5, 57.5), (38, 60.5), (39.5, 72), (35, 68), (33, 62),
    (28, 57), (25.5, 48), (27, 38), (31, 29), (37, 22),
]

# Nadia senyum/mikir — pegang pena di dagu, sweater krem di meja + laptop.
# Dibuang: bohlam, kompas, briefcase, kartu-kartu melayang, meja bawah.
NADIA_SMILE = [
    (45, 21), (52, 22), (57, 28), (59, 38), (58.5, 47), (60, 52), (58.5, 58),
    (56, 60.5), (37, 61), (30, 62), (19, 61), (13, 60), (12.5, 52), (15, 49),
    (24, 48.5), (33, 50.5), (35, 55), (36, 60), (33, 57), (31, 52), (28.5, 48),
    (28, 42), (30, 33), (36, 26),
]

# Cowok stressed duduk meluk lutut, tangan pegang kepala.
# Dibuang: kalender, jam, HP, laptop, ID card, briefcase, buku, kertas.
STRESSED = [
    (49, 31), (57, 34), (61, 40), (62, 47), (63, 54), (66, 62), (66.5, 69),
    (63, 77), (62, 85), (60, 93), (55, 95.5), (45, 95.5), (40, 93), (38, 85),
    (36, 77), (32.5, 69), (31, 61), (33, 53), (37, 47), (38.5, 41), (42, 34.5),
]


def main() -> None:
    isolate("thinking-girl.png", "nadia-sad.png", NADIA_SAD)
    isolate("thinking-boy.png", "nadia-smile.png", NADIA_SMILE)
    isolate("stressed-boy.png", "stressed-boy.png", STRESSED)
    # Avatar wajah untuk kartu notifikasi teman (lingkaran)
    avatar("desk-girl.png", "avatar-andi.png", 42, 28, 18)     # cowok berdiri mikir
    avatar("thinking-boy.png", "avatar-sinta.png", 46, 31, 22)  # cewek senyum
    avatar("hero-trio.jpg", "avatar-raka.png", 47, 46, 21)      # cowok tengah hero

    # Montage verifikasi di /tmp (bg biru muda seperti storyboard)
    names = ["nadia-sad.png", "nadia-smile.png", "stressed-boy.png",
             "avatar-andi.png", "avatar-sinta.png", "avatar-raka.png"]
    cell = 520
    montage = Image.new("RGB", (cell * 3, cell * 2), (143, 187, 223))
    for i, name in enumerate(names):
        sp = Image.open(OUT / name).convert("RGBA")
        sp.thumbnail((cell - 30, cell - 70))
        x = (i % 3) * cell + (cell - sp.width) // 2
        y = (i // 3) * cell + (cell - 40 - sp.height) // 2
        montage.paste(sp, (x, y), sp)
        d = ImageDraw.Draw(montage)
        d.text(((i % 3) * cell + 14, (i // 3) * cell + cell - 34), name, fill=(20, 40, 60))
    montage.save("/tmp/sprites-montage.jpg", quality=90)
    print("montage: /tmp/sprites-montage.jpg")


if __name__ == "__main__":
    main()
