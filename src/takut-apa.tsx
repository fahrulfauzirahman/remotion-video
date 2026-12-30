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
 * hanya wadah luarnya yang di-scaled untuk close-up talent).
 *
 * Teknik kamera (senior motion-graphic style):
 *  - Hook 0–4s: punch-in dari wide ke CLOSE-UP wajah, teks "KETINGGALAN?" pop.
 *  - Tension 4–8.3s: panel LinkedIn muncul di kanan, feed MEN-SCROLL naik
 *    selaras VO (kerja → bisnis → S2); karakter noleh ke panel.
 *  - "Terus kamu?" 8.8–10s: kamera whip-pan balik ke wajah (scale tetap).
 *  - Twist 11.5–20.9s: panel slide-out pergi; close-up intim dengan
 *    micro-drift sinematik + nod kecil di "Tapi pernah kepikiran nggak...".
 *  - Payoff 20.9–26s: SLOW PUSH-IN terus-menerus ke wajah saat VO payoff.
 *  - CTA 26.1–30s: pull-back ke framing lebar, pertanyaan + pill komentar.
 * Caption di LUAR kamera (tetap diam & terbaca). Safe-zone Reels penuh:
 * konten di y=270..1490, x=60..940 (konvensi layout.tsx elevateCAMPUS).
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
  hookEnd: 4.0,
  panelIn: 4.0,
  scrollStart: 4.4,
  terus: 8.8,
  panelOut: 10.0,
  twistNod: 11.9,
  payoff: 20.9,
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
  { initials: "DI", name: "DimasIntan", role: "Software Engineer · Bandung", msg: "Promosi jadi senior engineer 🚀", tone: C.gold500 },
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

// --------------------------------------------------------------- kamera

type CamKey = { f: number; s: number; ox: number; oy: number };

const CAM_KEYS: CamKey[] = [
  { f: 0, s: 1.0, ox: 50, oy: 52 }, // wide pembuka
  { f: 30, s: 1.32, ox: 50, oy: 22 }, // hook: punch-in close-up wajah
  { f: 120, s: 1.3, ox: 42, oy: 24 }, // tension: tahan close-up, panel masuk
  { f: 264, s: 1.3, ox: 50, oy: 22 }, // "Terus kamu?" whip balik ke wajah
  { f: 345, s: 1.26, ox: 50, oy: 24 }, // twist: close-up intim
  { f: 627, s: 1.46, ox: 50, oy: 18 }, // payoff: slow push-in ke wajah
  { f: 783, s: 1.08, ox: 50, oy: 38 }, // CTA: pull-back
  { f: 900, s: 1.0, ox: 50, oy: 52 }, // akhir: framing lebar penuh
];

const camAt = (frame: number, fps: number): [number, number, number] => {
  if (frame <= CAM_KEYS[0].f) return [CAM_KEYS[0].s, CAM_KEYS[0].ox, CAM_KEYS[0].oy];
  for (let i = 1; i < CAM_KEYS.length; i++) {
    const to = CAM_KEYS[i];
    if (frame <= to.f) {
      const from = CAM_KEYS[i - 1];
      const k = interpolate(frame, [from.f, to.f], [0, 1], { ...clamp, easing: INOUT });
      void fps;
      return [
        from.s + (to.s - from.s) * k,
        from.ox + (to.ox - from.ox) * k,
        from.oy + (to.oy - from.oy) * k,
      ];
    }
  }
  const last = CAM_KEYS[CAM_KEYS.length - 1];
  return [last.s, last.ox, last.oy];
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
  else if (frame < 8.8 * fps) expression = "surprised"; // hook + tension: kaget lihat feed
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

  // --- kamera ---
  const [camScaleRaw, camOx, camOy] = camAt(frame, fps);
  const microDrift = frame >= 345 && frame < 783 ? Math.sin(t * Math.PI * 2 * 0.18) * 0.012 : 0;
  const camScale = camScaleRaw + microDrift;

  // --- panel LinkedIn: masuk 4s, scroll mengikuti VO, pergi 10s ---
  const panelIn = seg(frame, T.panelIn * fps, (T.panelIn + 0.7) * fps);
  const panelOut = seg(frame, T.panelOut * fps, (T.panelOut + 0.7) * fps);
  const panelVisible = panelIn > 0.001 && panelOut < 0.999;
  const scrollY = interpolate(frame, [T.scrollStart * fps, 8.3 * fps], [0, -640], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });

  // --- teks hook "KETINGGALAN?" ---
  const hookPop = spring({
    frame: frame - 0.35 * fps,
    fps,
    config: { damping: 10, stiffness: 170, mass: 0.85 },
  });
  const hookOut = 1 - seg(frame, 3.6 * fps, 4.1 * fps);
  const hookScale = Math.max(0.001, Math.min(1.15, hookPop)) * (0.85 + 0.15 * hookOut);

  // --- pill komentar CTA ---
  const ctaIn = seg(frame, (T.cta + 0.3) * fps, (T.cta + 0.8) * fps);
  const ctaPulse = 1 + 0.035 * Math.sin(t * Math.PI * 2 * 1.4) * seg(frame, (T.cta + 0.8) * fps, (T.cta + 1.6) * fps, false);

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: C.cream200, fontFamily: FONT }}>
      <Audio src={staticFile("vo/takut-apa.mp3")} />

      {/* KAMERA: seluruh scene di-zoom/pan di sini. Caption di luar. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          scale: `${camScale}`,
          transformOrigin: `${camOx}% ${camOy}%`,
        }}
      >
        {/* dekorasi brand (hanya di dalam zona aman) */}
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
            left: 0,
            top: 270,
            width: 10,
            height: 1220,
            backgroundColor: C.red500,
            borderRadius: "0 6px 6px 0",
          }}
        />

        {/* karakter talent — wadah di-scale untuk close-up; nilai beku utuh */}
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
          <CampusStudent
            pose={pose}
            expression={expression}
            waveAmp={waveAmp}
            nod={nodTwist + nodCTA}
            phase={phase}
          />
        </div>

        {/* panel LinkedIn (4–10.7s) */}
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

        {/* hook atas */}
        <div
          style={{
            position: "absolute",
            top: 290,
            left: 60,
            right: 140,
            textAlign: "center",
            opacity: seg(frame, 0.1 * fps, 0.6 * fps),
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
          <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.12, color: C.dark500 }}>
            Temanmu sukses.{" "}
            <span style={{ color: C.red500 }}>Kamu kapan?</span>
          </div>
        </div>

        {/* teks layar hook: KETINGGALAN? */}
        {frame < 4.2 * fps && (
          <div
            style={{
              position: "absolute",
              top: 520,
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
                fontSize: 72,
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
