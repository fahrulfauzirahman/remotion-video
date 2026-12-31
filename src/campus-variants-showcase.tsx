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
 * SHOWCASE — CampusVariantsShowcase
 * Kelima varian template dari karakter beku CampusStudent ditampilkan
 * bergantian: female, sma (lebih muda, skala 0.84), scientist,
 * business, medical. Rig, pose, pivot kaki, dan ekspresi identik dengan
 * versi beku (src/campus-student.tsx tidak diubah); yang berubah hanya
 * warna per grup + aksesori (file baru campus-student-variants.tsx).
 * 12 detik @30fps, 1080x1920, konten di dalam safe-zone Reels.
 */

import { CampusVariantStudent, CAMPUS_VARIANT_META, type CampusVariantName } from "./campus-student-variants";
import type { ExprName, PoseName } from "./campus-student";
import { C } from "./brands/elevatecampus/theme";
import { FONT } from "./brands/elevatecampus/font";

const ORDER: CampusVariantName[] = ["female", "sma", "scientist", "business", "medical"];

const ACCENT: Record<CampusVariantName, string> = {
  female: "#A63A69",
  sma: "#2563B8",
  scientist: "#355C8A",
  business: "#27364F",
  medical: "#0F766E",
};

// pose & ekspresi per varian (varian jas lab/bisnis pakai pose hold supaya
// celana/jas terlihat; sisanya wave biar lambaian ikut teruji)
const SHOWCASE: Record<
  CampusVariantName,
  { pose: PoseName; expression: ExprName; waveFrom: number }
> = {
  female: { pose: "wave", expression: "laugh", waveFrom: 0.25 },
  sma: { pose: "wave", expression: "laugh", waveFrom: 0.25 },
  scientist: { pose: "hold", expression: "smile", waveFrom: 99 },
  business: { pose: "hold", expression: "smile", waveFrom: 99 },
  medical: { pose: "wave", expression: "laugh", waveFrom: 0.25 },
};

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const seg = (frame: number, from: number, to: number) =>
  interpolate(frame, [from, to], [0, 1], { ...clamp, easing: OUT });

const SEG_FRAMES = 72; // 2.4 detik per varian

const HeroCharacter: React.FC<{ variant: CampusVariantName; localFrame: number }> = ({
  variant,
  localFrame,
}) => {
  const { fps } = useVideoConfig();
  const cfg = SHOWCASE[variant];
  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 13, stiffness: 170, mass: 0.9 },
  });
  const popClamped = Math.max(0, Math.min(1.16, pop));
  const exit = interpolate(localFrame, [SEG_FRAMES - 9, SEG_FRAMES], [1, 0.86], clamp);
  const alpha = interpolate(localFrame, [SEG_FRAMES - 9, SEG_FRAMES], [1, 0], clamp);
  const waveAmp =
    cfg.waveFrom > 90 ? 0 : seg(localFrame, cfg.waveFrom * fps, cfg.waveFrom * fps + 12);
  const meta = CAMPUS_VARIANT_META[variant];
  const phase = localFrame / fps * 2.2;

  return (
    <div
      style={{
        position: "absolute",
        left: 150,
        top: 520,
        width: 780,
        height: 520,
        opacity: alpha,
        scale: `${popClamped * exit * meta.scale}`,
        transformOrigin: "50% 100%",
      }}
    >
      <CampusVariantStudent
        variant={variant}
        pose={cfg.pose}
        expression={cfg.expression}
        waveAmp={waveAmp}
        nod={seg(localFrame, 14, 26) * 3}
        phase={phase}
      />
    </div>
  );
};

const NamePlate: React.FC<{ variant: CampusVariantName; localFrame: number }> = ({
  variant,
  localFrame,
}) => {
  const slide = interpolate(localFrame, [4, 18], [26, 0], { ...clamp, easing: OUT });
  const alpha = interpolate(localFrame, [4, 16], [0, 1], clamp);
  const meta = CAMPUS_VARIANT_META[variant];
  return (
    <div
      style={{
        position: "absolute",
        left: 190,
        right: 190,
        top: 1028,
        opacity: alpha,
        translate: `0px ${slide}px`,
        textAlign: "center",
      }}
    >
      <div
        style={{
          display: "inline-block",
          backgroundColor: ACCENT[variant],
          color: "#FFFFFF",
          borderRadius: 999,
          padding: "10px 26px",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 40,
          letterSpacing: 0.4,
          boxShadow: "0 10px 24px rgba(23,13,10,0.22)",
        }}
      >
        {meta.label}
      </div>
      <div
        style={{
          marginTop: 14,
          fontFamily: FONT,
          fontWeight: 500,
          fontSize: 27,
          color: C.dark500,
          opacity: 0.85,
        }}
      >
        {meta.description}
      </div>
    </div>
  );
};

const MiniStrip: React.FC = () => {
  const frame = useCurrentFrame();
  const phase = frame / 30 * 2.2;
  return (
    <div
      style={{
        position: "absolute",
        left: 150,
        top: 1272,
        width: 780,
        display: "flex",
        justifyContent: "space-between",
      }}
    >
      {ORDER.map((v) => {
        const meta = CAMPUS_VARIANT_META[v];
        return (
          <div key={v} style={{ width: 148, textAlign: "center" }}>
            <div
              style={{
                width: 148,
                height: 99,
                scale: `${meta.scale}`,
                transformOrigin: "50% 100%",
              }}
            >
              <CampusVariantStudent
                variant={v}
                pose="hold"
                expression="smile"
                waveAmp={0}
                nod={0}
                phase={phase}
              />
            </div>
            <div
              style={{
                marginTop: 8,
                fontFamily: FONT,
                fontWeight: 700,
                fontSize: 21,
                color: ACCENT[v],
              }}
            >
              {meta.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const ShowcaseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const idx = Math.min(ORDER.length - 1, Math.floor(frame / SEG_FRAMES));
  const localFrame = frame - idx * SEG_FRAMES;
  const variant = ORDER[idx];

  return (
    <AbsoluteFill style={{ backgroundColor: C.cream200, overflow: "hidden", fontFamily: FONT }}>
      {/* dekorasi lembut di dalam safe-zone */}
      <div
        style={{
          position: "absolute",
          left: -90,
          top: 330,
          width: 300,
          height: 300,
          borderRadius: 999,
          backgroundColor: C.gold400,
          opacity: 0.35,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -110,
          top: 880,
          width: 340,
          height: 340,
          borderRadius: 999,
          backgroundColor: C.red500,
          opacity: 0.14,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 1180,
          width: 180,
          height: 180,
          borderRadius: 999,
          backgroundColor: "#A63A69",
          opacity: 0.14,
        }}
      />

      {/* judul (di dalam safe-zone: mulai y270) */}
      <div style={{ position: "absolute", left: 60, right: 140, top: 270, textAlign: "center" }}>
        <div
          style={{
            display: "inline-block",
            backgroundColor: C.red500,
            color: "#FFFFFF",
            borderRadius: 999,
            padding: "8px 22px",
            fontWeight: 900,
            fontSize: 23,
            letterSpacing: 1.6,
          }}
        >
          KARAKTER BEKU · SATU RIG
        </div>
        <div
          style={{
            marginTop: 16,
            fontWeight: 900,
            fontSize: 56,
            lineHeight: 1.08,
            color: C.dark700,
          }}
        >
          Lima Varian,{" "}
          <span style={{ color: C.red500 }}>Satu Gaya</span>
        </div>
        <div style={{ marginTop: 10, fontWeight: 500, fontSize: 26, color: C.dark500, opacity: 0.85 }}>
          CampusStudent dikunci — varian cukup ganti warna + aksesori
        </div>
      </div>

      {/* kartu panggung */}
      <div
        style={{
          position: "absolute",
          left: 110,
          top: 500,
          width: 860,
          height: 640,
          borderRadius: 36,
          backgroundColor: "#FFFFFF",
          border: `4px solid ${C.cream500}`,
          boxShadow: "0 24px 60px rgba(23,13,10,0.10)",
        }}
      />
      <HeroCharacter variant={variant} localFrame={localFrame} />
      <NamePlate variant={variant} localFrame={localFrame} />

      {/* indikator varian */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1218,
          display: "flex",
          justifyContent: "center",
          gap: 12,
        }}
      >
        {ORDER.map((v, i) => (
          <div
            key={v}
            style={{
              width: i === idx ? 44 : 16,
              height: 16,
              borderRadius: 999,
              backgroundColor: i === idx ? ACCENT[v] : "#D8C9B4",
            }}
          />
        ))}
      </div>

      <MiniStrip />
    </AbsoluteFill>
  );
};

export const CampusVariantsShowcaseComposition: React.FC = () => (
  <Composition
    id="CampusVariantsShowcase"
    component={ShowcaseScene}
    durationInFrames={SEG_FRAMES * ORDER.length}
    fps={30}
    width={1080}
    height={1920}
  />
);
