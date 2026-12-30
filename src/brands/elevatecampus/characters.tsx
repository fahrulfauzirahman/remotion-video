import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, skinHex, type SkinTone } from "./theme";

export type { SkinTone };

/**
 * Karakter kartun elevateCAMPUS — digambar murni pakai SVG (code-drawn).
 *
 * Kenapa SVG, bukan gambar AI: referensi S1/S2/S3 pakai karakter chibi
 * yang konsisten; SVG bikin ekspresi & pose bisa dianimasikan per frame
 * (happy / thinking / celebrate, lengan naik-turun, dll) tanpa aset eksternal.
 *
 * viewBox cairan 320x380. Semua ukuran relatif, tinggal scale via width.
 */

export type Pose = "idle" | "happy" | "thinking" | "celebrate" | "point";
export type Expression = "happy" | "neutral" | "thinking" | "surprised";

const GRADS = ["ecSkin", "ecCheek"];

export const CharacterDefs: React.FC = () => (
  <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
    <defs>
      {GRADS.map((id) => (
        <radialGradient key={id} id={id} cx="50%" cy="38%" r="65%">
          {id === "ecSkin" ? (
            <>
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
              <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.10" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#F6A48B" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#F6A48B" stopOpacity="0" />
            </>
          )}
        </radialGradient>
      ))}
      <linearGradient id="ecGown" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={C.dark600} />
        <stop offset="100%" stopColor={C.dark800} />
      </linearGradient>
      <linearGradient id="ecGownRed" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={C.red600} />
        <stop offset="100%" stopColor={C.dark900} />
      </linearGradient>
    </defs>
  </svg>
);

type ArmProps = {
  side: "left" | "right";
  pose: Pose;
  shirt: string;
  skin: string;
  celebrating: boolean;
  celebrateT: number;
  pointT: number;
  thinkingT: number;
};

const Arm: React.FC<ArmProps> = ({
  side,
  pose,
  shirt,
  skin,
  celebrating,
  celebrateT,
  pointT,
  thinkingT,
}) => {
  const mirror = side === "left" ? -1 : 1;
  let rotate = 12 * mirror;
  let raise = 0; // 0 = ke bawah, 1 = ke atas
  if (celebrating) {
    rotate = 155 * mirror;
    raise = celebrateT;
  } else if (pose === "point" && side === "right") {
    rotate = 78;
    raise = pointT;
  } else if (pose === "thinking" && side === "right") {
    rotate = 135;
    raise = thinkingT;
  } else if (pose === "happy") {
    rotate = 28 * mirror;
  }
  const rot = 12 * mirror + (rotate - 12 * mirror) * raise;
  return (
    <g
      transform={`translate(${side === "left" ? 118 : 202} 232) rotate(${rot})`}
    >
      {/* lengan baju */}
      <rect x={-11} y={0} width={22} height={52} rx={11} fill={shirt} />
      {/* tangan */}
      <circle cx={0} cy={62} r={11} fill={skin} stroke={skinDarken(skin)} strokeWidth={1.4} />
      <circle cx={0} cy={62} r={11} fill="url(#ecSkin)" />
    </g>
  );
};

function skinDarken(hex: string): string {
  const m = hex.replace("#", "");
  const n = parseInt(m, 16);
  const r = Math.max(0, ((n >> 16) & 255) - 38);
  const g = Math.max(0, ((n >> 8) & 255) - 38);
  const b = Math.max(0, (n & 255) - 38);
  return `rgb(${r},${g},${b})`;
}

export type CharacterProps = {
  skin?: SkinTone;
  hair?: string;
  shirt?: string;
  bottom?: string;
  pose?: Pose;
  expression?: Expression;
  /** toga wisuda ala referensi (dipakai scene podium & penutup) */
  gown?: boolean;
  gownAccent?: string;
  width?: number;
  style?: React.CSSProperties;
};

export const Character: React.FC<CharacterProps> = ({
  skin = "light",
  hair = C.hairDark,
  shirt = C.red500,
  bottom = C.dark600,
  pose = "idle",
  expression = pose === "celebrate" ? "happy" : pose === "thinking" ? "thinking" : "happy",
  gown = false,
  gownAccent = C.gold400,
  width = 170,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const hijab = skin === "hijab";
  const skinFill = hijab ? skinHex.mid : skinHex[skin];
  const shirtCol = gown ? C.dark700 : shirt;

  // --- timing animasi ---
  const celebrateT = interpolate(frame, [0, 0.35 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pointT = interpolate(frame, [0, 0.35 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const thinkingT = interpolate(frame, [0, 0.4 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const celebrateBounce =
    pose === "celebrate"
      ? Math.max(0, Math.sin((frame / fps) * Math.PI * 3.2)) * 9
      : 0;
  const idleBob = pose === "idle" ? Math.sin((frame / fps) * Math.PI * 2) * 2.2 : 0;
  const armWave = pose === "celebrate" ? Math.sin((frame / fps) * Math.PI * 6) * 10 : 0;

  const celebrating = pose === "celebrate" || pose === "happy";

  return (
    <svg
      viewBox="0 0 320 380"
      width={width}
      height={(width * 380) / 320}
      style={{ display: "block", overflow: "visible", ...style }}
      role="img"
      aria-label="Karakter mahasiswa elevateCAMPUS"
    >
      {/* bayangan */}
      <ellipse cx={160} cy={362} rx={78} ry={11} fill="#000" opacity={0.14} />

      <g transform={`translate(0 ${idleBob - celebrateBounce})`}>
        {/* ===== kaki & sepatu ===== */}
        {!gown ? (
          <>
            <rect x={128} y={300} width={20} height={44} rx={7} fill={bottom} />
            <rect x={172} y={300} width={20} height={44} rx={7} fill={bottom} />
          </>
        ) : (
          <>
            <rect x={126} y={312} width={68} height={34} rx={6} fill={C.dark800} />
          </>
        )}
        <ellipse cx={136} cy={350} rx={17} ry={8} fill={C.dark900} />
        <ellipse cx={184} cy={350} rx={17} ry={8} fill={C.dark900} />

        {/* ===== lengan (di belakang torso saat celebrate sebagian) ===== */}
        <g transform={pose === "celebrate" ? `rotate(${armWave} 160 232)` : undefined}>
          <Arm
            side="left"
            pose={pose}
            shirt={shirtCol}
            skin={skinFill}
            celebrating={celebrating && pose === "celebrate"}
            celebrateT={celebrateT}
            pointT={pointT}
            thinkingT={thinkingT}
          />
          <Arm
            side="right"
            pose={pose}
            shirt={shirtCol}
            skin={skinFill}
            celebrating={celebrating && pose === "celebrate"}
            celebrateT={Math.min(1, celebrateT * 1.08)}
            pointT={pointT}
            thinkingT={thinkingT}
          />
        </g>

        {/* ===== torso ===== */}
        {gown ? (
          <>
            <path
              d="M118 232 Q160 214 202 232 L212 322 Q160 334 108 322 Z"
              fill="url(#ecGown)"
            />
            <path
              d="M160 226 L160 326"
              stroke={gownAccent}
              strokeWidth={5}
              strokeLinecap="round"
            />
            <path
              d="M138 228 L160 258 L182 228 L182 244 L160 270 L138 244 Z"
              fill={gownAccent}
            />
            <circle cx={160} cy={282} r={9} fill={gownAccent} stroke={C.dark800} strokeWidth={2} />
          </>
        ) : (
          <>
            <path
              d="M116 230 Q160 212 204 230 L200 310 Q160 320 120 310 Z"
              fill={shirt}
            />
            {/* kerah V + kaos dalam putih */}
            <path d="M142 222 L160 246 L178 222 L172 238 L160 256 L148 238 Z" fill={C.cream50} />
            <rect x={122} y={296} width={76} height={16} rx={6} fill={bottom} />
            <rect x={152} y={299} width={16} height={10} rx={2} fill={C.gold400} />
            {hijab ? (
              <path
                d="M128 268 Q160 300 192 268 L188 306 Q160 316 132 306 Z"
                fill={C.dark700}
                opacity={0.95}
              />
            ) : null}
          </>
        )}

        {/* ===== kepala ===== */}
        {hijab ? (
          <>
            {/* hijab menutupi rambut & leher */}
            <path
              d="M160 62 C116 62 96 100 98 140 C100 178 112 216 128 232 C140 244 180 244 192 232 C208 216 220 178 222 140 C224 100 204 62 160 62 Z"
              fill={C.dark700}
            />
            <path
              d="M160 78 C128 78 110 104 112 138 C113 164 122 190 132 202 C146 214 174 214 188 202 C198 190 207 164 208 138 C210 104 192 78 160 78 Z"
              fill={skinFill}
            />
            {/* wajah */}
            <Face expression={expression} />
            {/* dagu hijab */}
            <path
              d="M118 196 Q160 224 202 196 L196 226 Q160 242 124 226 Z"
              fill={C.dark700}
            />
          </>
        ) : (
          <>
            {/* rambut */}
            <path
              d="M104 128 C100 82 124 54 160 54 C196 54 220 82 216 128 C210 106 196 94 176 96 C150 98 128 104 118 120 C112 129 108 128 104 128 Z"
              fill={hair}
            />
            <ellipse cx={160} cy={142} rx={56} ry={58} fill={skinFill} />
            <ellipse cx={160} cy={142} rx={56} ry={58} fill="url(#ecSkin)" />
            {/* poni rambut di atas dahi */}
            <path
              d="M106 122 C112 84 136 62 162 62 C190 62 212 86 216 120 C200 100 178 92 158 96 C136 100 118 108 106 122 Z"
              fill={hair}
            />
            <Face expression={expression} />
          </>
        )}

        {/* ===== toga topi wisuda ===== */}
        {gown ? (
          <g transform="rotate(-3 160 66)">
            <polygon points="160,34 232,62 160,90 88,62" fill={C.dark800} />
            <polygon points="118,72 202,72 202,94 118,94" fill={C.dark700} />
            <line x1={160} y1={62} x2={224} y2={84} stroke={C.gold400} strokeWidth={4} strokeLinecap="round" />
            <circle cx={160} cy={62} r={5} fill={C.gold400} />
            <line x1={224} y1={84} x2={224} y2={108} stroke={C.gold400} strokeWidth={4} strokeLinecap="round" />
            <circle cx={224} cy={112} r={5} fill={C.gold400} />
          </g>
        ) : null}
      </g>
    </svg>
  );
};

const Face: React.FC<{ expression: Expression }> = ({ expression }) => {
  return (
    <g>
      {/* pipi merona */}
      <ellipse cx={122} cy={162} rx={13} ry={8} fill="url(#ecCheek)" />
      <ellipse cx={198} cy={162} rx={13} ry={8} fill="url(#ecCheek)" />
      {/* hidung */}
      <path
        d="M160 146 Q165 156 160 162"
        fill="none"
        stroke={C.skinDeep}
        strokeWidth={2.4}
        strokeLinecap="round"
        opacity={0.65}
      />
      {expression === "thinking" ? (
        <>
          <line x1={128} y1={132} x2={146} y2={138} stroke={C.dark700} strokeWidth={4} strokeLinecap="round" />
          <line x1={192} y1={132} x2={174} y2={138} stroke={C.dark700} strokeWidth={4} strokeLinecap="round" />
          <ellipse cx={138} cy={148} rx={7} ry={8} fill={C.dark800} />
          <ellipse cx={182} cy={148} rx={7} ry={8} fill={C.dark800} />
          <circle cx={140} cy={145} r={2.2} fill="#fff" />
          <circle cx={184} cy={145} r={2.2} fill="#fff" />
          {/* mulut miring mikir */}
          <path d="M148 180 Q160 174 172 180" fill="none" stroke={C.dark700} strokeWidth={3.4} strokeLinecap="round" />
        </>
      ) : expression === "surprised" ? (
        <>
          <line x1={128} y1={130} x2={148} y2={128} stroke={C.dark700} strokeWidth={4} strokeLinecap="round" />
          <line x1={172} y1={128} x2={192} y2={130} stroke={C.dark700} strokeWidth={4} strokeLinecap="round" />
          <ellipse cx={138} cy={148} rx={8} ry={10} fill={C.dark800} />
          <ellipse cx={182} cy={148} rx={8} ry={10} fill={C.dark800} />
          <circle cx={141} cy={144} r={2.6} fill="#fff" />
          <circle cx={185} cy={144} r={2.6} fill="#fff" />
          <ellipse cx={160} cy={180} rx={9} ry={11} fill="#7A2E1D" />
          <ellipse cx={160} cy={186} rx={6} ry={5} fill="#E87A6B" />
        </>
      ) : (
        <>
          <path d="M126 134 Q138 128 150 134" fill="none" stroke={C.dark700} strokeWidth={4} strokeLinecap="round" />
          <path d="M170 134 Q182 128 194 134" fill="none" stroke={C.dark700} strokeWidth={4} strokeLinecap="round" />
          <ellipse cx={138} cy={150} rx={7.5} ry={9} fill={C.dark800} />
          <ellipse cx={182} cy={150} rx={7.5} ry={9} fill={C.dark800} />
          <circle cx={140.5} cy={147} r={2.4} fill="#fff" />
          <circle cx={184.5} cy={147} r={2.4} fill="#fff" />
          {expression === "neutral" ? (
            <path d="M146 180 Q160 186 174 180" fill="none" stroke={C.dark700} strokeWidth={3.4} strokeLinecap="round" />
          ) : (
            <>
              <path d="M142 172 Q160 194 178 172 Q160 182 142 172 Z" fill="#7A2E1D" />
              <path d="M150 182 Q160 190 170 182 Q160 186 150 182 Z" fill="#E87A6B" />
              <path d="M142 172 Q160 182 178 172" fill="none" stroke={C.dark700} strokeWidth={3} strokeLinecap="round" />
            </>
          )}
        </>
      )}
    </g>
  );
};
