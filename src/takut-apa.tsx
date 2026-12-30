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
 * VIDEO: "Kamu Sebenarnya Takut Apa?" — 30 detik, 900 frame @30fps, 1080x1920.
 * Target: mahasiswa & fresh graduate 18–25. Konsep: fear of falling behind.
 * Format: direct-to-camera, satu talent = CampusStudent BEKU
 * (tag freeze-campus-student-2026-12-31; nilai karakter TIDAK diubah —
 * hanya wadah luarnya yang di-scale/digeser untuk membingkai close-up talent).
 *
 * Teknik kamera (senior motion-graphic style) — kamera menggerakkan TALENT,
 * bukan seluruh frame:
 *  - Scene TIDAK di-scale global. Zoom = scale wadah talent dari tumpuan kaki
 *    (transform-origin bawah-tengah) + translate, jadi kaki tidak pernah
 *    terdorong ke bawah caption dan teks tidak pernah kepotong zoom.
 *  - Judul hook, stempel "KETINGGALAN?", panel LinkedIn, pill CTA, dan caption
 *    SEMUA di luar talent — statis & terbaca (seperti lower-third broadcast).
 *  - Hook 0–3s: punch-in 1.0→1.22x ke wajah; stempel pop lalu fade saat punch selesai.
 *  - Tension 4–8.8s: talent scale 1.12x + geser KIRI 130px, panel LinkedIn
 *    slide-in di kanan (x≤940) dan feed men-scroll mengikuti VO
 *    (kerja → bisnis → S2) — wajah bebas, tidak tertutup panel.
 *  - "Terus kamu?" 8.8s: panel slide-out PERGI, talent whip kembali ke tengah
 *    scale 1.28x — tatap kamera.
 *  - Twist 11.5–16.8s: close-up intim + KARTU REFRAMING di atas ("Bukan kamu
 *    tertinggal." — kata "tertinggal" dicoret merah saat VO-nya berjalan),
 *    tanda tanya melayang halus di kiri talent.
 *  - Follow 16.8–20.9s: talent geser kiri; 3 kartu arah orang lain pop
 *    bergantian (kerja/bisnis/S2) dengan panah bergerak, lalu chip kompas
 *    "Kamu di mana?" — jarum berputar & menetap.
 *  - Payoff 20.9–26.1s: SLOW PUSH-IN 1.36→1.40x; panel RUTE KAMU — jalur
 *    dashed MENGGAMBAR SENDIRI dari "KAMU" ke pin tujuan, lalu 3 chips
 *    discovery (suka/kuat/butuh) pop satu-satu.
 *  - CTA 26.1s: PULL-BACK ke framing lebar 1.0x, pose lambaian, judul kembali,
 *    DUA KARTU PILIHAN interaktif (mimpi sendiri vs ekspektasi orang lain)
 *    muncul bergantian di atas pill komentar.
 * Safe-zone Reels penuh: konten y=270..1490, x=60..940.
 * Frame terverifikasi: kaki talent y≤1318 selalu (caption mulai y=1340),
 * rambut close-up terendah y≈294 (di bawah header IG 270px), judul hook
 * tidak pernah kepotong karena di luar kamera.
 *
 * VO: public/vo/takut-apa.mp3 (scripts/takut-vo.py, GadisNeural +25% pitch +4Hz).
 */

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const INOUT = Easing.inOut(Easing.cubic);

const seg = (frame: number, from: number, to: number, useEase = true) =>
  interpolate(frame, [from, to], [0, 1], useEase ? { ...clamp, easing: OUT } : clamp);

// ------------------------------------------------------------------- timing

const T = {
  panelIn: 4.0,
  scrollStart: 4.4,
  terus: 8.8,
  twistNod: 11.9,
  cta: 26.1,
};

const CAPTIONS: { from: number; text: string }[] = [
  { from: 9, text: "Teman-temanmu mulai sukses. Kamu masih bingung mau jadi apa?" },
  { from: 126, text: "Ada yang udah kerja. Ada yang bangun bisnis. Ada yang lanjut S2." },
  { from: 264, text: "Terus kamu?" },
  { from: 345, text: "Tapi pernah kepikiran nggak, mungkin masalahnya bukan kamu tertinggal?" },
  { from: 504, text: "Mungkin kamu cuma terlalu sibuk ngikutin arah hidup orang lain." },
  { from: 627, text: "Karena sebelum tahu mau ke mana, kamu perlu tahu apa yang sebenarnya kamu mau." },
  { from: 783, text: "Sekarang jujur. Kamu lagi ngejar mimpi sendiri, atau ekspektasi orang lain?" },
];

const CaptionBar: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const active = [...CAPTIONS].reverse().find((c) => frame >= c.from) ?? CAPTIONS[0];
  const inT = seg(frame, active.from, active.from + 0.3 * fps);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 180,
        top: 1340,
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

// ---------------------------------------------------------- panel LinkedIn

type FeedItem = {
  initials: string;
  name: string;
  role: string;
  msg: string;
  tone: string;
};

const FEED: FeedItem[] = [
  { initials: "RA", name: "Rani Anggraini", role: "Product Designer · Jakarta", msg: "Baru mulai kerja pertama! 🎉", tone: C.red500 },
  { initials: "BP", name: "Bima Prasetyo", role: "Founder · Kopi Nusantara", msg: "Outlet ke-3 resmi dibuka ☕", tone: C.gold600 },
  { initials: "SA", name: "Sinta Ayu", role: "MSc Student · Belanda", msg: "Accepted! Lanjut S2 tahun ini ✈️", tone: C.red400 },
  { initials: "DI", name: "Dimas Intan", role: "Software Engineer · Bandung", msg: "Promosi jadi senior engineer 🚀", tone: C.gold500 },
  { initials: "NT", name: "Nadia Tirta", role: "Content Strategist · Surabaya", msg: "100K followers pertama! Terima kasih 🙏", tone: C.red600 },
];

const FeedCard: React.FC<{ item: FeedItem }> = ({ item }) => (
  <div
    style={{
      backgroundColor: C.cream50,
      border: `2px solid ${C.cream500}`,
      borderRadius: 18,
      padding: "16px 18px",
      boxShadow: "0 10px 22px rgba(23,13,10,0.10)",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: "50%",
          backgroundColor: item.tone,
          color: C.cream50,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 21,
          fontWeight: 900,
          flexShrink: 0,
        }}
      >
        {item.initials}
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 27, fontWeight: 900, color: C.dark500, lineHeight: 1.15 }}>{item.name}</div>
        <div style={{ fontSize: 20, fontWeight: 600, color: C.dark400, lineHeight: 1.25 }}>{item.role}</div>
      </div>
    </div>
    <div style={{ fontSize: 24, fontWeight: 600, color: C.dark500, marginTop: 10, lineHeight: 1.35 }}>{item.msg}</div>
    <div style={{ display: "flex", gap: 22, marginTop: 12, fontSize: 20, fontWeight: 700, color: C.dark300 }}>
      <span>👍 Suka</span>
      <span>💬 Komentar</span>
      <span> ↗ Bagikan</span>
    </div>
  </div>
);

// ------------------------------------------------------- kamera talent

type TalentKey = { f: number; s: number; tx: number; ty: number };

/** [frame, scale, translateX, translateY] — dihitung dari framing v2 terverifikasi:
 *  wide: kaki y=1318, rambut y≈690. Scale dari origin bawah-tengah wadah
 *  (kaki diam di tempat), ty negatif mengangkat talent untuk close-up. */
const TALENT_KEYS: TalentKey[] = [
  { f: 0, s: 1.0, tx: 0, ty: 0 }, // wide pembuka
  { f: 90, s: 1.18, tx: 0, ty: -25 }, // hook: punch-in ke wajah (0–3s)
  { f: 150, s: 1.1, tx: -130, ty: -20 }, // tension: geser kiri, panel masuk
  { f: 264, s: 1.1, tx: -130, ty: -20 }, // tahan sampai "Terus kamu?"
  { f: 300, s: 1.24, tx: 0, ty: -45 }, // whip kembali ke tengah, tatap kamera
  { f: 345, s: 1.3, tx: 0, ty: -60 }, // twist: close-up intim (kartu reframing di atas)
  { f: 504, s: 1.32, tx: -35, ty: -62 }, // follow: geser kiri, beri ruang panel arah
  { f: 627, s: 1.36, tx: -55, ty: -70 }, // payoff: panel rute di kanan
  { f: 783, s: 1.4, tx: -55, ty: -80 }, // payoff: slow push-in terus-menerus
  { f: 840, s: 1.0, tx: 0, ty: 0 }, // CTA: pull-back ke lebar
  { f: 900, s: 1.0, tx: 0, ty: 0 },
];

const talentAt = (frame: number): TalentKey => {
  if (frame <= TALENT_KEYS[0].f) return TALENT_KEYS[0];
  for (let i = 1; i < TALENT_KEYS.length; i++) {
    const to = TALENT_KEYS[i];
    if (frame <= to.f) {
      const from = TALENT_KEYS[i - 1];
      const k = interpolate(frame, [from.f, to.f], [0, 1], { ...clamp, easing: INOUT });
      return {
        f: frame,
        s: from.s + (to.s - from.s) * k,
        tx: from.tx + (to.tx - from.tx) * k,
        ty: from.ty + (to.ty - from.ty) * k,
      };
    }
  }
  return TALENT_KEYS[TALENT_KEYS.length - 1];
};


// ------------------------------------------- ilustrasi pasca-LinkedIn

/** Tanda tanya melayang halus (twist) — muncul & hilang perlahan, di belakang talent. */
const FloatingQuestions: React.FC<{ fade: number }> = ({ fade }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const spots = [
    { x: 105, size: 56, tone: C.gold600 },
    { x: 198, size: 44, tone: C.red400 },
    { x: 148, size: 36, tone: C.gold500 },
  ];
  return (
    <>
      {spots.map((sp, i) => {
        const cycle = (t * 0.16 + i * 0.37) % 1;
        const y = 940 - cycle * 300;
        const op = Math.sin(cycle * Math.PI) * 0.5 * fade;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: sp.x,
              top: y,
              fontSize: sp.size,
              fontWeight: 900,
              color: sp.tone,
              opacity: op,
              rotate: `${Math.sin(t * 1.3 + i * 2) * 10}deg`,
            }}
          >
            ?
          </div>
        );
      })}
    </>
  );
};

/** Kartu kecil "arah orang lain" — pop masuk, panah ➜ bergerak terus. */
const FollowChip: React.FC<{ icon: string; title: string; sub: string; at: number; idx: number }> = ({
  icon,
  title,
  sub,
  at,
  idx,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pop = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 180, mass: 0.85 } });
  const arrowX = Math.sin(t * 3.2 + idx * 1.7) * 7;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        backgroundColor: C.cream50,
        border: `2px solid ${C.cream500}`,
        borderRadius: 16,
        padding: "11px 15px",
        boxShadow: "0 10px 22px rgba(23,13,10,0.12)",
        opacity: Math.max(0.001, Math.min(1, pop)),
        scale: `${Math.max(0.001, Math.min(1.12, pop))}`,
        translate: `${(1 - Math.min(1, Math.max(0, pop))) * 60}px 0px`,
      }}
    >
      <div style={{ fontSize: 30, lineHeight: 1 }}>{icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 23, fontWeight: 900, color: C.dark500, lineHeight: 1.15 }}>{title}</div>
        <div style={{ fontSize: 19, fontWeight: 600, color: C.dark400, lineHeight: 1.2 }}>{sub}</div>
      </div>
      <div style={{ fontSize: 26, fontWeight: 900, color: C.red500, translate: `${arrowX}px 0px` }}>➜</div>
    </div>
  );
};

/** Chip discovery pada panel rute — pop + centang gold muncul setelahnya. */
const RouteChip: React.FC<{ icon: string; label: string; at: number }> = ({ icon, label, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - at, fps, config: { damping: 13, stiffness: 190, mass: 0.8 } });
  const done = seg(frame, at + 0.35 * fps, at + 0.6 * fps);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 11,
        backgroundColor: C.cream100,
        border: `2px solid ${C.cream500}`,
        borderRadius: 14,
        padding: "10px 14px",
        opacity: Math.max(0.001, Math.min(1, pop)),
        scale: `${Math.max(0.001, Math.min(1.1, pop))}`,
        translate: `${(1 - Math.min(1, Math.max(0, pop))) * 40}px 0px`,
      }}
    >
      <div style={{ fontSize: 25, lineHeight: 1 }}>{icon}</div>
      <div style={{ flex: 1, fontSize: 23, fontWeight: 800, color: C.dark500 }}>{label}</div>
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: "50%",
          backgroundColor: done > 0.5 ? C.gold500 : "transparent",
          border: done > 0.5 ? `3px solid ${C.gold500}` : `3px solid ${C.cream600}`,
          color: C.dark900,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 17,
          fontWeight: 900,
        }}
      >
        {done > 0.5 ? "✓" : ""}
      </div>
    </div>
  );
};

/** Peta rute: jalur dashed menggambar dari KAMU ke pin TUJUANMU mengikuti progress. */
const RouteMap: React.FC<{ progress: number }> = ({ progress }) => {
  const pinIn = interpolate(progress, [0.76, 0.98], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg viewBox="0 0 260 190" width="100%" height={190} style={{ display: "block" }}>
      {/* jalur alternatif samar */}
      <path d="M25 155 C90 60 170 150 225 38" fill="none" stroke={C.dark200} strokeWidth={4} strokeDasharray="2 10" strokeLinecap="round" opacity={0.7} />
      {/* jalur utama yang menggambar sendiri */}
      <path
        d="M25 155 C80 150 78 82 135 85 C185 88 205 58 225 38"
        fill="none"
        stroke={C.red500}
        strokeWidth={6}
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray={100}
        strokeDashoffset={100 * (1 - progress)}
      />
      {/* titik awal */}
      <circle cx={25} cy={155} r={11} fill={C.red500} stroke="#fff" strokeWidth={4} />
      {/* pin tujuan */}
      <g transform={`translate(225 40) scale(${0.4 + 0.6 * pinIn})`} opacity={pinIn}>
        <polygon points="-8,2 8,2 0,20" fill={C.gold600} />
        <circle cx={0} cy={-8} r={13} fill={C.gold400} stroke={C.dark900} strokeWidth={3} />
        <circle cx={0} cy={-8} r={5} fill={C.dark900} />
      </g>
    </svg>
  );
};

/** Kartu pilihan CTA — pop bergantian, pulse halus setelah masuk. */
const ChoiceBar: React.FC<{ icon: string; label: string; sub: string; at: number; idx: number; hot: boolean }> = ({
  icon,
  label,
  sub,
  at,
  idx,
  hot,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pop = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 180, mass: 0.85 } });
  const settled = seg(frame, at + 0.5 * fps, at + 1.1 * fps, false);
  const pulse = 1 + 0.016 * Math.sin(t * Math.PI * 2 * 1.1 + idx * 2.2) * settled;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        backgroundColor: hot ? C.cream50 : "rgba(255,252,248,0.82)",
        border: hot ? `3px solid ${C.gold500}` : `3px solid ${C.cream500}`,
        borderRadius: 20,
        padding: "13px 22px",
        boxShadow: "0 14px 28px rgba(23,13,10,0.14)",
        opacity: Math.max(0.001, Math.min(1, pop)),
        scale: `${Math.max(0.001, Math.min(1.12, pop)) * pulse}`,
        translate: `${(1 - Math.min(1, Math.max(0, pop))) * -50}px 0px`,
      }}
    >
      <div style={{ fontSize: 34, lineHeight: 1 }}>{icon}</div>
      <div style={{ flex: 1, textAlign: "left" }}>
        <div style={{ fontSize: 29, fontWeight: 900, color: C.dark500, lineHeight: 1.15 }}>{label}</div>
        <div style={{ fontSize: 21, fontWeight: 600, color: C.dark400 }}>{sub}</div>
      </div>
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: "50%",
          border: hot ? `5px solid ${C.red500}` : `5px solid ${C.cream600}`,
          flexShrink: 0,
        }}
      />
    </div>
  );
};

// ------------------------------------------------------------------- scene

const TakutScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // --- koreografi karakter beku (hanya badan atas; kaki tetap diam) ---
  const pose: PoseName = frame >= T.cta * fps ? "wave" : "hold";
  const blinkOn = (t % 2.6) > 2.45 && t > 1.0;
  let expression: ExprName;
  if (blinkOn) expression = "blink";
  else if (frame < 10 * fps) expression = "surprised"; // hook + tension + "Terus kamu?"
  else if (frame < 16.8 * fps) expression = "thinking"; // twist: mikir
  else if (frame < T.cta * fps) expression = "neutral"; // payoff: tenang, jujur
  else expression = "laugh"; // CTA: ramah, tanya balik

  const waveAmp =
    seg(frame, T.cta * fps, (T.cta + 0.7) * fps) * (1 - seg(frame, 29.0 * fps, 29.8 * fps));
  const nodTwist =
    seg(frame, T.twistNod * fps, (T.twistNod + 0.35) * fps) *
    (1 - seg(frame, (T.twistNod + 0.6) * fps, (T.twistNod + 0.95) * fps)) *
    4;
  const nodCTA =
    seg(frame, (T.cta + 0.5) * fps, (T.cta + 0.85) * fps) *
    (1 - seg(frame, (T.cta + 1.1) * fps, (T.cta + 1.45) * fps)) *
    5;
  const phase = t * Math.PI * 2 * 0.5;

  // --- kamera talent + parallax background halus ---
  const talent = talentAt(frame);
  const microDriftY =
    frame >= 345 && frame < 783 ? Math.sin(t * Math.PI * 2 * 0.18) * 6 : 0;
  const introScale = 0.94 + 0.06 * seg(frame, 0.1 * fps, 0.8 * fps);
  const bgTx = talent.tx * 0.25;
  const bgTy = talent.ty * 0.25;

  // --- panel LinkedIn: masuk 4s, scroll mengikuti VO, pergi 8.8s ---
  const panelIn = seg(frame, T.panelIn * fps, (T.panelIn + 0.7) * fps);
  const panelOut = seg(frame, T.terus * fps, (T.terus + 0.7) * fps);
  const panelVisible = panelIn > 0.001 && panelOut < 0.999;
  const scrollY = interpolate(frame, [T.scrollStart * fps, 8.3 * fps], [0, -640], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });

  // --- judul hook: tampil di awal, fade saat panel/twist, kembali saat CTA wide ---
  const titleIn = seg(frame, 0.1 * fps, 0.6 * fps);
  const titleGone = 1 - seg(frame, 3.8 * fps, 4.3 * fps);
  const titleBack = seg(frame, 27.2 * fps, 28.0 * fps);
  const titleOpacity = titleIn * Math.max(titleGone, titleBack);

  // --- stempel hook "KETINGGALAN?": pop 0.35s, fade sebelum punch selesai ---
  const hookPop = spring({
    frame: frame - 0.35 * fps,
    fps,
    config: { damping: 10, stiffness: 170, mass: 0.85 },
  });
  const hookOut = 1 - seg(frame, 2.3 * fps, 2.8 * fps);
  const hookScale = Math.max(0.001, Math.min(1.15, hookPop)) * (0.85 + 0.15 * hookOut);

  // --- ilustrasi pasca-LinkedIn (twist → follow → payoff → cta) ---
  const twistIn = seg(frame, 10.2 * fps, 11.0 * fps);
  const twistOut = seg(frame, 16.2 * fps, 16.8 * fps);
  const strike = seg(frame, 13.4 * fps, 14.0 * fps);
  const followIn = seg(frame, 16.8 * fps, 17.5 * fps) * (1 - seg(frame, 20.3 * fps, 20.9 * fps));
  const needleSpin = interpolate(frame, [18.6 * fps, 19.8 * fps], [0, 720], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const routeIn = seg(frame, 20.9 * fps, 21.5 * fps) * (1 - seg(frame, 25.6 * fps, 26.1 * fps));
  const routeProg = seg(frame, 21.3 * fps, 23.2 * fps);
  const pinPulse = 1 + 0.05 * Math.sin(t * Math.PI * 2 * 1.6) * seg(frame, 23.3 * fps, 24.0 * fps, false);
  const ctaCardsIn =
    seg(frame, 28.3 * fps, 28.8 * fps) * (1 - seg(frame, 29.55 * fps, 29.95 * fps));

  // --- pill komentar CTA ---
  const ctaIn = seg(frame, (T.cta + 0.3) * fps, (T.cta + 0.8) * fps);
  const ctaPulse = 1 + 0.035 * Math.sin(t * Math.PI * 2 * 1.4) * seg(frame, (T.cta + 0.8) * fps, (T.cta + 1.6) * fps, false);

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: C.cream200, fontFamily: FONT }}>
      <Audio src={staticFile("vo/takut-apa.mp3")} />

      {/* latar + parallax kamera halus (mengikuti kamera talent) */}
      <div style={{ position: "absolute", inset: 0, translate: `${bgTx}px ${bgTy}px` }}>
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
      </div>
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

      {/* TALENT — satu-satunya yang di-zoom kamera (dari tumpuan kaki) */}
      <div
        style={{
          position: "absolute",
          left: 33,
          top: 643,
          width: 1013,
          height: 675,
          scale: `${introScale * talent.s}`,
          translate: `${talent.tx}px ${talent.ty + microDriftY}px`,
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
        <CampusStudent
          pose={pose}
          expression={expression}
          waveAmp={waveAmp}
          nod={nodTwist + nodCTA}
          phase={phase}
        />
      </div>

      {/* panel LinkedIn (4–9.5s) — statis di kanan, feed scroll di dalamnya */}
      {panelVisible && (
        <div
          style={{
            position: "absolute",
            right: 140,
            top: 600,
            width: 430,
            opacity: panelIn * (1 - panelOut),
            translate: `${(1 - panelIn) * 600 + panelOut * 600}px 0px`,
          }}
        >
          <div
            style={{
              backgroundColor: C.dark700,
              color: C.cream100,
              fontSize: 24,
              fontWeight: 900,
              letterSpacing: 1.5,
              borderRadius: "18px 18px 0 0",
              padding: "12px 20px",
            }}
          >
            LinkedIn · Baru saja
          </div>
          <div style={{ height: 460, overflow: "hidden", borderRadius: "0 0 18px 18px" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 16,
                padding: 16,
                backgroundColor: C.cream300,
                translate: `0px ${scrollY}px`,
              }}
            >
              {FEED.map((item) => (
                <FeedCard key={item.name} item={item} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* judul hook — di luar kamera, tidak pernah kepotong */}
      <div
        style={{
          position: "absolute",
          top: 290,
          left: 60,
          right: 140,
          textAlign: "center",
          opacity: titleOpacity,
          translate: `0px ${(1 - titleOpacity) * -18}px`,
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
          KAMU SEBENARNYA TAKUT APA?
        </div>
        <div style={{ fontSize: 50, fontWeight: 900, lineHeight: 1.12, color: C.dark500 }}>
          Temanmu sukses.{" "}
          <span style={{ color: C.red500 }}>Kamu kapan?</span>
        </div>
      </div>

      {/* stempel layar hook: KETINGGALAN? */}
      {frame < 2.9 * fps && (
        <div
          style={{
            position: "absolute",
            top: 422,
            left: 60,
            right: 140,
            textAlign: "center",
            opacity: hookOut,
            scale: `${hookScale}`,
            rotate: "-2deg",
          }}
        >
          <span
            style={{
              display: "inline-block",
              backgroundColor: C.gold400,
              color: C.dark900,
              fontSize: 62,
              fontWeight: 900,
              letterSpacing: 2,
              borderRadius: 20,
              padding: "6px 30px 10px",
              boxShadow: `0 8px 0 ${C.gold600}, 0 22px 40px rgba(23,13,10,0.25)`,
            }}
          >
            KETINGGALAN?
          </span>
        </div>
      )}


      {/* tanda tanya melayang (twist) — di belakang talent */}
      <FloatingQuestions fade={twistIn * (1 - twistOut)} />

      {/* KARTU REFRAMING (twist 10.2–16.8s): "tertinggal" dicoret saat VO twist */}
      {frame >= 10.2 * fps && frame < 16.8 * fps && (
        <div
          style={{
            position: "absolute",
            left: 60,
            right: 140,
            top: 452,
            zIndex: 20,
            display: "flex",
            justifyContent: "center",
            opacity: twistIn * (1 - twistOut),
            translate: `${(1 - twistIn) * -40 + twistOut * 40}px 0px`,
            scale: `${0.94 + 0.06 * twistIn}`,
          }}
        >
          <div
            style={{
              backgroundColor: C.dark700,
              borderRadius: 22,
              padding: "16px 30px",
              boxShadow: "0 18px 40px rgba(23,13,10,0.30)",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 25, fontWeight: 800, letterSpacing: 2, color: C.gold400 }}>BUKAN KAMU</div>
            <div style={{ fontSize: 44, fontWeight: 900, color: C.cream100, lineHeight: 1.15, marginTop: 4 }}>
              <span style={{ position: "relative", display: "inline-block" }}>
                <span style={{ color: C.red400 }}>tertinggal</span>
                <span
                  style={{
                    position: "absolute",
                    left: -4,
                    right: -4,
                    top: "56%",
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: C.red500,
                    scale: `${Math.max(0.001, strike)} 1`,
                    transformOrigin: "0% 50%",
                  }}
                />
              </span>
              .
            </div>
          </div>
        </div>
      )}

      {/* PANEL ARAH ORANG LAIN (follow 16.8–20.9s) — talent sudah geser kiri */}
      {frame >= 16.8 * fps && frame < 20.9 * fps && (
        <div
          style={{
            position: "absolute",
            right: 140,
            top: 600,
            width: 430,
            opacity: followIn,
            translate: `${(1 - followIn) * 520}px 0px`,
          }}
        >
          <div
            style={{
              backgroundColor: C.red500,
              color: C.cream50,
              fontSize: 24,
              fontWeight: 900,
              letterSpacing: 1.5,
              borderRadius: "18px 18px 0 0",
              padding: "12px 20px",
            }}
          >
            ARAH HIDUP ORANG LAIN ➜
          </div>
          <div
            style={{
              height: 460,
              backgroundColor: C.cream300,
              borderRadius: "0 0 18px 18px",
              padding: 16,
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <FollowChip icon="💼" title="Udah kerja" sub="gaji & promosi" at={17.1 * fps} idx={0} />
            <FollowChip icon="☕" title="Bangun bisnis" sub="outlet berikutnya" at={18.0 * fps} idx={1} />
            <FollowChip icon="🎓" title="Lanjut S2" sub="kampus luar negeri" at={18.9 * fps} idx={2} />
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                backgroundColor: C.dark700,
                borderRadius: 16,
                padding: "11px 16px",
                marginTop: 4,
              }}
            >
              <svg viewBox="0 0 48 48" width={36} height={36}>
                <circle cx={24} cy={24} r={20} fill={C.cream100} />
                <g transform={`rotate(${needleSpin} 24 24)`}>
                  <polygon points="24,9 29,24 19,24" fill={C.red500} />
                  <polygon points="24,39 29,24 19,24" fill={C.dark400} />
                </g>
                <circle cx={24} cy={24} r={4} fill={C.dark700} />
              </svg>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 23, fontWeight: 900, color: C.cream100, lineHeight: 1.15 }}>
                  Terus kamu di mana?
                </div>
                <div style={{ fontSize: 19, fontWeight: 600, color: C.cream600 }}>
                  kompasnya nggak bergerak…
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PANEL RUTE KAMU (payoff 20.9–26.1s) — jalur menggambar sendiri */}
      {frame >= 20.9 * fps && frame < 26.1 * fps && (
        <div
          style={{
            position: "absolute",
            right: 140,
            top: 600,
            width: 430,
            opacity: routeIn,
            translate: `${(1 - routeIn) * 520}px 0px`,
          }}
        >
          <div
            style={{
              backgroundColor: C.gold500,
              color: C.dark900,
              fontSize: 24,
              fontWeight: 900,
              letterSpacing: 1.5,
              borderRadius: "18px 18px 0 0",
              padding: "12px 20px",
            }}
          >
            RUTE KAMU SENDIRI 🧭
          </div>
          <div
            style={{
              height: 460,
              backgroundColor: C.cream50,
              border: `2px solid ${C.cream500}`,
              borderTop: "none",
              borderRadius: "0 0 18px 18px",
              padding: 16,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 21,
                fontWeight: 900,
                color: C.dark500,
              }}
            >
              <span>● KAMU</span>
              <span style={{ scale: `${pinPulse}` }}>📍 TUJUANMU</span>
            </div>
            <RouteMap progress={routeProg} />
            <RouteChip icon="❤️" label="Apa yang aku suka?" at={23.4 * fps} />
            <RouteChip icon="💪" label="Apa kelebihanku?" at={24.2 * fps} />
            <RouteChip icon="🎯" label="Apa yang kubutuhkan?" at={24.9 * fps} />
          </div>
        </div>
      )}

      {/* DUA KARTU PILIHAN (cta 26.1–30s) — di bawah pill komentar */}
      {frame >= T.cta * fps && ctaCardsIn > 0.001 && (
        <div
          style={{
            position: "absolute",
            left: 60,
            right: 180,
            top: 700,
            display: "flex",
            flexDirection: "column",
            gap: 14,
            opacity: ctaCardsIn,
          }}
        >
          <ChoiceBar
            icon="✨"
            label="Mimpi sendiri"
            sub="yang benar-benar kamu mau"
            at={28.35 * fps}
            idx={0}
            hot
          />
          <ChoiceBar
            icon="👀"
            label="Ekspektasi orang lain"
            sub="kataannya… harus gini, harus gitu"
            at={28.75 * fps}
            idx={1}
            hot={false}
          />
        </div>
      )}

      {/* pill komentar (CTA 26.4s+) */}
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
            fontSize: 34,
            fontWeight: 900,
            borderRadius: 999,
            padding: "16px 42px",
            boxShadow: "0 16px 34px rgba(185,35,35,0.35)",
            whiteSpace: "nowrap",
          }}
        >
          Jawab di komentar 👇
        </div>
      </div>

      {/* caption VO — di luar kamera, y 1340..~1450 */}
      <CaptionBar frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};

export const TakutApaComposition = () => (
  <Composition
    id="TakutApa"
    component={TakutScene}
    durationInFrames={900}
    fps={30}
    width={1080}
    height={1920}
  />
);
