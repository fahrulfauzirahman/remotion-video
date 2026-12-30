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
 * VIDEO v2: Galau Pilih Jurusan — "Baru lulus SMA, mau kuliah, bingung jurusan?"
 * 25 detik @30fps (750 frame), 1080x1920. VO cepat (+10%) + caption sinkron.
 * File TERPISAH dari GalauJurusan (34s) agar versi lama tetap bisa dibandingkan.
 *
 * Revisi v2 vs v1 (sesuai feedback user):
 *  - Hook 3 detik pertama: teks besar + VO langsung nyebut masalahnya.
 *  - Safe-zone Reels DIPATUHI PENUH: konten hanya di y=270..1490, x=60..940.
 *    Atas (0-270) & bawah (1490-1920) KOSONG (hanya background cream).
 *  - Palet + font elevateCAMPUS: theme.ts (C) + DM Sans (FONT).
 *    Background cream200, aksen gold200/red200, teks dark500, caption dark700.
 *  - Karakter CampusStudent BEKU (tag freeze-campus-student-2026-12-31):
 *    nilainya TIDAK diubah; hanya wadah luarnya diperkecil & diangkat
 *    ke dalam safe-zone (lantai karakter di y=1300, jauh di atas caption y=1340).
 *
 * Beat (27s timeline, VO 25s + 2s ekor):
 *  0-5s   hook "Baru lulus SMA? Mau kuliah, tapi bingung pilih jurusan?"  thinking
 *  5-10s  "Lihat teman sudah pilih, kamu makin galau. Wajar kok."         kartu jurusan
 * 10-15s  "Bukan nggak mampu — kamu cuma belum sempat mempersiapkan diri." checklist kosong
 * 15-21s  "Mulai dari yang kecil: kenali minatmu, cari tahu isi jurusannya." smile, checklist tercentang
 * 21-27s  "Pelan-pelan ya. Kamu nggak sendirian — bisa kok!"               laugh + lambaian, CTA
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
  { from: 9, text: "Baru lulus SMA? Mau kuliah, tapi bingung pilih jurusan?" },
  { from: 165, text: "Lihat teman sudah pilih, kamu makin galau. Wajar, kok." },
  { from: 315, text: "Bukan nggak mampu — kamu cuma belum sempat mempersiapkan diri." },
  { from: 465, text: "Mulai dari yang kecil: kenali minatmu, cari tahu isi jurusannya." },
  { from: 645, text: "Pelan-pelan ya. Kamu nggak sendirian — bisa kok!" },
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

const GalauSceneV2: React.FC = () => {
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
  const pose: PoseName = frame < 21 * fps ? "hold" : "wave";
  const blinkOn = (t % 2.4) > 2.25 && t > 1.0;
  const expression: ExprName = blinkOn
    ? "blink"
    : frame < 8 * fps
      ? "thinking"
      : frame < 15 * fps
        ? "neutral"
        : frame < 21 * fps
          ? "smile"
          : "laugh";
  const waveAmp = seg(frame, 21.5 * fps, 22.2 * fps) * (1 - seg(frame, 25.6 * fps, 26.4 * fps));
  const nod = seg(frame, 22.2 * fps, 22.9 * fps) * (1 - seg(frame, 23.4 * fps, 24.1 * fps)) * 5;
  const phase = t * Math.PI * 2 * 0.4;

  const ctaIn = seg(frame, 21.5 * fps, 21.95 * fps);
  const ctaPulse = 1 + 0.03 * Math.sin(t * Math.PI * 2 * 1.1) * seg(frame, 22.4 * fps, 23.2 * fps, false);

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: C.cream200, fontFamily: FONT }}>
      <Audio src={staticFile("vo/galau-jurusan-v2.mp3")} />

      {/* blob organik brand — SENGAJA hanya dekorasi background, tidak masuk zona teks */}
      <div
        style={{
          position: "absolute",
          left: -140,
          top: -110,
          width: 440,
          height: 440,
          borderRadius: "50%",
          backgroundColor: C.gold200,
          opacity: 0.55,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -180,
          bottom: 120,
          width: 520,
          height: 520,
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

      {/* kartu pilihan jurusan (5-10.5s) — kiri, dalam safe-zone, jauh dari wajah */}
      {frame >= 5 * fps && frame < 10.5 * fps && (
        <div style={{ position: "absolute", left: 60, top: 640, display: "flex", flexDirection: "column", gap: 16 }}>
          <MajorCard label="Kedokteran?" popAt={5.2 * fps} tone={C.red400} />
          <MajorCard label="Teknik Informatika?" popAt={6.3 * fps} tone={C.gold500} />
          <MajorCard label="Psikologi?" popAt={7.4 * fps} tone={C.red600} />
        </div>
      )}

      {/* checklist persiapan (10.5-21s) — kanan, x hingga 940 */}
      {frame >= 10.5 * fps && frame < 21 * fps && (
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
          <CheckItem label="Kenali minatku" at={10.7 * fps} doneAt={15.7 * fps} />
          <CheckItem label="Cari tahu isi jurusannya" at={11.8 * fps} doneAt={17.4 * fps} />
          <CheckItem label="Pelan-pelan, satu-satu" at={12.9 * fps} doneAt={19.1 * fps} />
        </div>
      )}

      {/* karakter utama: CampusStudent BEKU. Wadah diperkecil (1350x900 -> 1013x675,
          scale 0.75) & lantai kaki di y=1300 agar TIDAK menimpa caption (y=1340). */}
      <div
        style={{
          position: "absolute",
          left: 33,
          top: 625,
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
          top: 558,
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

      {/* caption VO — y 1340..~1450, kaki karakter di y=1300, bawah 1490+ kosong */}
      <CaptionBar frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};

export const GalauJurusanV2Composition = () => (
  <Composition
    id="GalauJurusanV2"
    component={GalauSceneV2}
    durationInFrames={810}
    fps={30}
    width={1080}
    height={1920}
  />
);
