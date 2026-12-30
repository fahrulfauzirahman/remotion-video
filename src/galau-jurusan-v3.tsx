import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Composition,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { C } from "./brands/elevatecampus/theme";
import { FONT } from "./brands/elevatecampus/font";
import { CampusStudent, type ExprName, type PoseName } from "./campus-student";

/**
 * VIDEO v3: Galau Pilih Jurusan — "Baru lulus SMA, mau kuliah, bingung jurusan?"
 * 21 detik @30fps (630 frame), 1080x1920. VO semangat (+25%, pitch +4Hz) + caption sinkron.
 * Kamera: zoom-in/zoom-out + pan mengikuti beat yang dibahas (hook -> kartu -> checklist -> zoom-out penutup).
 * File TERPISAH dari GalauJurusan (34s) & v2 (27s) agar versi lama tetap bisa dibandingkan.
 * Penutup TANPA "bisa kok" — diakhiri persis "Kamu nggak sendirian!
 *
 * Revisi v2 vs v1 (sesuai feedback user):
 *  - Hook 3 detik pertama: teks besar + VO semangat langsung nyebut masalahnya.
 *  - Safe-zone Reels DIPATUHI PENUH: konten hanya di y=270..1490, x=60..940.
 *    Atas (0-270) & bawah (1490-1920) KOSONG (hanya background cream).
 *  - Palet + font elevateCAMPUS: theme.ts (C) + DM Sans (FONT).
 *    Background cream200, aksen gold200/red200, teks dark500, caption dark700.
 *  - Karakter CampusStudent BEKU (tag freeze-campus-student-2026-12-31):
 *    nilainya TIDAK diubah; hanya wadah luarnya diperkecil & diangkat
 *    ke dalam safe-zone (lantai karakter di y=1300, jauh di atas caption y=1340).
 *
 * Beat (27s timeline, VO 25s + 2s ekor):
 *  0-4.6s  hook semangat "...bingung pilih jurusan? Tenang!"              thinking, kamera normal
 *  4.6-8.2s "Lihat teman sudah pilih, kamu makin galau? Wajar!"           kartu jurusan, kamera zoom ke kartu (kiri)
 *  8.2-12.2s "Bukan nggak mampu! ...belum sempat mempersiapkan diri."      checklist kosong, kamera tengah
 * 12.2-16.9s "Mulai dari yang kecil: kenali minatmu, cari tahu isi jurusannya!" smile, kamera zoom ke checklist, tercentang satu-satu
 * 16.9-21s  "Pelan-pelan ya. Kamu nggak sendirian!"                        laugh + lambaian, kamera zoom-out, CTA
 */

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
const OUT = Easing.bezier(0.16, 1, 0.3, 1);

const seg = (frame: number, from: number, to: number, useEase = true) =>
  interpolate(frame, [from, to], [0, 1], useEase ? { ...clamp, easing: OUT } : clamp);

// ------------------------------------------------------------------ caption

const CAPTIONS: { from: number; text: string }[] = [
  { from: 6, text: "Baru lulus SMA? Mau kuliah, tapi bingung pilih jurusan? Tenang!" },
  { from: 138, text: "Lihat teman sudah pilih, kamu makin galau? Wajar!" },
  { from: 246, text: "Bukan nggak mampu! Kamu cuma belum sempat mempersiapkan diri." },
  { from: 366, text: "Mulai dari yang kecil: kenali minatmu, cari tahu isi jurusannya!" },
  { from: 507, text: "Pelan-pelan ya. Kamu nggak sendirian!" },
];

const CaptionBar: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const active = [...CAPTIONS].reverse().find((c) => frame >= c.from) ?? CAPTIONS[0];
  const inT = seg(frame, active.from, active.from + 0.3 * fps);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 180, // 1080-180 = 900 <= 940 (hindari tombol kanan IG)
        top: 1340, // 1340 + ~110 tinggi = 1450 <= 1490 (safe bottom)
        opacity: inT,
        translate: `0px ${(1 - inT) * 18}px`,
        backgroundColor: C.dark700,
        borderRadius: 24,
        padding: "18px 28px",
        boxShadow: "0 16px 36px rgba(23,13,10,0.28)",
      }}
    >
      <div style={{ fontSize: 32, lineHeight: 1.35, fontWeight: 700, color: C.cream100 }}>{active.text}</div>
    </div>
  );
};

// ------------------------------------------------------------------ props

const MajorCard: React.FC<{ label: string; popAt: number; tone: string }> = ({ label, popAt, tone }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - popAt, fps, config: { damping: 12, stiffness: 170, mass: 0.9 } });
  const t = frame / fps;
  const bob = Math.sin(t * 1.6 + popAt) * 5;
  return (
    <div
      style={{
        backgroundColor: C.cream50,
        border: `2px solid ${C.cream500}`,
        borderRadius: 20,
        padding: "13px 20px",
        boxShadow: "0 12px 26px rgba(23,13,10,0.14)",
        display: "flex",
        alignItems: "center",
        gap: 12,
        scale: `${Math.max(0.001, Math.min(1.15, s))}`,
        translate: `0px ${bob}px`,
      }}
    >
      <div style={{ width: 15, height: 15, borderRadius: "50%", backgroundColor: tone }} />
      <div style={{ fontSize: 28, fontWeight: 800, color: C.dark500, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
};

const CheckItem: React.FC<{ label: string; at: number; doneAt: number }> = ({ label, at, doneAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - at, fps, config: { damping: 13, stiffness: 180, mass: 0.85 } });
  const done = seg(frame, doneAt, doneAt + 0.25 * fps);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        backgroundColor: C.cream50,
        border: `2px solid ${C.cream500}`,
        borderRadius: 16,
        padding: "12px 16px",
        boxShadow: "0 10px 22px rgba(23,13,10,0.12)",
        scale: `${Math.max(0.001, Math.min(1.15, pop))}`,
        opacity: Math.max(0.001, Math.min(1, pop)),
      }}
    >
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 9,
          backgroundColor: done > 0.5 ? C.gold500 : "transparent",
          border: done > 0.5 ? `3px solid ${C.gold500}` : `3px solid ${C.cream600}`,
          color: C.dark900,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 20,
          fontWeight: 900,
        }}
      >
        {done > 0.5 ? "✓" : ""}
      </div>
      <div style={{ fontSize: 25, fontWeight: 700, color: C.dark500, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
};

// ------------------------------------------------------------------ scene

const GalauSceneV3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const titleIn = seg(frame, 0.05 * fps, 0.55 * fps);
  const titlePop = spring({
    frame: frame - 0.05 * fps,
    fps,
    config: { damping: 11, stiffness: 160, mass: 0.9 },
  });

  // ---- koreografi (karakter beku: hanya badan atas yang dimainkan) ----
  const pose: PoseName = frame < 16.9 * fps ? "hold" : "wave";
  const blinkOn = (t % 2.2) > 2.05 && t > 1.0;
  const expression: ExprName = blinkOn
    ? "blink"
    : frame < 4.6 * fps
      ? "thinking"
      : frame < 12.2 * fps
        ? "neutral"
        : frame < 16.9 * fps
          ? "smile"
          : "laugh";
  const waveAmp = seg(frame, 16.9 * fps, 17.6 * fps) * (1 - seg(frame, 19.6 * fps, 20.5 * fps));
  const nod = seg(frame, 17.5 * fps, 18.2 * fps) * (1 - seg(frame, 18.7 * fps, 19.4 * fps)) * 5;
  const phase = t * Math.PI * 2 * 0.55;

  // ---- kamera: zoom + pan mengikuti beat (transisi 0.8s, ease-out) ----
  // Keyframe: [frame, scale, originX%, originY%] — posisi istirahat (beat 1 & 5)
  // identik framing v2 yang sudah terverifikasi safe-zone-nya.
  const CAM_KEYS: [number, number, number, number][] = [
    [0, 1.0, 50, 50],
    [138, 1.05, 25, 34], // beat 2: pan kiri + zoom tipis ke kartu jurusan
    [246, 1.02, 50, 44], // beat 3: balik tengah, fokus karakter
    [366, 1.05, 64, 36], // beat 4: pan kanan ke checklist
    [507, 1.0, 50, 50], // beat 5: zoom-out penutup
  ];
  const camAt = (fr: number): [number, number, number] => {
    if (fr <= CAM_KEYS[0][0]) return [CAM_KEYS[0][1], CAM_KEYS[0][2], CAM_KEYS[0][3]];
    for (let i = 1; i < CAM_KEYS.length; i++) {
      const [fTo, sTo, oxTo, oyTo] = CAM_KEYS[i];
      if (fr <= fTo) {
        const [fFrom, sFrom, oxFrom, oyFrom] = CAM_KEYS[i - 1];
        const k = seg(fr, fTo - 0.8 * fps, fTo);
        void fFrom;
        return [sFrom + (sTo - sFrom) * k, oxFrom + (oxTo - oxFrom) * k, oyFrom + (oyTo - oyFrom) * k];
      }
    }
    const last = CAM_KEYS[CAM_KEYS.length - 1];
    return [last[1], last[2], last[3]];
  };
  const [camScale, camOx, camOy] = camAt(frame);

  const ctaIn = seg(frame, 16.9 * fps, 17.4 * fps);
  const ctaPulse = 1 + 0.045 * Math.sin(t * Math.PI * 2 * 1.6) * seg(frame, 17.4 * fps, 18.2 * fps, false);

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: C.cream200, fontFamily: FONT }}>
      <Audio src={staticFile("vo/galau-jurusan-v3.mp3")} />

      {/* KAMERA: semua konten scene di-zoom/pan di sini. Caption di LUAR kamera
          agar teks tetap diam & terbaca. Istirahat scale=1 origin 50/50 =
          framing v2 yang sudah terverifikasi safe-zone. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          scale: `${camScale}`,
          transformOrigin: `${camOx}% ${camOy}%`,
        }}
      >
      {/* blob organik brand — SENGAJA hanya dekorasi background, tidak masuk zona teks */}
      <div
        style={{
          position: "absolute",
          left: -140,
          top: 280,
          width: 380,
          height: 380,
          borderRadius: "50%",
          backgroundColor: C.gold200,
          opacity: 0.45,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -180,
          top: 980,
          width: 460,
          height: 460,
          borderRadius: "50%",
          backgroundColor: C.cream400,
          opacity: 0.9,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -90,
          top: 980,
          width: 300,
          height: 300,
          borderRadius: "50%",
          backgroundColor: C.red100,
          opacity: 0.7,
        }}
      />
      {/* garis aksen red di tepi kiri zona aman */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 270,
          width: 10,
          height: 1220,
          backgroundColor: C.red500,
          borderRadius: "0 6px 6px 0",
        }}
      />

      {/* kartu pilihan jurusan (4.6-8.2s) — kiri; kamera zoom ke sini */}
      {frame >= 4.6 * fps && frame < 8.2 * fps && (
        <div style={{ position: "absolute", left: 60, top: 640, display: "flex", flexDirection: "column", gap: 16 }}>
          <MajorCard label="Kedokteran?" popAt={4.8 * fps} tone={C.red400} />
          <MajorCard label="Teknik Informatika?" popAt={5.7 * fps} tone={C.gold500} />
          <MajorCard label="Psikologi?" popAt={6.6 * fps} tone={C.red600} />
        </div>
      )}

      {/* checklist persiapan (8.2-16.9s) — kanan; kamera zoom ke sini di beat 4 */}
      {frame >= 8.2 * fps && frame < 16.9 * fps && (
        <div
          style={{
            position: "absolute",
            right: 140,
            top: 640,
            display: "flex",
            flexDirection: "column",
            gap: 14,
            alignItems: "flex-end",
          }}
        >
          <CheckItem label="Kenali minatku" at={8.4 * fps} doneAt={13.5 * fps} />
          <CheckItem label="Cari tahu isi jurusannya" at={9.5 * fps} doneAt={14.7 * fps} />
          <CheckItem label="Pelan-pelan, satu-satu" at={10.6 * fps} doneAt={15.9 * fps} />
        </div>
      )}

      {/* karakter utama: CampusStudent BEKU. Wadah diperkecil (1350x900 -> 1013x675,
          scale 0.75) & lantai kaki di y=1300 agar TIDAK menimpa caption (y=1340). */}
      <div
        style={{
          position: "absolute",
          left: 33,
          top: 643,
          width: 1013,
          height: 675,
          scale: `${0.94 + 0.06 * seg(frame, 0.1 * fps, 0.8 * fps)}`,
          transformOrigin: "50% 100%",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "18%",
            right: "10%",
            bottom: "4%",
            height: 22,
            borderRadius: "50%",
            backgroundColor: "rgba(23,13,10,0.14)",
          }}
        />
        <CampusStudent pose={pose} expression={expression} waveAmp={waveAmp} nod={nod} phase={phase} />
      </div>

      {/* HOOK — y 290..560, di dalam safe-zone (atas mulai 270) */}
      <div
        style={{
          position: "absolute",
          top: 290,
          left: 60,
          right: 140,
          textAlign: "center",
          opacity: titleIn,
          scale: `${Math.max(0.001, Math.min(1.12, titlePop))}`,
        }}
      >
        <div
          style={{
            display: "inline-block",
            backgroundColor: C.red500,
            color: C.cream50,
            fontSize: 27,
            fontWeight: 800,
            letterSpacing: 2,
            borderRadius: 999,
            padding: "8px 26px",
            marginBottom: 16,
          }}
        >
          BARU LULUS SMA? 🎓
        </div>
        <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.12, color: C.dark500 }}>
          Mau kuliah,{" "}
          <span
            style={{
              display: "inline-block",
              backgroundColor: C.gold400,
              color: C.dark900,
              borderRadius: 14,
              padding: "0 16px 3px",
              boxShadow: `0 6px 0 ${C.gold600}`,
            }}
          >
            bingung jurusan?
          </span>
        </div>
        <div style={{ fontSize: 31, fontWeight: 600, color: C.dark400, marginTop: 14, lineHeight: 1.3 }}>
          Kurang persiapan itu wajar — bukan berarti kamu nggak bisa.
        </div>
      </div>

      {/* CTA akhir — y ~560, masih jauh di atas karakter */}
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 140,
          top: 618,
          display: "flex",
          justifyContent: "center",
          opacity: ctaIn,
          translate: `0px ${(1 - ctaIn) * 24}px`,
          scale: `${ctaPulse}`,
        }}
      >
        <div
          style={{
            backgroundColor: C.red500,
            color: C.cream50,
            fontSize: 33,
            fontWeight: 900,
            borderRadius: 999,
            padding: "16px 42px",
            boxShadow: "0 16px 34px rgba(185,35,35,0.35)",
            whiteSpace: "nowrap",
          }}
        >
          Pelan-pelan ya — kamu nggak sendirian →
        </div>
      </div>

      </div>
      {/* caption VO — y 1340..~1450, kaki karakter di y=1300, bawah 1490+ kosong */}
      <CaptionBar frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};

export const GalauJurusanV3Composition = () => (
  <Composition
    id="GalauJurusanV3"
    component={GalauSceneV3}
    durationInFrames={630}
    fps={30}
    width={1080}
    height={1920}
  />
);
