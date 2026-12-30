import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT } from "./font";
import { C } from "./theme";

/**
 * Layout dasar template elevateCAMPUS (clean, TANPA logo & TANPA footer).
 * User akan overlay/edit sendiri — jadi di sini TIDAK ada branding sama sekali.
 *
 * Kanvas: 1080x1920 (9:16 vertical). Konten WAJIB di dalam zona aman Reels:
 *
 *   SAFE-ZONE REELS (1080x1920):
 *     ATAS  ~270px  -> header IG Reels (profil, "Reels", menu)
 *     BAWAH ~430px  -> caption, tombol Follow, progress bar, tombol kanan
 *     KANAN ~140px  -> tombol Like/Comment/Share
 *     KIRI  ~60px   -> margin
 *
 *   => zona konten efektif: y = 270 .. 1490 (tinggi 1220px), x = 60 .. 940.
 *   Semua scene di template.tsx dipadatkan di zona ini (lihat SAFE di bawah).
 */

/** Batas zona aman Reels dalam piksel kanvas 1080x1920. */
export const SAFE = {
  top: 270,
  bottom: 430, // jarak dari bawah yang TIDAK boleh diisi konten
  left: 60,
  right: 140, // jarak dari kanan untuk tombol aksi IG
  width: 1080,
  height: 1920,
} as const;

/** y konten terbawah yang diizinkan (1920 - 430 = 1490). */
export const SAFE_BOTTOM_Y = SAFE.height - SAFE.bottom;

/** Background cream hangat + aksen organik + lantai perspektif lembut. */
export const SceneBackground: React.FC<{ variant?: "cream" | "red" }> = ({
  variant = "cream",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const drift = Math.sin((frame / fps) * Math.PI * 0.35) * 10;

  if (variant === "red") {
    return (
      <div style={{ position: "absolute", inset: 0, backgroundColor: C.red600 }}>
        <div
          style={{
            position: "absolute",
            right: -260,
            top: -200,
            width: 640,
            height: 640,
            borderRadius: "50%",
            backgroundColor: C.red500,
            opacity: 0.7,
            translate: `${drift}px ${drift * 0.5}px`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: -200,
            bottom: 260,
            width: 520,
            height: 520,
            borderRadius: "50%",
            backgroundColor: C.red700,
            opacity: 0.55,
          }}
        />
      </div>
    );
  }

  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: C.cream200 }}>
      {/* matahari krem lembut (gaya referensi) */}
      <div
        style={{
          position: "absolute",
          left: -120,
          top: -90,
          width: 460,
          height: 460,
          borderRadius: "50%",
          backgroundColor: C.gold200,
          opacity: 0.55,
          translate: `${drift * 0.4}px 0px`,
        }}
      />
      {/* awan */}
      <Cloud style={{ right: 160, top: 300, opacity: 0.9 }} />
      <Cloud style={{ left: 90, top: 430, opacity: 0.6, scale: "0.65" }} />
      {/* daun abstrak melayang sangat pelan */}
      <LeafMark x={880} y={520} r={30} drift={drift} tone={C.gold300} />
      <LeafMark x={120} y={760} r={-20} drift={-drift} tone={C.red200} />
      <LeafMark x={940} y={1080} r={55} drift={drift * 0.7} tone={C.cream600} />
      {/* lantai */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 520,
          background: `linear-gradient(180deg, ${C.cream300} 0%, ${C.cream400} 100%)`,
          borderTop: `3px solid ${C.cream500}`,
          clipPath: "polygon(0 18%, 100% 18%, 100% 100%, 0 100%)",
        }}
      />
      {/* jalan perspektif ke tengah */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: 0,
          width: 620,
          height: 520,
          translate: "-50% 0",
          backgroundColor: C.cream50,
          opacity: 0.75,
          clipPath: "polygon(38% 0, 62% 0, 100% 100%, 0 100%)",
        }}
      />
    </div>
  );
};

const Cloud: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <div style={{ position: "absolute", width: 170, height: 54, ...style }}>
    <svg viewBox="0 0 170 54" width={170} height={54}>
      <ellipse cx={48} cy={36} rx={42} ry={17} fill="#fff" />
      <ellipse cx={88} cy={26} rx={38} ry={24} fill="#fff" />
      <ellipse cx={124} cy={38} rx={36} ry={15} fill="#fff" />
    </svg>
  </div>
);

const LeafMark: React.FC<{
  x: number;
  y: number;
  r: number;
  drift: number;
  tone: string;
}> = ({ x, y, r, drift, tone }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      rotate: `${r}deg`,
      translate: `0px ${drift}px`,
      opacity: 0.5,
    }}
  >
    <svg viewBox="0 0 60 60" width={64} height={64}>
      <path d="M30 4 Q56 26 52 52 Q28 58 8 38 Q4 18 30 4 Z" fill={tone} />
    </svg>
  </div>
);

/** Pill badge kecil di bawah judul — "ASPEK 1 DARI 3", "S1 · S2 · S3", dll. */
export const EyebrowPill: React.FC<{
  label: string;
  tone?: string;
  textColor?: string;
}> = ({ label, tone = C.red500, textColor = "#fff" }) => (
  <div
    style={{
      backgroundColor: tone,
      color: textColor,
      padding: "8px 24px",
      borderRadius: 999,
      fontFamily: FONT,
      fontSize: 26,
      fontWeight: 800,
      letterSpacing: 2,
      textTransform: "uppercase",
      boxShadow: "0 6px 0 rgba(0,0,0,0.12)",
    }}
  >
    {label}
  </div>
);

/** Judul scene dengan highlight marker kuning ala referensi. */
export const SceneTitle: React.FC<{
  segments: Array<{ text: string; highlight?: boolean }>;
  dark?: boolean;
}> = ({ segments, dark = false }) => (
  <div
    style={{
      fontFamily: FONT,
      fontSize: 56,
      fontWeight: 900,
      lineHeight: 1.12,
      color: dark ? C.cream100 : C.dark500,
      textAlign: "center",
      maxWidth: 900,
    }}
  >
    {segments.map((s, i) =>
      s.highlight ? (
        <span
          key={i}
          style={{
            backgroundImage: `linear-gradient(transparent 58%, ${C.gold400} 58%, ${C.gold400} 94%, transparent 94%)`,
            padding: "0 6px",
          }}
        >
          {s.text}
        </span>
      ) : (
        <span key={i}>{s.text}</span>
      ),
    )}
  </div>
);

/** Gedung kampus flat di latar — dipakai scene hook & penutup. */
export const CampusBuilding: React.FC<{ width?: number; roof?: string }> = ({ width = 760, roof = C.red600 }) => (
  <svg viewBox="0 0 760 320" width={width} height={(width * 320) / 760}>
    {/* atap segitiga */}
    <polygon points="380,18 500,92 260,92" fill={roof} />
    <rect x={300} y={88} width={160} height={26} rx={4} fill={roof} />
    {/* badan */}
    <rect x={170} y={114} width={420} height={190} rx={8} fill={C.cream50} opacity={0.96} />
    <rect x={156} y={104} width={448} height={18} rx={6} fill={roof} />
    {/* jendela */}
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <rect
        key={i}
        x={196 + i * 56}
        y={140}
        width={34}
        height={64}
        rx={5}
        fill={C.cream600}
      />
    ))}
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <rect
        key={`b${i}`}
        x={196 + i * 56}
        y={224}
        width={34}
        height={52}
        rx={5}
        fill={C.cream600}
      />
    ))}
    {/* pohon */}
    <circle cx={96} cy={252} r={44} fill={C.red200} />
    <circle cx={664} cy={252} r={44} fill={C.red200} />
    <rect x={90} y={272} width={12} height={32} fill={C.cream700} />
    <rect x={658} y={272} width={12} height={32} fill={C.cream700} />
  </svg>
);

/** Caption bawah: kotak gelap membulat, kata kunci tergaris kuning. */
export const CaptionBar: React.FC<{
  segments: Array<{ text: string; highlight?: boolean }>;
  fromFrame: number;
}> = ({ segments, fromFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [fromFrame, fromFrame + 0.35 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        opacity: p,
        translate: `0px ${(1 - p) * 26}px`,
        backgroundColor: C.dark700,
        color: C.cream100,
        padding: "16px 30px",
        borderRadius: 18,
        fontFamily: FONT,
        fontSize: 36,
        fontWeight: 700,
        lineHeight: 1.25,
        textAlign: "center",
        maxWidth: 860,
        boxShadow: "0 12px 28px rgba(12,7,5,0.28)",
      }}
    >
      {segments.map((s, i) =>
        s.highlight ? (
          <span key={i} style={{ color: C.gold400 }}>
            {s.text}
          </span>
        ) : (
          <span key={i}>{s.text}</span>
        ),
      )}
    </div>
  );
};

/** Label karakter di bawah kaki: "S1 · Sarjana" dsb. */
export const CharacterLabel: React.FC<{
  text: string;
  bg: string;
  width?: number;
}> = ({ text, bg, width = 270 }) => (
  <div
    style={{
      width,
      backgroundColor: bg,
      color: "#fff",
      borderRadius: 999,
      padding: "10px 10px",
      textAlign: "center",
      fontFamily: FONT,
      fontSize: 28,
      fontWeight: 800,
      letterSpacing: 0.4,
      boxShadow: "0 5px 0 rgba(0,0,0,0.15)",
      whiteSpace: "nowrap",
    }}
  >
    {text}
  </div>
);

/** Kartu putih di atas tiap karakter (isi per aspek). */
export const InfoCard: React.FC<{
  title: string;
  accent?: string;
  active: boolean;
  children?: React.ReactNode;
  width?: number;
}> = ({ title, accent = C.red500, active, children, width = 284 }) => (
  <div
    style={{
      width,
      minHeight: 132,
      backgroundColor: active ? "#fff" : "rgba(255,255,255,0.45)",
      border: active ? "none" : `3px dashed ${C.dark300}`,
      borderRadius: 20,
      padding: "22px 14px 16px",
      textAlign: "center",
      boxShadow: active ? "0 14px 30px rgba(12,7,5,0.16)" : "none",
      position: "relative",
    }}
  >
    <div
      style={{
        position: "absolute",
        top: 10,
        left: "50%",
        translate: "-50% 0",
        width: 56,
        height: 7,
        borderRadius: 99,
        backgroundColor: accent,
        opacity: active ? 1 : 0.35,
      }}
    />
    <div
      style={{
        fontFamily: FONT,
        fontSize: 24,
        fontWeight: 800,
        color: active ? C.dark500 : C.dark300,
        lineHeight: 1.25,
        marginTop: 8,
      }}
    >
      {title}
    </div>
    {children}
  </div>
);

/** Rak buku flat di latar scene aspek — mengisi ruang tengah seperti referensi. */
export const BookshelfBackdrop: React.FC = () => {
  const bookTones = [C.red300, C.gold300, C.cream600, C.red400, C.gold400, C.cream500, C.dark300];
  const shelf = (seed: number) => (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "10px 0",
      }}
    >
      {[0, 1, 2, 3, 4].map((row) => (
        <div key={row}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 168, padding: "0 12px" }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                style={{
                  width: 30 + ((seed + row * 3 + i * 5) % 3) * 7,
                  height: 118 + ((seed + i * 7 + row * 11) % 4) * 16,
                  backgroundColor: bookTones[(seed + row * 7 + i * 3) % bookTones.length],
                  borderRadius: "5px 5px 0 0",
                  opacity: 0.9,
                }}
              />
            ))}
          </div>
          <div style={{ height: 10, backgroundColor: C.cream600, borderRadius: 5, opacity: 0.8 }} />
        </div>
      ))}
    </div>
  );
  return (
    <div
      style={{
        position: "absolute",
        top: 620,
        bottom: 560,
        left: -30,
        right: -30,
        display: "flex",
        justifyContent: "space-between",
        opacity: 0.8,
      }}
    >
      <div style={{ width: 330 }}>{shelf(1)}</div>
      <div style={{ width: 330 }}>{shelf(4)}</div>
    </div>
  );
}
