import {
  AbsoluteFill,
  Composition,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/**
 * DEMO FLAT DESIGN — standalone, TANPA template/brand elevateCAMPUS.
 *
 * Sengaja dibuat seringan mungkin untuk dibuktikan lewat GitHub Actions:
 *   - tidak pakai sprite/VO/font brand, semua digambar SVG/CSS di file ini
 *   - 10 detik @30fps = 300 frame, 1080x1920 (Reels)
 *   - satu file, langsung bisa dihapus kalau cuma mau tes
 */

export type FlatDemoProps = {
  titleTop: string;
  titleAccent: string;
  subtitle: string;
  cta: string;
};

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
const OUT = Easing.bezier(0.16, 1, 0.3, 1);

const seg = (frame: number, from: number, to: number, useEase = true) =>
  interpolate(frame, [from, to], [0, 1], useEase ? { ...clamp, easing: OUT } : clamp);

const usePop = (at: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 13, stiffness: 180, mass: 0.85 } });
  return Math.max(0, Math.min(1.18, s));
};

const FONT_STACK =
  '"Inter","DM Sans","Segoe UI",system-ui,-apple-system,Roboto,"Helvetica Neue",Arial,sans-serif';

const INK = "#12324F";
const MUTED = "#5B7A94";

// ------------------------------------------------------------------ pieces

/** Karakter mahasiswa flat (SVG murni) — kepala besar ala ilustrasi referensi. */
const Student: React.FC<{ shirt: string; pants: string; skin: string; hair: string; hijab?: boolean }> = ({
  shirt,
  pants,
  skin,
  hair,
  hijab,
}) => (
  <svg viewBox="0 0 200 340" width="100%" height="100%" style={{ display: "block", overflow: "visible" }}>
    {/* kaki */}
    <rect x={76} y={278} width={18} height={44} rx={8} fill={pants} />
    <rect x={108} y={278} width={18} height={44} rx={8} fill={pants} />
    <ellipse cx={82} cy={328} rx={20} ry={9} fill="#12324F" />
    <ellipse cx={120} cy={328} rx={20} ry={9} fill="#12324F" />
    {/* torso */}
    <rect x={58} y={128} width={84} height={156} rx={26} fill={shirt} />
    {/* lengan */}
    <rect x={40} y={140} width={24} height={104} rx={12} fill={shirt} transform="rotate(10 52 142)" />
    <rect x={136} y={140} width={24} height={104} rx={12} fill={shirt} transform="rotate(-10 148 142)" />
    <circle cx={46} cy={248} r={12} fill={skin} />
    <circle cx={154} cy={248} r={12} fill={skin} />
    {/* leher + kepala */}
    <rect x={88} y={108} width={24} height={30} rx={8} fill={skin} />
    {hijab ? (
      <>
        <path d="M100 8 C58 8 44 44 46 78 C47 100 54 116 66 124 L134 124 C146 116 153 100 154 78 C156 44 142 8 100 8 Z" fill={hair} />
        <ellipse cx={100} cy={74} rx={38} ry={44} fill={skin} />
      </>
    ) : (
      <>
        <ellipse cx={100} cy={74} rx={42} ry={48} fill={skin} />
        <path d="M56 66 C54 26 76 8 102 10 C132 12 148 34 146 68 C138 50 128 44 114 46 C96 49 70 52 56 66 Z" fill={hair} />
      </>
    )}
    {/* wajah */}
    <circle cx={84} cy={78} r={5} fill={INK} />
    <circle cx={116} cy={78} r={5} fill={INK} />
    <path d="M90 98 Q100 106 110 98" fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
    <circle cx={72} cy={92} r={7} fill="#F6A48B" opacity={0.75} />
    <circle cx={128} cy={92} r={7} fill="#F6A48B" opacity={0.75} />
  </svg>
);

const Tree: React.FC<{ x: number; y: number; s: number; tone: string; delay: number }> = ({ x, y, s, tone, delay }) => {
  const pop = usePop(delay);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 90 * s,
        height: 150 * s,
        scale: `${Math.max(0.001, pop)}`,
        transformOrigin: "50% 100%",
      }}
    >
      <svg viewBox="0 0 90 150" width="100%" height="100%" style={{ display: "block" }}>
        <rect x={41} y={96} width={9} height={50} rx={4} fill="#8A5A33" />
        <circle cx={45} cy={52} r={38} fill={tone} />
        <circle cx={26} cy={72} r={24} fill={tone} opacity={0.85} />
        <circle cx={64} cy={72} r={24} fill={tone} opacity={0.85} />
      </svg>
    </div>
  );
};

const Cloud: React.FC<{ x: number; y: number; s: number; drift: number }> = ({ x, y, s, drift }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 190 * s, translate: `${drift}px 0px` }}>
    <svg viewBox="0 0 190 60" width="100%" style={{ display: "block" }}>
      <ellipse cx={48} cy={42} rx={42} ry={17} fill="#fff" />
      <ellipse cx={92} cy={30} rx={40} ry={24} fill="#fff" />
      <ellipse cx={132} cy={43} rx={38} ry={16} fill="#fff" />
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
  const pop = usePop(delay);
  const rows = Math.max(2, Math.floor(h / 46));
  const cols = Math.max(2, Math.floor(w / 42));
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        backgroundColor: tone,
        borderRadius: "10px 10px 0 0",
        scale: `${Math.max(0.001, pop)}`,
        transformOrigin: "50% 100%",
        padding: 16,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 12, height: "100%" }}>
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} style={{ display: "flex", gap: 12, flex: 1 }}>
            {Array.from({ length: cols }).map((_, c) => (
              <div
                key={c}
                style={{
                  flex: 1,
                  borderRadius: 5,
                  backgroundColor: (r + c) % 3 === 0 ? "#FFD93D" : "rgba(255,255,255,0.5)",
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

const Chip: React.FC<{ label: string; at: number; tone: string; fg?: string }> = ({
  label,
  at,
  tone,
  fg = "#fff",
}) => {
  const pop = usePop(at);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bob = Math.sin(((frame - at) / fps) * ((Math.PI * 2) / 2.4)) * 5 * seg(frame, at, at + 0.5 * fps, false);
  return (
    <div
      style={{
        backgroundColor: tone,
        color: fg,
        fontFamily: FONT_STACK,
        fontSize: 27,
        fontWeight: 800,
        borderRadius: 999,
        padding: "12px 26px",
        boxShadow: "0 10px 24px rgba(18,50,79,0.22)",
        scale: `${Math.max(0.001, pop)}`,
        translate: `0px ${bob}px`,
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </div>
  );
};

// ------------------------------------------------------------------ scene

const FlatDemoScene: React.FC<FlatDemoProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // kamera: pan pelan ke kanan lalu berhenti (13.5s-nya scene 10s: pan 0.5s->7s)
  const camX = interpolate(frame, [0.5 * fps, 7 * fps], [0, -70], { ...clamp, easing: Easing.inOut(Easing.quad) });
  // parallax: latar jauh bergerak lebih lambat
  const camFar = camX * 0.35;

  const titleIn = seg(frame, 0.5 * fps, 1.2 * fps);
  const subIn = seg(frame, 1.5 * fps, 2.1 * fps);
  const ctaIn = seg(frame, 7.6 * fps, 8.3 * fps);
  const ctaPulse = 1 + 0.03 * Math.sin(frame / fps * Math.PI * 2 * 0.9) * seg(frame, 8.3 * fps, 9 * fps, false);

  // karakter jalan: dari kiri ke tengah (0.8s -> 3.6s), lalu diam + bob kecil
  const walkT = seg(frame, 0.8 * fps, 3.6 * fps);
  const charX = interpolate(walkT, [0, 1], [-640, 0]);
  const stride = Math.sin(((frame - 0.8 * fps) / fps) * Math.PI * 2 * 1.15);
  const walking = frame > 0.8 * fps && frame < 3.6 * fps ? 1 : 0;
  const legSwing = stride * 14 * walking;
  const charBob = Math.abs(Math.sin(((frame - 0.8 * fps) / fps) * Math.PI * 2 * 1.15)) * 5 * walking
    + Math.sin(frame / fps * (Math.PI * 2 / 2.2)) * 3 * (1 - walking) * seg(frame, 3.6 * fps, 4.2 * fps, false);
  const wave = seg(frame, 4.0 * fps, 4.6 * fps); // lambaikan tangan setelah tiba

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#9CC8EC", fontFamily: FONT_STACK }}>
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
      {/* matahari */}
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
      <Cloud x={120} y={150} s={1} drift={Math.sin(frame / fps * 0.6) * 12} />
      <Cloud x={640} y={240} s={0.65} drift={Math.sin(frame / fps * 0.45 + 2) * 10} />

      {/* kota jauh (parallax lambat) */}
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

      {/* pohon-pohon (pop-in berurutan) */}
      <Tree x={70} y={880} s={1.15} tone="#3E9B4F" delay={1.1 * fps} />
      <Tree x={330} y={920} s={0.85} tone="#55B96A" delay={1.5 * fps} />
      <Tree x={820} y={890} s={1.05} tone="#3E9B4F" delay={1.9 * fps} />
      <Tree x={1000} y={950} s={0.8} tone="#55B96A" delay={2.3 * fps} />

      {/* karakter berjalan masuk */}
      <div
        style={{
          position: "absolute",
          left: 390,
          bottom: 250,
          width: 215,
          height: 366,
          translate: `${charX}px ${-charBob}px`,
          scale: `${0.6 + 0.4 * seg(frame, 0.8 * fps, 1.6 * fps)}`,
        }}
      >
        <svg viewBox="0 0 215 366" width="100%" height="100%" style={{ display: "block", overflow: "visible" }}>
          {/* kaki jalan */}
          <g transform={`rotate(${legSwing} 100 295)`}>
            <rect x={88} y={288} width={19} height={58} rx={9} fill="#2E4A67" />
          </g>
          <g transform={`rotate(${-legSwing} 118 295)`}>
            <rect x={109} y={288} width={19} height={58} rx={9} fill="#2E4A67" />
          </g>
          <ellipse cx={98 + legSwing * 0.4} cy={352} rx={21} ry={9} fill="#12324F" />
          <ellipse cx={118 - legSwing * 0.4} cy={352} rx={21} ry={9} fill="#12324F" />
          {/* torso */}
          <rect x={74} y={138} width={72} height={162} rx={24} fill="#FF6B6B" />
          {/* lengan kiri */}
          <g transform={`rotate(${-legSwing * 0.8} 78 152)`}>
            <rect x={56} y={150} width={24} height={108} rx={12} fill="#FF6B6B" />
            <circle cx={68} cy={262} r={12} fill="#FFD9B3" />
          </g>
          {/* lengan kanan — melambai setelah tiba */}
          <g transform={`rotate(${interpolate(wave, [0, 1], [legSwing * 0.0, -128])} 142 152)`}>
            <rect x={130} y={150} width={24} height={108} rx={12} fill="#FF6B6B" />
            <circle cx={142} cy={262} r={13} fill="#FFD9B3" />
          </g>
          {/* ransel */}
          <rect x={58} y={168} width={34} height={86} rx={14} fill="#FFD93D" />
          {/* leher + kepala */}
          <rect x={98} y={116} width={24} height={30} rx={8} fill="#FFD9B3" />
          <ellipse cx={110} cy={82} rx={44} ry={50} fill="#FFD9B3" />
          <path d="M64 74 C60 30 86 12 112 14 C142 16 158 40 156 76 C146 54 134 46 118 50 C98 55 74 58 64 74 Z" fill="#2B211C" />
          <circle cx={94} cy={86} r={5} fill="#12324F" />
          <circle cx={126} cy={86} r={5} fill="#12324F" />
          <path d="M100 106 Q110 114 120 106" fill="none" stroke="#12324F" strokeWidth={3.4} strokeLinecap="round" />
          <circle cx={80} cy={100} r={7} fill="#F6A48B" opacity={0.8} />
          <circle cx={140} cy={100} r={7} fill="#F6A48B" opacity={0.8} />
        </svg>
      </div>

      {/* dua karakter penggembira (pop-in) */}
      <div style={{ position: "absolute", left: 96, bottom: 236, width: 150, height: 256, scale: `${Math.max(0.001, usePop(2.6 * fps))}`, transformOrigin: "50% 100%" }}>
        <Student shirt="#4EA8DE" pants="#2E4A67" skin="#F5C99B" hair="#2B211C" />
      </div>
      <div style={{ position: "absolute", right: 120, bottom: 236, width: 150, height: 256, scale: `${Math.max(0.001, usePop(3.0 * fps))}`, transformOrigin: "50% 100%" }}>
        <Student shirt="#FFD93D" pants="#8A5A33" skin="#C68642" hair="#21150F" hijab />
      </div>

      {/* chip melayang */}
      <div style={{ position: "absolute", left: 150, top: 1060, display: "flex", gap: 16 }}>
        <Chip label="Kampus" at={2.2 * fps} tone="#12324F" />
        <Chip label="Teman" at={2.7 * fps} tone="#3E9B4F" />
        <Chip label="Masa depan" at={3.2 * fps} tone="#FF6B6B" />
      </div>

      {/* teks utama — di dalam safe-zone Reels */}
      <div
        style={{
          position: "absolute",
          top: 280,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          padding: "0 70px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            opacity: titleIn,
            translate: `0px ${(1 - titleIn) * 30}px`,
            fontSize: 64,
            fontWeight: 900,
            lineHeight: 1.15,
            color: INK,
          }}
        >
          {props.titleTop}{" "}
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
            {props.titleAccent}
          </span>
        </div>
        <div
          style={{
            opacity: subIn,
            translate: `0px ${(1 - subIn) * 24}px`,
            fontSize: 34,
            fontWeight: 600,
            lineHeight: 1.35,
            color: MUTED,
            maxWidth: 780,
          }}
        >
          {props.subtitle}
        </div>
      </div>

      {/* CTA */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1320,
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
          {props.cta}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const FlatDemoComposition = () => (
  <Composition
    id="FlatDemo"
    component={FlatDemoScene}
    durationInFrames={300}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{
      titleTop: "Belajar jadi",
      titleAccent: "lebih seru",
      subtitle: "Flat design digambar pakai kode, dianimasikan per frame — cepat dirender, gampang direvisi.",
      cta: "Coba bikin punyamu →",
    } satisfies FlatDemoProps}
  />
);
