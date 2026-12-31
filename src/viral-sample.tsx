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
import {
  CampusVariantStudent,
  CAMPUS_VARIANT_META,
  type CampusVariantName,
} from "./campus-student-variants";
import type { ExprName, PoseName } from "./campus-student";

/**
 * SAMPLE VIRAL — "Lima Jurusan, Satu Masa Depan Kamu" (30s, 900f @30fps, 1080x1920).
 * Audience SMA & mahasiswa. Pakai kelima varian template CampusVariantStudent
 * (rig CampusStudent BEKU tidak diubah — hanya wadahnya yang di-scale/digeser
 * untuk kamera). Teknik kamera TALENT-ONLY seperti TakutApa: scene tidak
 * di-scale global; hanya wadah talent yang di-scale dari tumpuan kaki +
 * translate, jadi teks/caption tidak pernah kepotong zoom dan kaki tidak
 * pernah terdorong ke zona caption.
 *
 * Alur (ikut beat VO public/vo/viral-sample.mp3, GadisNeural +25% pitch +4Hz):
 *  - 0–3.3s HOOK: Campus Girl punch-in, stempel "KAMU YANG MANA?" + judul.
 *  - 3.8–8.5s: Medical & Scientist masuk satu-satu dari samping (tag nama).
 *  - 8.9–13.6s: Business masuk + SMA (skala 0.84) muncul paling akhir,
 *    bingung — pertanyaan "kuliah di mana?" langsung kena pain point SMA.
 *  - 13.9–18.4s TWIST: whip ke SMA close-up, kartu reframing
 *    "BUKAN JURUSANNYA YANG SALAH." (kata "jurusannya" dicoret merah).
 *  - 18.9–23.8s PAYOFF: 3 chips pertanyaan pop berurutan (minat/kuat/hidup).
 *  - 24.1–26.9s: PULL-BACK lebar — kelima varian berjajar (cast full),
 *    baris selesai satu-satu: "Jurusannya datang sendiri."
 *  - 27–30s CTA: lambaian, pill komentar "KOMEN JURUSAN IMPIANMU ↓",
 *    hashtag solid.
 * Safe-zone Reels: konten y=270..1490, x=60..940; caption mulai y1340.
 * Frame-verify CI: wajah tidak tertutup kartu, kaki tidak masuk caption.
 */

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const INOUT = Easing.inOut(Easing.cubic);

const seg = (frame: number, from: number, to: number, useEase = true) =>
  interpolate(frame, [from, to], [0, 1], useEase ? { ...clamp, easing: OUT } : clamp);

const fpsOf = (s: number) => Math.round(s * 30);

// --------------------------------------------------------------------- timing

const T = {
  hook: 0.3,
  medicalIn: 3.8,
  scientistIn: 5.9,
  businessIn: 8.9,
  smaIn: 11.0,
  twist: 13.9,
  payoff: 18.9,
  pullback: 24.1,
  cta: 27.0,
};

const CAPTIONS: { from: number; text: string }[] = [
  { from: fpsOf(0.3), text: "Lima jurusan, satu masa depan. Kamu yang mana?" },
  { from: fpsOf(3.8), text: "Ada yang mau jadi dokter, ada yang mau jadi ilmuwan." },
  { from: fpsOf(8.9), text: "Ada yang mau kaya raya jadi pebisnis, ada yang masih SMA dan bingung mau kuliah di mana." },
  { from: fpsOf(13.9), text: "Stop! Bukan jurusannya yang salah. Kamu cuma belum kenal cara kerjamu sendiri." },
  { from: fpsOf(18.9), text: "Mulai dari sini: minatmu apa, kuatmu di mana, dan mau hidup seperti apa lima tahun lagi?" },
  { from: fpsOf(24.1), text: "Tiga jawaban itu, jurusannya datang sendiri." },
  { from: fpsOf(27.0), text: "Komen jurusan impianmu di bawah, kita bedah bareng!" },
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

// ------------------------------------------------------------- kamera talent

type TalentKey = { f: number; s: number; tx: number; ty: number };

/** [frame, scale, translateX, translateY] — framing dasar mengikuti TakutApa
 *  (wide: kaki y≈1318, rambut y≈690). Wadah talent 1013x675 di left:33 top:643,
 *  scale dari tumpuan kaki (50% 100%). */
const TALENT_KEYS: TalentKey[] = [
  { f: 0, s: 1.0, tx: 0, ty: 0 }, // hook wide
  { f: fpsOf(3), s: 1.18, tx: 0, ty: -25 }, // hook punch-in ke wajah
  { f: fpsOf(4.2), s: 1.04, tx: -60, ty: -10 }, // medical masuk: beri ruang kanan
  { f: fpsOf(8.9), s: 1.0, tx: 0, ty: 0 }, // business masuk
  { f: fpsOf(11.2), s: 1.0, tx: 55, ty: 0 }, // SMA masuk: geser kanan, ruang kiri
  { f: fpsOf(13.9), s: 1.24, tx: 0, ty: -45 }, // twist: whip ke SMA close-up
  { f: fpsOf(18.9), s: 1.28, tx: 0, ty: -55 }, // payoff: tetap dekat, chips di atas
  { f: fpsOf(24.1), s: 0.92, tx: 0, ty: 0 }, // pull-back lebar (cast 5 tampil)
  { f: fpsOf(27.0), s: 0.95, tx: 0, ty: 0 }, // CTA: sedikit push-in ramah
  { f: 900, s: 0.95, tx: 0, ty: 0 },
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

// ------------------------------------------------------------------- karakter

const ACCENT: Record<CampusVariantName, string> = {
  female: "#A63A69",
  sma: "#2563B8",
  scientist: "#355C8A",
  business: "#27364F",
  medical: "#0F766E",
};

const TAG_LABEL: Record<CampusVariantName, string> = {
  female: "MBAK MAHASISWA",
  sma: "BARU LULUS SMA",
  scientist: "CALON ILMUWAN",
  business: "CALON BOS",
  medical: "CALON DOKTER",
};

const TalentRig: React.FC<{
  variant: CampusVariantName;
  pose: PoseName;
  expression: ExprName;
  waveAmp: number;
  nod: number;
  phase: number;
}> = ({ variant, pose, expression, waveAmp, nod, phase }) => (
  <CampusVariantStudent
    variant={variant}
    pose={pose}
    expression={expression}
    waveAmp={waveAmp}
    nod={nod}
    phase={phase}
  />
);

/** Talent utama: satu wadah 1013x675 (framing TakutApa), varian berganti per beat. */
const HeroTalent: React.FC<{
  frame: number;
  fps: number;
  talent: TalentKey;
  variant: CampusVariantName;
  pose: PoseName;
  expression: ExprName;
  waveAmp: number;
  nod: number;
  phase: number;
  microDriftY: number;
  introScale: number;
}> = ({ frame, talent, variant, pose, expression, waveAmp, nod, phase, microDriftY, introScale }) => {
  const tagIn = seg(frame, fpsOf(3.9), fpsOf(4.4));
  const tagOut = 1 - seg(frame, fpsOf(7.9), fpsOf(8.4));
  const tagVis = variant === "medical" ? tagIn * tagOut : 0;
  return (
    <>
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
        <TalentRig variant={variant} pose={pose} expression={expression} waveAmp={waveAmp} nod={nod} phase={phase} />
      </div>
      {tagVis > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 620,
            top: 830,
            opacity: tagVis,
            translate: `${(1 - tagIn) * 60}px 0px`,
            backgroundColor: ACCENT.medical,
            color: C.cream50,
            borderRadius: 999,
            padding: "8px 20px",
            fontSize: 23,
            fontWeight: 900,
            letterSpacing: 1.2,
            boxShadow: "0 10px 22px rgba(23,13,10,0.25)",
          }}
        >
          {TAG_LABEL.medical} 🩺
        </div>
      )}
    </>
  );
};

/** Karakter samping yang slide-in (medical/scientist/business/sma versi cast). */
const SideCharacter: React.FC<{
  variant: CampusVariantName;
  from: number;
  outAt?: number;
  expression: ExprName;
  waveAmp: number;
  phase: number;
  anchor: "right" | "left";
}> = ({ variant, from, outAt, expression, waveAmp, phase, anchor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const inT = spring({ frame: frame - fpsOf(from), fps, config: { damping: 13, stiffness: 170, mass: 0.9 } });
  const inC = Math.max(0, Math.min(1.15, inT));
  const outT = outAt !== undefined ? seg(frame, fpsOf(outAt), fpsOf(outAt) + 0.5) : 0;
  const stillVisible = frame >= fpsOf(from) && (outAt === undefined || frame < fpsOf(outAt) + 0.5);
  if (!stillVisible) return null;

  const meta = CAMPUS_VARIANT_META[variant];
  const slide = (1 - Math.min(1, inT)) * (anchor === "right" ? 380 : -380) + outT * (anchor === "right" ? 380 : -380);
  const bobY = Math.sin(t * Math.PI * 2 * 0.5 + variant.length) * 3;

  return (
    <div
      style={{
        position: "absolute",
        right: anchor === "right" ? 60 : undefined,
        left: anchor === "left" ? 60 : undefined,
        top: 800,
        width: 330,
        height: 220,
        opacity: Math.max(0.001, Math.min(1, inT)) * (1 - outT),
        scale: `${Math.max(0.001, inC) * meta.scale}`,
        translate: `${slide}px ${bobY}px`,
        transformOrigin: "50% 100%",
      }}
    >
      <CampusVariantStudent
        variant={variant}
        pose="hold"
        expression={expression}
        waveAmp={waveAmp}
        nod={0}
        phase={phase}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: -14,
          translate: "-50% 0px",
          backgroundColor: ACCENT[variant],
          color: C.cream50,
          borderRadius: 999,
          padding: "5px 14px",
          fontSize: 19,
          fontWeight: 900,
          letterSpacing: 0.8,
          whiteSpace: "nowrap",
          boxShadow: "0 8px 18px rgba(23,13,10,0.22)",
        }}
      >
        {TAG_LABEL[variant]}
      </div>
    </div>
  );
};

/** Cast penuh di pull-back (24.1–30s): kelima varian sejajar, pop berurutan. */
const CastLine: React.FC<{ active: boolean }> = ({ active }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (!active) return null;
  const order: CampusVariantName[] = ["sma", "female", "scientist", "business", "medical"];
  return (
    <>
      {order.map((v, i) => {
        const at = fpsOf(T.pullback) + i * Math.round(0.42 * fps);
        const pop = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 180, mass: 0.85 } });
        const popC = Math.max(0, Math.min(1.14, pop));
        const meta = CAMPUS_VARIANT_META[v];
        const bounce = pop > 0.98 ? Math.abs(Math.sin(t * Math.PI * 2 * 0.9 + i * 1.3)) * 8 : 0;
        const ctaWave = seg(frame, fpsOf(T.cta), fpsOf(T.cta) + 0.6) * (1 - seg(frame, fpsOf(29.2), fpsOf(29.9)));
        return (
          <div
            key={v}
            style={{
              position: "absolute",
              left: 70 + i * 176,
              top: 900,
              width: 170,
              height: 113,
              opacity: Math.max(0.001, Math.min(1, pop)),
              scale: `${Math.max(0.001, popC) * meta.scale}`,
              translate: `0px ${-bounce}px`,
              transformOrigin: "50% 100%",
            }}
          >
            <CampusVariantStudent
              variant={v}
              pose={ctaWave > 0.05 && i % 2 === 0 ? "wave" : "hold"}
              expression={ctaWave > 0.05 && i % 2 === 0 ? "laugh" : "smile"}
              waveAmp={ctaWave * (i % 2 === 0 ? 1 : 0)}
              nod={0}
              phase={t * Math.PI * 2 * 0.5 + i * 0.9}
            />
          </div>
        );
      })}
    </>
  );
};

/** Chips pertanyaan payoff — pop berurutan + centang gold. */
const PayoffChip: React.FC<{ icon: string; title: string; sub: string; at: number }> = ({ icon, title, sub, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 190, mass: 0.8 } });
  const done = seg(frame, at + 0.4 * fps, at + 0.65 * fps);
  const popC = Math.max(0.001, Math.min(1.12, pop));
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        backgroundColor: C.cream50,
        border: `2px solid ${C.cream500}`,
        borderRadius: 18,
        padding: "11px 16px",
        boxShadow: "0 12px 24px rgba(23,13,10,0.12)",
        opacity: Math.max(0.001, Math.min(1, pop)),
        scale: `${popC}`,
        translate: `${(1 - Math.min(1, Math.max(0, pop))) * 50}px 0px`,
      }}
    >
      <div style={{ fontSize: 32, lineHeight: 1 }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 25, fontWeight: 900, color: C.dark500, lineHeight: 1.15 }}>{title}</div>
        <div style={{ fontSize: 19, fontWeight: 600, color: C.dark400 }}>{sub}</div>
      </div>
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: "50%",
          backgroundColor: done > 0.5 ? C.gold500 : "transparent",
          border: done > 0.5 ? `3px solid ${C.gold500}` : `3px solid ${C.cream600}`,
          color: C.dark900,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 18,
          fontWeight: 900,
        }}
      >
        {done > 0.5 ? "✓" : ""}
      </div>
    </div>
  );
};

// --------------------------------------------------------------------- scene

const ViralScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // --- varian hero berganti per beat VO ---
  let hero: CampusVariantName = "female";
  if (frame >= fpsOf(T.twist)) hero = "sma";
  else if (frame >= fpsOf(T.businessIn)) hero = "female";
  else if (frame >= fpsOf(T.scientistIn)) hero = "scientist";
  else if (frame >= fpsOf(T.medicalIn)) hero = "medical";

  // --- ekspresi & pose per beat ---
  const blinkOn = (t % 2.6) > 2.45 && t > 1.0;
  const pose: PoseName = frame >= fpsOf(T.cta) || hero === "female" && frame < fpsOf(T.medicalIn) ? "wave" : "hold";
  let expression: ExprName;
  if (blinkOn) expression = "blink";
  else if (frame < fpsOf(T.medicalIn)) expression = "surprised"; // hook: kaget
  else if (frame < fpsOf(T.businessIn)) expression = "laugh"; // dokter/ilmuwan: ceria
  else if (frame < fpsOf(T.twist)) expression = "surprised"; // bisnis + SMA bingung
  else if (frame < fpsOf(T.payoff)) expression = "thinking"; // twist: mikir
  else if (frame < fpsOf(T.cta)) expression = "neutral"; // payoff: tenang jujur
  else expression = "laugh"; // CTA: ramah

  const heroWave =
    seg(frame, fpsOf(0.2), fpsOf(0.9)) *
    (1 - seg(frame, fpsOf(2.9), fpsOf(3.6))) *
    (pose === "wave" ? 1 : 0);
  const ctaWaveHero =
    seg(frame, fpsOf(T.cta), fpsOf(T.cta) + 0.6) * (1 - seg(frame, fpsOf(29.2), fpsOf(29.9)));
  const waveAmp = Math.max(hero === "female" ? heroWave : 0, pose === "wave" ? ctaWaveHero : 0);

  const nodTwist =
    seg(frame, fpsOf(T.twist + 0.3), fpsOf(T.twist + 0.65)) *
    (1 - seg(frame, fpsOf(T.twist + 0.9), fpsOf(T.twist + 1.25))) *
    4;
  const nodCTA =
    seg(frame, fpsOf(T.cta + 0.5), fpsOf(T.cta + 0.85)) *
    (1 - seg(frame, fpsOf(T.cta + 1.1), fpsOf(T.cta + 1.45))) *
    5;

  // --- kamera ---
  const talent = talentAt(frame);
  const microDriftY =
    frame >= fpsOf(T.twist) && frame < fpsOf(T.payoff) ? Math.sin(t * Math.PI * 2 * 0.18) * 6 : 0;
  const introScale = 0.94 + 0.06 * seg(frame, 0.1 * fps, 0.8 * fps);
  const bgTx = talent.tx * 0.25;
  const bgTy = talent.ty * 0.25;

  // --- judul hook & stempel ---
  const titleIn = seg(frame, 0.1 * fps, 0.6 * fps);
  const titleGone = 1 - seg(frame, fpsOf(3.4), fpsOf(3.9));
  const titleBack = seg(frame, fpsOf(27.2), fpsOf(28.0));
  const titleOpacity = titleIn * Math.max(titleGone, titleBack);
  const hookPop = spring({
    frame: frame - Math.round(0.35 * fps),
    fps,
    config: { damping: 10, stiffness: 170, mass: 0.85 },
  });
  const hookOut = 1 - seg(frame, fpsOf(2.3), fpsOf(2.8));
  const hookScale = Math.max(0.001, Math.min(1.15, hookPop)) * (0.85 + 0.15 * hookOut);

  // --- kartu reframing twist ---
  const twistIn = seg(frame, fpsOf(14.2), fpsOf(14.9));
  const twistOut = seg(frame, fpsOf(18.2), fpsOf(18.8));
  const strike = seg(frame, fpsOf(15.2), fpsOf(15.9));

  // --- panel payoff (3 chips) ---
  const payoffIn = seg(frame, fpsOf(T.payoff), fpsOf(T.payoff) + 0.6) * (1 - seg(frame, fpsOf(23.5), fpsOf(24.1)));

  // --- pill CTA ---
  const ctaIn = seg(frame, fpsOf(T.cta + 0.3), fpsOf(T.cta + 0.8));
  const ctaPulse =
    1 + 0.035 * Math.sin(t * Math.PI * 2 * 1.4) * seg(frame, fpsOf(T.cta + 0.8), fpsOf(T.cta + 1.6), false);

  const phase = t * Math.PI * 2 * 0.5;
  const castActive = frame >= fpsOf(T.pullback);

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: C.cream200, fontFamily: FONT }}>
      <Audio src={staticFile("vo/viral-sample.mp3")} />

      {/* latar + parallax kamera halus */}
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

      {/* TALENT utama */}
      <HeroTalent
        frame={frame}
        fps={fps}
        talent={talent}
        variant={hero}
        pose={pose}
        expression={expression}
        waveAmp={waveAmp}
        nod={nodTwist + nodCTA}
        phase={phase}
        microDriftY={microDriftY}
        introScale={introScale}
      />

      {/* karakter samping per beat (keluar sebelum beat berikutnya) */}
      <SideCharacter variant="medical" from={T.medicalIn} outAt={T.scientistIn} expression="laugh" waveAmp={0} phase={phase} anchor="right" />
      <SideCharacter variant="scientist" from={T.scientistIn} outAt={T.businessIn} expression="smile" waveAmp={0} phase={phase} anchor="left" />
      <SideCharacter variant="business" from={T.businessIn} outAt={T.smaIn} expression="smile" waveAmp={0} phase={phase} anchor="right" />
      <SideCharacter variant="sma" from={T.smaIn} outAt={T.twist} expression="surprised" waveAmp={0} phase={phase} anchor="left" />

      {/* cast penuh pull-back */}
      <CastLine active={castActive} />

      {/* judul hook */}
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
          ANAK SMA & MAHASISWA, MERAPAT!
        </div>
        <div style={{ fontSize: 50, fontWeight: 900, lineHeight: 1.12, color: C.dark500 }}>
          Lima jurusan, satu masa depan.{" "}
          <span style={{ color: C.red500 }}>Kamu yang mana?</span>
        </div>
      </div>

      {/* stempel hook */}
      {frame < fpsOf(2.9) && (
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
            KAMU YANG MANA?
          </span>
        </div>
      )}

      {/* KARTU REFRAMING (twist) — di atas, tidak menutupi wajah SMA close-up */}
      {frame >= fpsOf(14.2) && frame < fpsOf(18.9) && (
        <div
          style={{
            position: "absolute",
            left: 60,
            right: 140,
            top: 298,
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
            <div style={{ fontSize: 25, fontWeight: 800, letterSpacing: 2, color: C.gold400 }}>STOP! BUKAN</div>
            <div style={{ fontSize: 44, fontWeight: 900, color: C.cream100, lineHeight: 1.15, marginTop: 4 }}>
              <span style={{ position: "relative", display: "inline-block" }}>
                <span style={{ color: C.red400 }}>jurusannya</span>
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
              </span>{" "}
              yang salah.
            </div>
          </div>
        </div>
      )}

      {/* PANEL PAYOFF (18.9–24.1s): 3 chips pertanyaan, talent tetap close-up */}
      {frame >= fpsOf(T.payoff) && frame < fpsOf(T.pullback) && (
        <div
          style={{
            position: "absolute",
            left: 60,
            right: 140,
            top: 298,
            zIndex: 20,
            display: "flex",
            justifyContent: "center",
            opacity: payoffIn,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 12, width: 640 }}>
            <PayoffChip icon="🎯" title="Minatmu apa?" sub="Hal yang bikin lupa waktu" at={fpsOf(19.2)} />
            <PayoffChip icon="💪" title="Kuatmu di mana?" sub="Skill yang paling sering dipuji" at={fpsOf(20.2)} />
            <PayoffChip icon="🚀" title="Mau hidup seperti apa?" sub="Bayangkan dirimu 5 tahun lagi" at={fpsOf(21.2)} />
          </div>
        </div>
      )}

      {/* pill komentar CTA */}
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 140,
          top: 1120,
          textAlign: "center",
          opacity: ctaIn,
          scale: `${ctaPulse}`,
        }}
      >
        <span
          style={{
            display: "inline-block",
            backgroundColor: C.red500,
            color: C.cream50,
            fontSize: 30,
            fontWeight: 900,
            borderRadius: 999,
            padding: "12px 34px",
            boxShadow: "0 14px 30px rgba(198,40,40,0.35)",
          }}
        >
          KOMEN JURUSAN IMPIANMU 👇
        </span>
        <div style={{ marginTop: 12, fontSize: 22, fontWeight: 700, color: C.dark400 }}>
          #elevateCAMPUS · #anakSMA · #mahasiswa
        </div>
      </div>

      <CaptionBar frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};

export const ViralSampleComposition: React.FC = () => (
  <Composition
    id="ViralSample"
    component={ViralScene}
    durationInFrames={900}
    fps={30}
    width={1080}
    height={1920}
  />
);
