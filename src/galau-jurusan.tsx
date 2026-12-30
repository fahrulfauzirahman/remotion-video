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
import { CampusStudent, type ExprName, type PoseName } from "./campus-student";

/**
 * VIDEO: Galau Pilih Jurusan — 34 detik, VO penuh + caption.
 * Karakter: CampusStudent BEKU (tag freeze-campus-student-2026-12-31),
 * hanya badan atas yang dimainkan. VO: public/vo/galau-jurusan.mp3
 * (scripts/galau-vo.py). 1020 frame @30fps, 1080x1920.
 *
 * Beat (sesuai naskah):
 *  0-6s   "Sebentar lagi lulus, tapi jurusannya masih belum tahu."        thinking
 *  6-13s  "Lihat teman sudah pilih, kamu malah makin galau."             kartu jurusan, thinking->neutral
 * 13-20s  "Bukan karena kamu nggak mampu... belum sempat mempersiapkan."  checklist kosong, neutral/blink
 * 20-28s  "Mulai dari yang kecil: kenali minatmu..."                      smile, checklist tercentang
 * 28-34s  "Pelan-pelan ya. Kamu nggak sendirian."                         laugh + lambaian forearm, CTA
 */

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
const OUT = Easing.bezier(0.16, 1, 0.3, 1);

const seg = (frame: number, from: number, to: number, useEase = true) =>
  interpolate(frame, [from, to], [0, 1], useEase ? { ...clamp, easing: OUT } : clamp);

const FONT_STACK =
  '"Inter","DM Sans","Segoe UI",system-ui,-apple-system,Roboto,"Helvetica Neue",Arial,sans-serif';

const INK = "#12324F";
const MUTED = "#5B7A94";

// ------------------------------------------------------------------ caption

const CAPTIONS: { from: number; text: string }[] = [
  { from: 12, text: "Sebentar lagi lulus, tapi jurusannya masih belum tahu." },
  { from: 180, text: "Lihat teman sudah pilih, kamu malah makin galau." },
  { from: 402, text: "Bukan karena kamu nggak mampu. Kamu cuma belum sempat mempersiapkan." },
  { from: 612, text: "Mulai dari yang kecil: kenali minatmu, cari tahu isi jurusannya, pelan-pelan." },
  { from: 852, text: "Pelan-pelan ya. Kamu nggak sendirian." },
];

const CaptionBar: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const active = [...CAPTIONS].reverse().find((c) => frame >= c.from) ?? CAPTIONS[0];
  const inT = seg(frame, active.from, active.from + 0.45 * fps);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 210,
        bottom: 150,
        opacity: inT,
        translate: `0px ${(1 - inT) * 24}px`,
        backgroundColor: "rgba(18,30,45,0.88)",
        borderRadius: 28,
        padding: "22px 30px",
        boxShadow: "0 18px 40px rgba(18,50,79,0.35)",
      }}
    >
      <div style={{ fontSize: 33, lineHeight: 1.4, fontWeight: 700, color: "#fff" }}>{active.text}</div>
    </div>
  );
};

// ------------------------------------------------------------------ props adegan

const MajorCard: React.FC<{ label: string; popAt: number; tone: string }> = ({ label, popAt, tone }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - popAt, fps, config: { damping: 12, stiffness: 170, mass: 0.9 } });
  const t = frame / fps;
  const bob = Math.sin(t * 1.4 + popAt) * 6;
  return (
    <div
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 22,
        padding: "16px 22px",
        boxShadow: "0 14px 30px rgba(18,50,79,0.22)",
        display: "flex",
        alignItems: "center",
        gap: 14,
        scale: `${Math.max(0.001, Math.min(1.15, s))}`,
        translate: `0px ${bob}px`,
      }}
    >
      <div style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: tone }} />
      <div style={{ fontSize: 30, fontWeight: 800, color: INK, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
};

const CheckItem: React.FC<{ label: string; at: number; doneAt: number }> = ({ label, at, doneAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - at, fps, config: { damping: 13, stiffness: 180, mass: 0.85 } });
  const done = seg(frame, doneAt, doneAt + 0.3 * fps);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        backgroundColor: "rgba(255,255,255,0.94)",
        borderRadius: 18,
        padding: "14px 18px",
        boxShadow: "0 10px 24px rgba(18,50,79,0.18)",
        scale: `${Math.max(0.001, Math.min(1.15, pop))}`,
        opacity: Math.max(0.001, Math.min(1, pop)),
      }}
    >
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: 10,
          backgroundColor: done > 0.5 ? "#3E9B4F" : "transparent",
          border: done > 0.5 ? "3px solid #3E9B4F" : "3px solid #B9CBD9",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 22,
          fontWeight: 900,
        }}
      >
        {done > 0.5 ? "✓" : ""}
      </div>
      <div style={{ fontSize: 27, fontWeight: 700, color: INK, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
};

// ------------------------------------------------------------------ latar

const Cloud: React.FC<{ x: number; y: number; s: number; drift: number }> = ({ x, y, s, drift }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 170 * s, height: 56 * s, translate: `${drift}px 0px` }}>
    <svg viewBox="0 0 170 56" width="100%" height="100%" style={{ display: "block" }}>
      <ellipse cx={45} cy={38} rx={38} ry={18} fill="#fff" opacity={0.95} />
      <ellipse cx={85} cy={26} rx={34} ry={22} fill="#fff" />
      <ellipse cx={125} cy={38} rx={38} ry={18} fill="#fff" opacity={0.95} />
    </svg>
  </div>
);

const Building: React.FC<{ x: number; y: number; w: number; h: number; tone: string; delay: number }> = ({
  x,
  y,
  w,
  h,
  tone,
  delay,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - delay, fps, config: { damping: 13, stiffness: 180, mass: 0.85 } });
  const cols = Math.max(2, Math.floor(w / 44));
  const rows = Math.max(4, Math.floor(h / 52));
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        backgroundColor: tone,
        borderRadius: "18px 18px 0 0",
        scale: `${Math.max(0.001, Math.min(1.18, pop))}`,
        transformOrigin: "50% 100%",
        padding: 16,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols},1fr)`, gap: 10 }}>
        {Array.from({ length: cols * rows }).map((_, i) => (
          <div
            key={i}
            style={{
              height: 30,
              borderRadius: 7,
              backgroundColor: i % 3 === 0 ? "rgba(255,217,61,0.85)" : "rgba(255,255,255,0.75)",
            }}
          />
        ))}
      </div>
    </div>
  );
};

const Tree: React.FC<{ x: number; y: number; s: number; tone: string; delay: number }> = ({ x, y, s, tone, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - delay, fps, config: { damping: 13, stiffness: 180, mass: 0.85 } });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 90 * s,
        height: 150 * s,
        scale: `${Math.max(0.001, Math.min(1.18, pop))}`,
        transformOrigin: "50% 100%",
      }}
    >
      <svg viewBox="0 0 90 150" width="100%" height="100%" style={{ display: "block" }}>
        <rect x={41} y={96} width={9} height={50} rx={4} fill="#8A5A33" />
        <circle cx={45} cy={52} r={38} fill={tone} />
        <circle cx={28} cy={66} r={24} fill={tone} opacity={0.85} />
        <circle cx={63} cy={66} r={24} fill={tone} opacity={0.85} />
      </svg>
    </div>
  );
};

// ------------------------------------------------------------------ scene

const GalauScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const camX = interpolate(frame, [0.5 * fps, 30 * fps], [0, -60], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const camFar = camX * 0.35;

  const titleIn = seg(frame, 0.3 * fps, 1.0 * fps);

  // ---- koreografi (karakter beku: hanya badan atas) ----
  const pose: PoseName = frame < 28 * fps ? "hold" : "wave";
  const blinkOn = (t % 2.7) > 2.55 && t > 1.2;
  const expression: ExprName = blinkOn
    ? "blink"
    : frame < 10 * fps
      ? "thinking"
      : frame < 20 * fps
        ? "neutral"
        : frame < 28 * fps
          ? "smile"
          : "laugh";
  const waveAmp = seg(frame, 28.2 * fps, 28.9 * fps) * (1 - seg(frame, 32.6 * fps, 33.4 * fps));
  const nod = seg(frame, 29.2 * fps, 29.9 * fps) * (1 - seg(frame, 30.4 * fps, 31.1 * fps)) * 5;
  const phase = t * Math.PI * 2 * 0.35; // idle halus

  const ctaIn = seg(frame, 28.4 * fps, 29.2 * fps);
  const ctaPulse = 1 + 0.03 * Math.sin(t * Math.PI * 2 * 0.9) * seg(frame, 29.2 * fps, 30 * fps, false);

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#9CC8EC", fontFamily: FONT_STACK }}>
      <Audio src={staticFile("vo/galau-jurusan.mp3")} />

      {/* langit */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg,#7FB2E0 0%,#A8D2F2 42%,#CFE6F8 68%,#E8F3FB 100%)",
          translate: `${camFar}px 0px`,
          width: "116%",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 90,
          top: 96,
          width: 150,
          height: 150,
          borderRadius: "50%",
          backgroundColor: "#FFD93D",
          boxShadow: "0 0 0 26px rgba(255,217,61,0.28), 0 0 0 54px rgba(255,217,61,0.14)",
        }}
      />
      <Cloud x={120} y={150} s={1} drift={Math.sin(t * 0.6) * 12} />
      <Cloud x={640} y={240} s={0.65} drift={Math.sin(t * 0.45 + 2) * 10} />

      {/* kota jauh */}
      <div style={{ position: "absolute", inset: 0, translate: `${camFar}px 0px`, width: "116%" }}>
        <Building x={60} y={760} w={180} h={430} tone="#B7D4EE" delay={0.3 * fps} />
        <Building x={270} y={700} w={210} h={490} tone="#A9CBE9" delay={0.45 * fps} />
        <Building x={520} y={790} w={170} h={400} tone="#C2DCF3" delay={0.6 * fps} />
        <Building x={720} y={720} w={200} h={470} tone="#B7D4EE" delay={0.75 * fps} />
        <Building x={950} y={800} w={170} h={390} tone="#A9CBE9" delay={0.9 * fps} />
      </div>

      {/* tanah + jalan */}
      <div
        style={{
          position: "absolute",
          left: -80,
          right: -80,
          bottom: 0,
          height: 700,
          backgroundColor: "#7FC97F",
          translate: `${camX}px 0px`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -80,
          right: -80,
          bottom: 0,
          height: 300,
          backgroundColor: "#F2C894",
          borderTop: "6px solid rgba(150,105,60,0.35)",
          backgroundImage: "repeating-linear-gradient(90deg, rgba(150,105,60,0.20) 0 4px, transparent 4px 170px)",
          translate: `${camX}px 0px`,
        }}
      />

      <Tree x={70} y={880} s={1.15} tone="#3E9B4F" delay={1.1 * fps} />
      <Tree x={330} y={920} s={0.85} tone="#55B96A" delay={1.5 * fps} />
      <Tree x={820} y={890} s={1.05} tone="#3E9B4F" delay={1.9 * fps} />
      <Tree x={1000} y={950} s={0.8} tone="#55B96A" delay={2.3 * fps} />

      {/* kartu pilihan jurusan (6-13s) — jauh dari wajah (wajah ~x430-650, y1010-1180) */}
      {frame >= 6 * fps && frame < 21 * fps && (
        <div style={{ position: "absolute", left: 56, top: 700, display: "flex", flexDirection: "column", gap: 18 }}>
          <MajorCard label="Kedokteran?" popAt={6.2 * fps} tone="#FF6B6B" />
          <MajorCard label="Teknik Informatika?" popAt={7.4 * fps} tone="#4EA8DE" />
          <MajorCard label="Psikologi?" popAt={8.6 * fps} tone="#3E9B4F" />
        </div>
      )}

      {/* checklist persiapan (13-28s) — kanan atas, jauh dari wajah */}
      {frame >= 13 * fps && frame < 28.5 * fps && (
        <div style={{ position: "absolute", right: 56, top: 690, display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-end" }}>
          <CheckItem label="Kenali minatku" at={13.2 * fps} doneAt={20.6 * fps} />
          <CheckItem label="Cari tahu isi jurusannya" at={14.4 * fps} doneAt={22.6 * fps} />
          <CheckItem label="Pelan-pelan, satu-satu" at={15.6 * fps} doneAt={24.6 * fps} />
        </div>
      )}

      {/* karakter utama: CampusStudent BEKU, framing sama dengan demo */}
      <div
        style={{
          position: "absolute",
          left: -135,
          bottom: 142,
          width: 1350,
          height: 900,
          scale: `${0.94 + 0.06 * seg(frame, 0.3 * fps, 1.1 * fps)}`,
          transformOrigin: "50% 100%",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "18%",
            right: "10%",
            bottom: "4%",
            height: 26,
            borderRadius: "50%",
            backgroundColor: "rgba(18,50,79,0.18)",
          }}
        />
        <CampusStudent pose={pose} expression={expression} waveAmp={waveAmp} nod={nod} phase={phase} />
      </div>

      {/* judul atas — safe zone */}
      <div
        style={{
          position: "absolute",
          top: 280,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: titleIn,
          translate: `0px ${(1 - titleIn) * 30}px`,
          fontSize: 62,
          fontWeight: 900,
          lineHeight: 1.15,
          color: INK,
          padding: "0 70px",
        }}
      >
        Lulus sebentar lagi…{" "}
        <span
          style={{
            display: "inline-block",
            backgroundColor: "#FFD93D",
            color: "#12324F",
            borderRadius: 16,
            padding: "0 18px 4px",
            boxShadow: "0 6px 0 rgba(153,110,0,0.35)",
          }}
        >
          jurusannya?
        </span>
      </div>
      <div
        style={{
          position: "absolute",
          top: 430,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: titleIn,
          fontSize: 32,
          fontWeight: 600,
          color: MUTED,
          padding: "0 90px",
          lineHeight: 1.35,
        }}
      >
        Buat calon mahasiswa yang lagi galau — kamu nggak sendirian.
      </div>

      {/* CTA akhir */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 560,
          display: "flex",
          justifyContent: "center",
          opacity: ctaIn,
          translate: `0px ${(1 - ctaIn) * 28}px`,
          scale: `${ctaPulse}`,
        }}
      >
        <div
          style={{
            backgroundColor: "#12324F",
            color: "#fff",
            fontSize: 34,
            fontWeight: 900,
            borderRadius: 999,
            padding: "18px 44px",
            boxShadow: "0 16px 34px rgba(18,50,79,0.35)",
            whiteSpace: "nowrap",
          }}
        >
          Pelan-pelan ya — kamu nggak sendirian →
        </div>
      </div>

      {/* caption VO */}
      <CaptionBar frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};

export const GalauJurusanComposition = () => (
  <Composition
    id="GalauJurusan"
    component={GalauScene}
    durationInFrames={1020}
    fps={30}
    width={1080}
    height={1920}
  />
);
