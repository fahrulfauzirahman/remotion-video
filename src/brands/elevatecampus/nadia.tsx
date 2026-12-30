import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Composition,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CaptionBar, SAFE, SAFE_BOTTOM_Y } from "./layout";
import { FONT } from "./font";
import { C } from "./theme";

/**
 * STORYBOARD "Nadia & Lamaran" — 34 detik (versi animate dari storyboard user).
 *
 * Karakter adalah SPRITE HASIL ISOLASI dari ilustrasi yang dikirim user
 * (scripts/isolate-sprites.py -> public/sprites/), BUKAN gambar utuh:
 *   nadia-sad.png   — Nadia khawatir di depan laptop
 *   nadia-smile.png — Nadia senyum/mikir pegang pena
 *   avatar-*.png    — wajah teman untuk kartu notifikasi
 * Sprite yang dianimasikan (pop-in, bob, camera zoom), motion tetap.
 *
 * Scene (persis tabel storyboard):
 *   0–5s   Nadia + laptop, 3 notifikasi teman muncul satu-satu, kamera mendekat
 *   5–10s  Kartu lamaran tersusun, layar panggilan kosong, gerakan melambat
 *   10–13s Kartu meredup, satu kartu tertinggal membesar (sorotan emas)
 *   13–19s Kartu "Keterampilan kamu" vs "Kebutuhan posisi" mendekat, cocok = emas
 *   19–27s 5 lowongan satu posisi, yang berulang disorot, terkumpul ke catatan
 *   27–34s Nadia melihat catatan, pertanyaan penutup (jeda agar sempat dibaca)
 *
 * VO: public/vo/nadia-34s.mp3 (scripts/nadia-vo.py) — file TERPISAH dari
 * vo-full.mp3 template 87s. Semua konten di dalam safe-zone Reels.
 */

export type NadiaProps = {
  /** Path audio VO di public/. Kosong = tanpa VO. */
  voSrc: string;
};

const FPS = 30;
const S1 = 5 * FPS; // 0–5
const S2 = 5 * FPS; // 5–10
const S3 = 3 * FPS; // 10–13
const S4 = 6 * FPS; // 13–19
const S5 = 8 * FPS; // 19–27
const S6 = 7 * FPS; // 27–34
export const NADIA_TOTAL = S1 + S2 + S3 + S4 + S5 + S6; // 1020 frame = 34s

const INK = "#173A5E";
const MUTED = "#5B7186";
const clampOpt = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);

const fadeIn = (frame: number, at: number, fps: number, dur = 0.4) =>
  interpolate(frame, [at, at + dur * fps], [0, 1], clampOpt);

const popSpring = (frame: number, at: number, fps: number) =>
  spring({ frame: frame - at, fps, config: { damping: 13, stiffness: 170, mass: 0.9 } });

const bobY = (frame: number, fps: number, amp = 7) =>
  Math.sin((frame / fps) * ((Math.PI * 2) / 2.6)) * amp;

// ---------------------------------------------------------------- primitives

const Sprite: React.FC<{ name: string; width: number; style?: React.CSSProperties }> = ({
  name,
  width,
  style,
}) => (
  <Img
    src={staticFile(`sprites/${name}`)}
    style={{ width, height: "auto", display: "block", ...style }}
  />
);

/** Latar biru-putih ala panel storyboard + lantai papan di bawah. */
const BgBlue: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "linear-gradient(180deg, #8FBBDF 0%, #AACFEA 46%, #C7DFF3 72%, #DCEBF8 100%)",
    }}
  >
    <div
      style={{
        position: "absolute",
        right: -180,
        top: -160,
        width: 560,
        height: 560,
        borderRadius: "50%",
        backgroundColor: "#FFFFFF",
        opacity: 0.28,
      }}
    />
    {/* dot grid dekoratif */}
    <div
      style={{
        position: "absolute",
        right: 46,
        top: 300,
        display: "grid",
        gridTemplateColumns: "repeat(5, 16px)",
        gap: 13,
        opacity: 0.55,
      }}
    >
      {Array.from({ length: 20 }).map((_, i) => (
        <div key={i} style={{ width: 9, height: 9, borderRadius: "50%", backgroundColor: "#fff" }} />
      ))}
    </div>
    {/* lantai papan */}
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 600,
        background:
          "repeating-linear-gradient(90deg, #E7C69E 0 150px, #DFBA93 150px 300px)",
        opacity: 0.85,
        borderTop: "4px solid rgba(150,105,60,0.35)",
      }}
    />
  </AbsoluteFill>
);

/** Rak buku + tanaman kecil di kiri atas (ala panel storyboard). */
const ShelfPlant: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <div style={{ position: "absolute", left: 56, top: 296, width: 196, opacity }}>
    <div style={{ display: "flex", alignItems: "flex-end", gap: 7, paddingLeft: 6 }}>
      <div style={{ width: 22, height: 58, backgroundColor: C.red400, borderRadius: "4px 4px 0 0" }} />
      <div style={{ width: 26, height: 68, backgroundColor: C.gold400, borderRadius: "4px 4px 0 0" }} />
      <div style={{ width: 20, height: 52, backgroundColor: "#5B8C5A", borderRadius: "4px 4px 0 0" }} />
      <div style={{ position: "relative", width: 64, height: 76 }}>
        <div style={{ position: "absolute", left: 6, top: 2, width: 34, height: 46, borderRadius: "50% 50% 50% 50%", backgroundColor: "#4E7A4A", rotate: "-24deg" }} />
        <div style={{ position: "absolute", left: 26, top: 0, width: 34, height: 50, borderRadius: "50%", backgroundColor: "#63945C", rotate: "14deg" }} />
        <div style={{ position: "absolute", left: 12, bottom: 0, width: 44, height: 30, backgroundColor: "#F3E3C8", borderRadius: "4px 4px 9px 9px" }} />
      </div>
    </div>
    <div style={{ height: 11, backgroundColor: "#9C6B43", borderRadius: 5, marginTop: 2 }} />
  </div>
);

/** Sticky note melayang kanan atas. */
const StickyNotes: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <div style={{ position: "absolute", right: 168, top: 304, opacity }}>
    <div style={{ width: 66, height: 66, backgroundColor: "#FFD93D", borderRadius: 9, rotate: "-8deg", boxShadow: "0 8px 18px rgba(23,58,94,0.18)" }} />
    <div style={{ width: 58, height: 58, backgroundColor: "#FFAB7A", borderRadius: 9, rotate: "7deg", marginLeft: 44, marginTop: -16, boxShadow: "0 8px 18px rgba(23,58,94,0.18)" }} />
  </div>
);

const BriefcaseIcon: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg viewBox="0 0 64 64" width={size} height={size} style={{ display: "block" }}>
    <rect x={12} y={26} width={40} height={28} rx={5} fill="#B07D4F" />
    <rect x={12} y={38} width={40} height={5} fill="#8A5A33" />
    <rect x={27} y={36} width={10} height={9} rx={2} fill="#FFD93D" />
    <path d="M24 26 V20 a4 4 0 0 1 4 -4 h8 a4 4 0 0 1 4 4 V26" fill="none" stroke="#8A5A33" strokeWidth={4} />
  </svg>
);

const CheckBadge: React.FC<{ size?: number; fill?: string }> = ({ size = 34, fill = "#3DBE6C" }) => (
  <svg viewBox="0 0 64 64" width={size} height={size} style={{ display: "block", flexShrink: 0 }}>
    <circle cx={32} cy={32} r={28} fill={fill} />
    <path d="M21 33 L29 41 L44 24" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const DocIcon: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: 11,
      backgroundColor: "#DCEBF8",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    }}
  >
    <svg viewBox="0 0 24 24" width={size * 0.6} height={size * 0.6}>
      <rect x={5} y={3} width={14} height={18} rx={2} fill="#fff" stroke="#8FB6D9" strokeWidth={1.6} />
      <path d="M8 9 H16 M8 13 H16 M8 17 H13" stroke="#8FB6D9" strokeWidth={1.8} strokeLinecap="round" />
    </svg>
  </div>
);

/** Baris judul storyboard: teks tebal + pill highlight kuning. */
const TitleLine: React.FC<{ at: number; children: React.ReactNode; fontSize?: number }> = ({
  at,
  children,
  fontSize = 54,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = interpolate(frame, [at, at + 0.45 * fps], [0, 1], { ...clampOpt, easing: EASE_OUT });
  return (
    <div
      style={{
        opacity: t,
        translate: `0px ${(1 - t) * 26}px`,
        fontFamily: FONT,
        fontSize,
        fontWeight: 900,
        lineHeight: 1.18,
        color: INK,
        textAlign: "center",
      }}
    >
      {children}
    </div>
  );
};

const Pill: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span
    style={{
      display: "inline-block",
      backgroundColor: C.gold400,
      color: C.dark900,
      borderRadius: 16,
      padding: "1px 20px 4px",
      boxShadow: "0 5px 0 rgba(153,110,0,0.35)",
    }}
  >
    {children}
  </span>
);

const TitleBlock: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      position: "absolute",
      top: SAFE.top,
      left: 0,
      right: 0,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 8,
      zIndex: 6,
    }}
  >
    {children}
  </div>
);

const CaptionSlot: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: SAFE_BOTTOM_Y - 118,
      display: "flex",
      justifyContent: "center",
      zIndex: 8,
    }}
  >
    {children}
  </div>
);

/** Kartu lamaran generik (dipakai scene 2 & 3). */
const LamaranCard: React.FC<{
  label: string;
  sub?: string;
  width?: number;
  style?: React.CSSProperties;
}> = ({ label, sub = "Terkirim", width = 400, style }) => (
  <div
    style={{
      width,
      backgroundColor: "#fff",
      borderRadius: 20,
      padding: "18px 20px",
      display: "flex",
      alignItems: "center",
      gap: 16,
      boxShadow: "0 16px 34px rgba(23,58,94,0.20)",
      ...style,
    }}
  >
    <DocIcon />
    <div style={{ flex: 1 }}>
      <div style={{ fontFamily: FONT, fontSize: 28, fontWeight: 800, color: INK, lineHeight: 1.2 }}>{label}</div>
      <div style={{ fontFamily: FONT, fontSize: 21, fontWeight: 500, color: MUTED }}>{sub}</div>
    </div>
    <CheckBadge />
  </div>
);

// ---------------------------------------------------------------- scene 1
// 0–5s: Nadia di depan laptop. Notifikasi teman muncul satu per satu.
// Nadia berhenti sejenak; kamera mendekat perlahan.

const NOTIFS = [
  { name: "Andi", msg: "Mulai kerja di PT Maju Bersama!", avatar: "avatar-andi.png" },
  { name: "Sinta", msg: "Sudah mulai kerja di PT Cipta Karya!", avatar: "avatar-sinta.png" },
  { name: "Raka", msg: "Resmi bergabung di PT Solusi Digital!", avatar: "avatar-raka.png" },
];

const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // kamera mendekat perlahan sepanjang scene
  const zoom = interpolate(frame, [0, S1], [1, 1.11], { ...clampOpt, easing: Easing.inOut(Easing.quad) });
  // Nadia "berhenti sejenak" di akhir: bob mengecil setelah 2.6s
  const still = fadeIn(frame, 2.6 * fps, fps, 0.9);
  const bob = bobY(frame, fps, 7) * (1 - still * 0.8);
  const notifAt = [1.0 * fps, 2.2 * fps, 3.4 * fps];

  return (
    <AbsoluteFill>
      <BgBlue />
      <div style={{ position: "absolute", inset: 0, scale: `${zoom}`, transformOrigin: "46% 60%" }}>
        <ShelfPlant opacity={fadeIn(frame, 4, fps)} />
        <StickyNotes opacity={fadeIn(frame, 8, fps)} />

        {/* Nadia di depan laptop (sprite isolate) */}
        <div
          style={{
            position: "absolute",
            left: 18,
            bottom: 556,
            translate: `0px ${bob}px`,
            opacity: fadeIn(frame, 2, fps, 0.6),
          }}
        >
          <div style={{ scale: "-1 1" }}>
            <Sprite name="nadia-sad.png" width={716} />
          </div>
        </div>

        {/* kartu notifikasi teman, muncul satu per satu dari kanan */}
        <div
          style={{
            position: "absolute",
            right: SAFE.right + 6,
            top: 548,
            display: "flex",
            flexDirection: "column",
            gap: 18,
            zIndex: 4,
          }}
        >
          {NOTIFS.map((n, i) => {
            const p = popSpring(frame, notifAt[i], fps);
            const sc = Math.max(0, Math.min(1.15, p));
            return (
              <div
                key={n.name}
                style={{
                  width: 518,
                  backgroundColor: "#fff",
                  borderRadius: 24,
                  padding: "18px 44px 18px 20px",
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  boxShadow: "0 18px 38px rgba(23,58,94,0.24)",
                  position: "relative",
                  opacity: fadeIn(frame, notifAt[i], fps, 0.25),
                  translate: `${(1 - Math.min(1, sc)) * 110}px 0px`,
                  scale: `${0.82 + 0.18 * sc}`,
                }}
              >
                <Img
                  src={staticFile(`sprites/${n.avatar}`)}
                  style={{ width: 92, height: 92, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }}
                />
                <div>
                  <div style={{ fontFamily: FONT, fontSize: 34, fontWeight: 900, color: INK, lineHeight: 1.15 }}>{n.name}</div>
                  <div style={{ fontFamily: FONT, fontSize: 25, fontWeight: 500, color: MUTED, lineHeight: 1.25 }}>{n.msg}</div>
                </div>
                <div style={{ position: "absolute", right: 14, top: 14 }}>
                  <BriefcaseIcon size={32} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <TitleBlock>
        <TitleLine at={3.1 * fps}>
          Sudah lulus,
        </TitleLine>
        <TitleLine at={3.35 * fps}>
          <Pill>belum dapat kerja?</Pill>
        </TitleLine>
      </TitleBlock>

      <CaptionSlot>
        <div style={{ opacity: 1 - fadeIn(frame, 2.3 * fps, fps, 0.5), display: "flex", justifyContent: "center" }}>
          <CaptionBar
            fromFrame={12}
            segments={[
              { text: "Teman-temanmu " },
              { text: "sudah kerja", highlight: true },
              { text: ", tapi kamu…" },
            ]}
          />
        </div>
        <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", opacity: fadeIn(frame, 2.4 * fps, fps, 0.5) }}>
          <CaptionBar
            fromFrame={2.4 * fps}
            segments={[
              { text: "…masih kirim lamaran " },
              { text: "setiap hari?", highlight: true },
            ]}
          />
        </div>
      </CaptionSlot>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- scene 2
// 5–10s: kartu lamaran masuk tersusun, layar panggilan tetap kosong,
// gerakan melambat memberi ruang kecewa.

const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dim = interpolate(frame, [3.0 * fps, S2], [0, 1], clampOpt); // rasa makin redup
  const slump = interpolate(frame, [2.8 * fps, S2], [0, 14], { ...clampOpt, easing: EASE_OUT });
  const panelIn = fadeIn(frame, 1.8 * fps, fps, 0.6);
  const pulse = 1 + 0.035 * Math.sin(frame / fps * Math.PI * 2 * 0.7) * fadeIn(frame, 2.4 * fps, fps, 0.8);
  const stackLabels = ["Lamaran ke PT A", "Lamaran ke PT B", "Lamaran ke PT C", "Lamaran ke PT D"];

  return (
    <AbsoluteFill>
      <BgBlue />
      <TitleBlock>
        <TitleLine at={0.3 * fps}>Banyak lamaran,</TitleLine>
        <TitleLine at={0.55 * fps}>
          <Pill>belum ada panggilan</Pill>
        </TitleLine>
      </TitleBlock>

      {/* tumpukan kartu lamaran (masuk satu-satu, melambat) */}
      <div style={{ position: "absolute", left: 58, top: 592, width: 420, zIndex: 3 }}>
        {stackLabels.map((label, i) => {
          const at = (0.8 + i * 0.6) * fps;
          const p = popSpring(frame, at, fps);
          const sc = Math.max(0, Math.min(1.12, p));
          return (
            <div
              key={label}
              style={{
                position: "absolute",
                top: i * 94,
                left: i * 9,
                opacity: fadeIn(frame, at, fps, 0.3),
                scale: `${0.86 + 0.14 * sc}`,
                translate: `0px ${(1 - Math.min(1, sc)) * 44}px`,
                rotate: `${-3.5 + i * 1.8}deg`,
              }}
            >
              <LamaranCard label={label} width={398} />
            </div>
          );
        })}
      </div>

      {/* layar panggilan — tetap kosong */}
      <div
        style={{
          position: "absolute",
          right: SAFE.right + 24,
          top: 592,
          width: 404,
          height: 462,
          backgroundColor: "rgba(255,255,255,0.96)",
          borderRadius: 28,
          padding: "26px 28px",
          boxShadow: "0 18px 38px rgba(23,58,94,0.20)",
          opacity: panelIn,
          translate: `0px ${(1 - panelIn) * 36}px`,
          zIndex: 2,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: "50%",
              backgroundColor: C.red100,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg viewBox="0 0 24 24" width={28} height={28}>
              <path d="M5 4 h4 l2 5 -2.5 1.5 a12 12 0 0 0 5 5 L15 13 l5 2 v4 a2 2 0 0 1 -2 2 A16 16 0 0 1 3 6 a2 2 0 0 1 2 -2 z" fill={C.red500} />
            </svg>
          </div>
          <div style={{ fontFamily: FONT, fontSize: 30, fontWeight: 800, color: INK }}>Panggilan masuk</div>
        </div>
        <div style={{ height: 2, backgroundColor: "#E1ECF6", margin: "22px 0 26px" }} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, marginTop: 26 }}>
          <div
            style={{
              width: 148,
              height: 148,
              borderRadius: "50%",
              border: "4px dashed #B9CBD9",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              scale: `${pulse}`,
            }}
          >
            <svg viewBox="0 0 24 24" width={62} height={62} style={{ opacity: 0.55 }}>
              <path d="M5 4 h4 l2 5 -2.5 1.5 a12 12 0 0 0 5 5 L15 13 l5 2 v4 a2 2 0 0 1 -2 2 A16 16 0 0 1 3 6 a2 2 0 0 1 2 -2 z" fill="#7A8CA3" />
              <path d="M4 4 L20 20" stroke="#7A8CA3" strokeWidth={2.2} strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ fontFamily: FONT, fontSize: 29, fontWeight: 800, color: MUTED, textAlign: "center" }}>
            Belum ada panggilan
          </div>
          <div style={{ fontFamily: FONT, fontSize: 23, fontWeight: 500, color: "#93A8BD" }}>
            0 panggilan sejauh ini
          </div>
        </div>
      </div>

      {/* Nadia meredup & sedikit terkulai */}
      <div
        style={{
          position: "absolute",
          right: 20,
          bottom: 512,
          opacity: fadeIn(frame, 6, fps, 0.6) * (1 - dim * 0.12),
          translate: `0px ${slump}px`,
          filter: `brightness(${1 - dim * 0.16}) saturate(${1 - dim * 0.25})`,
          zIndex: 1,
        }}
      >
        <div style={{ scale: "-1 1" }}><Sprite name="nadia-sad.png" width={452} /></div>
      </div>

      <CaptionSlot>
        <div style={{ opacity: 1 - fadeIn(frame, 2.7 * fps, fps, 0.5), display: "flex", justifyContent: "center" }}>
          <CaptionBar
            fromFrame={15}
            segments={[
              { text: "Puluhan lamaran " },
              { text: "sudah dikirim.", highlight: true },
            ]}
          />
        </div>
        <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", opacity: fadeIn(frame, 2.8 * fps, fps, 0.5) }}>
          <CaptionBar
            fromFrame={2.8 * fps}
            segments={[
              { text: "Tapi " },
              { text: "belum ada panggilan.", highlight: true },
            ]}
          />
        </div>
      </CaptionSlot>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- scene 3
// 10–13s: kartu lamaran meredup; Nadia mengalihkan pandangan ke satu kartu
// yang tertinggal — kartu itu membesar perlahan dengan sorotan emas.

const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeOthers = interpolate(frame, [0.3 * fps, 1.6 * fps], [1, 0.22], clampOpt);
  const moveT = interpolate(frame, [1.2 * fps, 2.8 * fps], [0, 1], { ...clampOpt, easing: EASE_OUT });
  const scaleHero = interpolate(frame, [1.2 * fps, 2.9 * fps], [1, 1.3], { ...clampOpt, easing: EASE_OUT });
  const glowPulse = 1 + 0.02 * Math.sin(frame / fps * Math.PI * 2 * 0.9) * fadeIn(frame, 2.9 * fps, fps, 0.5);
  const gazeX = interpolate(frame, [1.0 * fps, 2.0 * fps], [0, 38], { ...clampOpt, easing: EASE_OUT });

  return (
    <AbsoluteFill>
      <BgBlue />
      <ShelfPlant opacity={0.75 * fadeIn(frame, 4, fps)} />
      <TitleBlock>
        <TitleLine at={0.4 * fps}>
          Ada yang <Pill>terlewat?</Pill>
        </TitleLine>
      </TitleBlock>

      {/* kartu-kartu lain meredup */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, height: 220 }}>
        {[
          { label: "Lamaran ke PT A", x: -210, r: -8 },
          { label: "Lamaran ke PT B", x: 0, r: 3 },
          { label: "Lamaran ke PT C", x: 215, r: 8 },
        ].map((c) => (
          <div
            key={c.label}
            style={{
              position: "absolute",
              left: "50%",
              top: 20,
              opacity: fadeOthers,
              filter: `brightness(${0.55 + fadeOthers * 0.45})`,
              transform: `translate(-50%,0) translateX(${c.x}px) rotate(${c.r}deg)`,
            }}
          >
            <LamaranCard label={c.label} width={340} sub="Terkirim · belum dibalas" />
          </div>
        ))}
      </div>

      {/* satu kartu tertinggal -> membesar ke tengah dengan sorotan emas */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 610,
          opacity: fadeIn(frame, 1.0 * fps, fps, 0.4),
          transform: `translate(-50%,0) translate(${(1 - moveT) * 205}px,${(1 - moveT) * -160}px) rotate(${(1 - moveT) * 9}deg) scale(${scaleHero * glowPulse})`,
          zIndex: 5,
        }}
      >
        <div
          style={{
            width: 452,
            backgroundColor: "#fff",
            borderRadius: 24,
            padding: "26px 28px",
            boxShadow: `0 0 0 6px ${C.gold400}, 0 30px 60px rgba(23,58,94,0.30)`,
          }}
        >
          <div
            style={{
              display: "inline-block",
              backgroundColor: C.gold500,
              color: C.dark900,
              fontFamily: FONT,
              fontSize: 21,
              fontWeight: 900,
              letterSpacing: 1.6,
              borderRadius: 999,
              padding: "5px 16px",
              marginBottom: 14,
            }}
          >
            SATU HAL TERTINGGAL
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <DocIcon size={48} />
            <div>
              <div style={{ fontFamily: FONT, fontSize: 33, fontWeight: 800, color: INK, lineHeight: 1.2 }}>
                Lamaran ke PT E
              </div>
              <div style={{ fontFamily: FONT, fontSize: 23, fontWeight: 500, color: MUTED }}>
                Terkirim · belum dibalas
              </div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 9, marginTop: 20 }}>
            <div style={{ height: 11, width: "88%", backgroundColor: "#D7E3EF", borderRadius: 99 }} />
            <div style={{ height: 11, width: "64%", backgroundColor: "#D7E3EF", borderRadius: 99 }} />
            <div style={{ height: 11, width: "76%", backgroundColor: C.gold300, borderRadius: 99 }} />
          </div>
          <div style={{ fontFamily: FONT, fontSize: 26, fontWeight: 800, color: C.gold700, marginTop: 20 }}>
            …ada yang belum dicek di kartu ini.
          </div>
        </div>
      </div>

      {/* Nadia mengalihkan pandangan ke kartu itu */}
      <div
        style={{
          position: "absolute",
          left: 8,
          bottom: 552,
          opacity: fadeIn(frame, 8, fps),
          translate: `${gazeX}px 0px`,
          zIndex: 2,
        }}
      >
        <div style={{ scale: "-1 1" }}>
          <Sprite name="nadia-sad.png" width={584} />
        </div>
      </div>

      <CaptionSlot>
        <CaptionBar
          fromFrame={15}
          segments={[
            { text: "Mungkin ada " },
            { text: "satu hal", highlight: true },
            { text: " yang terlewat." },
          ]}
        />
      </CaptionSlot>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- scene 4
// 13–19s: dua kartu "Keterampilan kamu" & "Kebutuhan posisi" bergerak
// mendekat; bagian yang cocok mendapat sorotan emas.

type SkillItem = { label: string; kind: "match" | "plus" | "other"; note?: string };

const SKILLS_LEFT: SkillItem[] = [
  { label: "Desain grafis", kind: "match" },
  { label: "Microsoft Office", kind: "other" },
  { label: "Canva", kind: "other" },
];
const SKILLS_RIGHT: SkillItem[] = [
  { label: "Desain grafis", kind: "match" },
  { label: "Figma", kind: "plus", note: "nilai plus" },
  { label: "Kerja tim", kind: "other" },
];

const SkillRow: React.FC<{ item: SkillItem; highlightOn: boolean }> = ({ item, highlightOn }) => {
  const isMatch = item.kind === "match";
  const active = isMatch && highlightOn;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        backgroundColor: active ? C.gold200 : "#F2F6FB",
        borderLeft: active ? `8px solid ${C.gold500}` : "8px solid transparent",
        borderRadius: 16,
        padding: "15px 16px",
      }}
    >
      <div style={{ flex: 1, fontFamily: FONT, fontSize: 27, fontWeight: active ? 900 : 700, color: INK, lineHeight: 1.2 }}>
        {item.label}
        {item.note ? (
          <span style={{ fontSize: 21, fontWeight: 500, color: MUTED }}> · {item.note}</span>
        ) : null}
      </div>
      {isMatch ? (
        <CheckBadge size={34} fill={active ? C.gold500 : "#B9CBD9"} />
      ) : item.kind === "plus" ? (
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            backgroundColor: "#E1ECF6",
            color: MUTED,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT,
            fontSize: 24,
            fontWeight: 900,
            flexShrink: 0,
          }}
        >
          +
        </div>
      ) : (
        <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#C4D5E5", marginRight: 11, flexShrink: 0 }} />
      )}
    </div>
  );
};

const SkillCard: React.FC<{
  title: string;
  sub: string;
  items: SkillItem[];
  shiftX: number;
  inAt: number;
  highlightOn: boolean;
  accent: string;
}> = ({ title, sub, items, shiftX, inAt, highlightOn, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = interpolate(frame, [inAt, inAt + 0.5 * fps], [0, 1], { ...clampOpt, easing: EASE_OUT });
  return (
    <div
      style={{
        width: 416,
        backgroundColor: "#fff",
        borderRadius: 28,
        padding: "28px 26px",
        boxShadow: "0 22px 46px rgba(23,58,94,0.22)",
        opacity: t,
        translate: `${shiftX}px ${(1 - t) * 34}px`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
        <div style={{ width: 18, height: 18, borderRadius: 6, backgroundColor: accent }} />
        <div style={{ fontFamily: FONT, fontSize: 31, fontWeight: 900, color: INK, lineHeight: 1.15 }}>{title}</div>
      </div>
      <div style={{ fontFamily: FONT, fontSize: 22, fontWeight: 500, color: MUTED, margin: "6px 0 20px" }}>{sub}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
        {items.map((it) => (
          <SkillRow key={it.label} item={it} highlightOn={highlightOn} />
        ))}
      </div>
    </div>
  );
};

const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // kedua kartu bergerak mendekat 0.6s -> 3.2s
  const gapT = interpolate(frame, [0.6 * fps, 3.2 * fps], [0, 1], { ...clampOpt, easing: EASE_OUT });
  const leftX = -72 + gapT * 60;
  const rightX = 72 - gapT * 60;
  const highlightOn = frame >= 3.6 * fps;
  const badgeP = popSpring(frame, 3.45 * fps, fps);
  const badgeScale = Math.max(0, Math.min(1.15, badgeP)) * (1 + 0.03 * Math.sin(frame / fps * Math.PI * 2 * 0.8) * fadeIn(frame, 4 * fps, fps, 0.6));

  return (
    <AbsoluteFill>
      <BgBlue />
      <TitleBlock>
        <TitleLine at={0.4 * fps}>Sudah sesuai</TitleLine>
        <TitleLine at={0.65 * fps}>
          <Pill>dengan posisi incaran?</Pill>
        </TitleLine>
      </TitleBlock>

      <div
        style={{
          position: "absolute",
          top: 592,
          left: SAFE.left,
          right: SAFE.right,
          display: "flex",
          justifyContent: "center",
          gap: 26,
          zIndex: 3,
        }}
      >
        <SkillCard
          title="Keterampilan kamu"
          sub="Yang kamu tunjukkan di lamaran"
          items={SKILLS_LEFT}
          shiftX={leftX}
          inAt={0.5 * fps}
          highlightOn={highlightOn}
          accent={C.red500}
        />
        <SkillCard
          title="Kebutuhan posisi"
          sub="Yang diminta lowongan incaranmu"
          items={SKILLS_RIGHT}
          shiftX={rightX}
          inAt={0.7 * fps}
          highlightOn={highlightOn}
          accent={C.gold500}
        />
      </div>

      {/* badge cocok di tengah, muncul saat kartu sudah dekat */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 592 + 196,
          translate: "-50% -50%",
          width: 96,
          height: 96,
          borderRadius: "50%",
          backgroundColor: C.gold500,
          boxShadow: `0 0 0 8px #fff, 0 18px 40px rgba(153,110,0,0.45)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          scale: `${badgeScale}`,
          opacity: fadeIn(frame, 3.45 * fps, fps, 0.25),
          zIndex: 5,
        }}
      >
        <svg viewBox="0 0 64 64" width={52} height={52}>
          <path d="M16 34 L28 46 L50 20" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      {/* Nadia senyum menatap (sprite isolate) */}
      <div
        style={{
          position: "absolute",
          left: 14,
          bottom: 496,
          opacity: fadeIn(frame, 0.8 * fps, fps, 0.6),
          translate: `0px ${bobY(frame, fps, 6)}px`,
          zIndex: 2,
        }}
      >
        <Sprite name="nadia-smile.png" width={432} />
      </div>

      <CaptionSlot>
        <CaptionBar
          fromFrame={18}
          segments={[
            { text: "Coba cek — sudah " },
            { text: "sesuai", highlight: true },
            { text: " dengan posisi incaran?" },
          ]}
        />
      </CaptionSlot>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- scene 5
// 19–27s: lima lowongan satu posisi muncul satu per satu; keterampilan
// berulang disorot emas, lalu terkumpul ke daftar catatan Nadia.

const LOWONGAN: Array<{ pt: string; skills: string[] }> = [
  { pt: "PT A", skills: ["Figma", "Komunikasi"] },
  { pt: "PT B", skills: ["Figma", "Canva"] },
  { pt: "PT C", skills: ["Figma", "Komunikasi"] },
  { pt: "PT D", skills: ["Canva", "Kerja tim"] },
  { pt: "PT E", skills: ["Figma", "Komunikasi"] },
];

const SkillChip5: React.FC<{ label: string; mode: "figma" | "kom" | "plain"; at: number }> = ({
  label,
  mode,
  at,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = popSpring(frame, at, fps);
  const hot = frame >= at;
  const bg = mode === "figma" && hot ? C.gold500 : mode === "kom" && hot ? C.gold200 : "#EDF3F9";
  const fg = mode === "figma" && hot ? C.dark900 : INK;
  return (
    <div
      style={{
        backgroundColor: bg,
        color: fg,
        fontFamily: FONT,
        fontSize: 23,
        fontWeight: 800,
        borderRadius: 999,
        padding: "7px 16px",
        scale: `${hot ? 0.9 + 0.1 * Math.min(1, Math.max(0, p)) : 1}`,
        boxShadow: mode === "figma" && hot ? "0 6px 16px rgba(224,162,0,0.45)" : "none",
      }}
    >
      {label}
    </div>
  );
};

const NoteRow: React.FC<{ skill: string; count: string; at: number; hot?: boolean; muted?: boolean }> = ({
  skill,
  count,
  at,
  hot,
  muted,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = popSpring(frame, at, fps);
  const sc = Math.max(0, Math.min(1.15, p));
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        backgroundColor: hot ? C.gold200 : "#F4F8FC",
        borderRadius: 18,
        padding: "16px 18px",
        opacity: fadeIn(frame, at, fps, 0.3) * (muted ? 0.72 : 1),
        scale: `${0.8 + 0.2 * sc}`,
        translate: `${(1 - Math.min(1, sc)) * 30}px 0px`,
      }}
    >
      <div style={{ flex: 1, fontFamily: FONT, fontSize: 28, fontWeight: 800, color: INK }}>{skill}</div>
      <div
        style={{
          backgroundColor: hot ? C.gold500 : muted ? "#C4D5E5" : "#DCEBF8",
          color: hot ? C.dark900 : muted ? "#5B7186" : INK,
          fontFamily: FONT,
          fontSize: 24,
          fontWeight: 900,
          borderRadius: 999,
          padding: "5px 16px",
        }}
      >
        {count}
      </div>
    </div>
  );
};

const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const figmaAt = 4.8 * fps;
  const komAt = 5.6 * fps;
  // titik emas "terbang" dari kartu lowongan ke buku catatan
  const flyT = interpolate(frame, [5.0 * fps, 5.8 * fps], [0, 1], { ...clampOpt, easing: Easing.inOut(Easing.quad) });
  const flyX = 250 + flyT * 430;
  const flyY = 792 - flyT * 120 - Math.sin(Math.max(0, Math.min(1, flyT)) * Math.PI) * 80;
  const flyOpacity = fadeIn(frame, 5.0 * fps, fps, 0.25) * (1 - fadeIn(frame, 5.65 * fps, fps, 0.25));

  return (
    <AbsoluteFill>
      <BgBlue />
      <TitleBlock>
        <TitleLine at={0.3 * fps} fontSize={50}>
          1. Bandingkan <Pill>5 lowongan</Pill>
        </TitleLine>
        <TitleLine at={4.2 * fps} fontSize={50}>
          2. Catat yang <Pill>berulang</Pill>
        </TitleLine>
      </TitleBlock>

      {/* lima kartu lowongan untuk SATU posisi */}
      <div
        style={{
          position: "absolute",
          left: 58,
          top: 596,
          width: 466,
          display: "flex",
          flexDirection: "column",
          gap: 15,
          zIndex: 3,
        }}
      >
        {LOWONGAN.map((job, i) => {
          const at = (0.6 + i * 0.9) * fps;
          const p = popSpring(frame, at, fps);
          const sc = Math.max(0, Math.min(1.12, p));
          return (
            <div
              key={job.pt}
              style={{
                backgroundColor: "#fff",
                borderRadius: 20,
                padding: "16px 20px",
                boxShadow: "0 14px 30px rgba(23,58,94,0.18)",
                opacity: fadeIn(frame, at, fps, 0.3),
                scale: `${0.88 + 0.12 * sc}`,
                translate: `0px ${(1 - Math.min(1, sc)) * 42}px`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ fontFamily: FONT, fontSize: 27, fontWeight: 900, color: INK }}>
                  Desainer Grafis
                </div>
                <div
                  style={{
                    backgroundColor: "#DCEBF8",
                    color: INK,
                    fontFamily: FONT,
                    fontSize: 20,
                    fontWeight: 800,
                    borderRadius: 999,
                    padding: "3px 12px",
                  }}
                >
                  {job.pt}
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
                {job.skills.map((s) => (
                  <SkillChip5
                    key={s}
                    label={s}
                    mode={s === "Figma" ? "figma" : s === "Komunikasi" ? "kom" : "plain"}
                    at={s === "Figma" ? figmaAt : s === "Komunikasi" ? komAt : 0}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* titik emas terbang ke catatan */}
      <div
        style={{
          position: "absolute",
          left: flyX,
          top: flyY,
          width: 24,
          height: 24,
          borderRadius: "50%",
          backgroundColor: C.gold500,
          boxShadow: "0 0 0 6px rgba(255,184,0,0.35)",
          opacity: flyOpacity,
          zIndex: 6,
        }}
      />

      {/* buku catatan Nadia */}
      <div
        style={{
          position: "absolute",
          right: SAFE.right + 14,
          top: 596,
          width: 412,
          backgroundColor: "#FFFEF9",
          borderRadius: 26,
          padding: "26px 28px 28px 52px",
          boxShadow: "0 22px 46px rgba(23,58,94,0.22)",
          opacity: fadeIn(frame, 4.4 * fps, fps, 0.6),
          translate: `0px ${(1 - fadeIn(frame, 4.4 * fps, fps, 0.6)) * 36}px`,
          zIndex: 4,
        }}
      >
        {/* spiral */}
        <div style={{ position: "absolute", left: 18, top: 40, display: "flex", flexDirection: "column", gap: 34 }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: "#B9CBD9" }} />
          ))}
        </div>
        <div style={{ fontFamily: FONT, fontSize: 31, fontWeight: 900, color: INK }}>Catatan Nadia</div>
        <div style={{ fontFamily: FONT, fontSize: 22, fontWeight: 500, color: MUTED, margin: "4px 0 20px" }}>
          Keterampilan yang paling sering diminta
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
          <NoteRow skill="Figma" count="4× dari 5" at={5.2 * fps} hot />
          <NoteRow skill="Komunikasi" count="3× dari 5" at={6.0 * fps} />
          <NoteRow skill="Canva" count="2× dari 5" at={6.8 * fps} muted />
        </div>
      </div>

      {/* Nadia senyum kecil di bawah catatan */}
      <div
        style={{
          position: "absolute",
          left: 20,
          bottom: 470,
          opacity: fadeIn(frame, 0.5 * fps, fps, 0.6),
          translate: `0px ${bobY(frame, fps, 6)}px`,
          zIndex: 2,
        }}
      >
        <Sprite name="nadia-smile.png" width={384} />
      </div>

      <CaptionSlot>
        <div style={{ opacity: 1 - fadeIn(frame, 4.3 * fps, fps, 0.5), display: "flex", justifyContent: "center" }}>
          <CaptionBar
            fromFrame={18}
            segments={[
              { text: "Ambil " },
              { text: "lima lowongan", highlight: true },
              { text: " untuk posisi yang sama." },
            ]}
          />
        </div>
        <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", opacity: fadeIn(frame, 4.4 * fps, fps, 0.5) }}>
          <CaptionBar
            fromFrame={4.4 * fps}
            segments={[
              { text: "Bandingkan, lalu catat yang " },
              { text: "paling sering diminta.", highlight: true },
            ]}
          />
        </div>
      </CaptionSlot>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- scene 6
// 27–34s: Nadia melihat catatannya. Kamera memberi ruang pada pertanyaan
// penutup, lalu berhenti sejenak agar penonton sempat membaca.

const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, 5 * fps], [1, 1.07], clampOpt); // berhenti setelah 5s
  const panelT = fadeIn(frame, 0.8 * fps, fps, 0.6);

  return (
    <AbsoluteFill>
      <BgBlue />
      <div style={{ position: "absolute", inset: 0, scale: `${zoom}`, transformOrigin: "40% 58%" }}>
        <ShelfPlant opacity={0.8 * fadeIn(frame, 4, fps)} />
        <StickyNotes opacity={0.8 * fadeIn(frame, 8, fps)} />

        {/* Nadia melihat catatan */}
        <div
          style={{
            position: "absolute",
            left: 8,
            bottom: 548,
            opacity: fadeIn(frame, 4, fps, 0.6),
            translate: `0px ${bobY(frame, fps, 5)}px`,
            zIndex: 2,
          }}
        >
          <Sprite name="nadia-smile.png" width={612} />
        </div>

        {/* catatan dengan sorotan utama */}
        <div
          style={{
            position: "absolute",
            right: SAFE.right + 20,
            top: 630,
            width: 424,
            backgroundColor: "#FFFEF9",
            borderRadius: 26,
            padding: "26px 28px",
            boxShadow: "0 22px 46px rgba(23,58,94,0.24)",
            opacity: panelT,
            scale: `${0.9 + 0.1 * panelT}`,
            translate: `0px ${(1 - panelT) * 30}px`,
            zIndex: 4,
          }}
        >
          <div style={{ fontFamily: FONT, fontSize: 24, fontWeight: 800, letterSpacing: 1.4, color: MUTED }}>
            CATATAN NADIA
          </div>
          <div
            style={{
              backgroundColor: C.gold200,
              borderLeft: `8px solid ${C.gold500}`,
              borderRadius: 18,
              padding: "18px 20px",
              marginTop: 16,
            }}
          >
            <div style={{ fontFamily: FONT, fontSize: 36, fontWeight: 900, color: INK, lineHeight: 1.15 }}>
              Figma
            </div>
            <div style={{ fontFamily: FONT, fontSize: 24, fontWeight: 700, color: C.gold800, marginTop: 2 }}>
              muncul di 4 dari 5 lowongan
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 11, marginTop: 14, opacity: fadeIn(frame, 1.6 * fps, fps, 0.6) }}>
            {[
              { s: "Komunikasi", c: "3×" },
              { s: "Canva", c: "2×" },
            ].map((r) => (
              <div
                key={r.s}
                style={{
                  display: "flex",
                  alignItems: "center",
                  backgroundColor: "#F4F8FC",
                  borderRadius: 14,
                  padding: "12px 18px",
                }}
              >
                <div style={{ flex: 1, fontFamily: FONT, fontSize: 25, fontWeight: 700, color: MUTED }}>{r.s}</div>
                <div style={{ fontFamily: FONT, fontSize: 23, fontWeight: 800, color: MUTED }}>{r.c}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <TitleBlock>
        <TitleLine at={0.6 * fps} fontSize={56}>
          Keterampilan apa
        </TitleLine>
        <TitleLine at={0.85 * fps} fontSize={56}>
          <Pill>yang paling sering muncul?</Pill>
        </TitleLine>
      </TitleBlock>

      <CaptionSlot>
        <CaptionBar
          fromFrame={21}
          segments={[
            { text: "Sekarang, keterampilan apa yang " },
            { text: "paling sering muncul?", highlight: true },
          ]}
        />
      </CaptionSlot>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- root comp

export const NadiaTemplate: React.FC<NadiaProps> = ({ voSrc }) => (
  <AbsoluteFill style={{ backgroundColor: "#8FBBDF" }}>
    {voSrc ? <Audio src={staticFile(voSrc)} /> : null}
    <Sequence durationInFrames={S1}>
      <Scene1 />
    </Sequence>
    <Sequence from={S1} durationInFrames={S2}>
      <Scene2 />
    </Sequence>
    <Sequence from={S1 + S2} durationInFrames={S3}>
      <Scene3 />
    </Sequence>
    <Sequence from={S1 + S2 + S3} durationInFrames={S4}>
      <Scene4 />
    </Sequence>
    <Sequence from={S1 + S2 + S3 + S4} durationInFrames={S5}>
      <Scene5 />
    </Sequence>
    <Sequence from={S1 + S2 + S3 + S4 + S5} durationInFrames={S6}>
      <Scene6 />
    </Sequence>
  </AbsoluteFill>
);

export const NadiaComposition = () => {
  return (
    <Composition
      id="ElevateCampus-NadiaLamaran"
      component={NadiaTemplate}
      durationInFrames={NADIA_TOTAL}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={{ voSrc: "vo/nadia-34s.mp3" } satisfies NadiaProps}
    />
  );
};
