/**
 * CampusVariantStudent — varian template dari karakter BEKU CampusStudent.
 *
 * File beku src/campus-student.tsx TIDAK diubah. Komponen ini menggambar
 * ulang rig dari data yang sama (POSES/POSE_FACES/EXPRESSIONS di rig-data.ts)
 * dengan poseBox, pivot, dan pemetaan ekspresi yang disalin verbatim,
 * lalu menambahkan per varian:
 *   - remap warna PER GRUP (hex yang sama dipakai lintas grup di rig asli,
 *     mis. #21130F = rambut di kepala tapi celana depan di kaki — jadi
 *     remap harus per grup, bukan ganti hex global),
 *   - aksesori yang digambar dalam koordinat viewBox pose yang sama
 *     (kanonis = pose hold; pose lain digeser pakai offset bbox terukur:
 *     kepala hold->wave +346.5, hold->step +707.6;
 *     torso hold->wave +352, hold->step +704).
 *
 * Varian: female (rambut panjang + rok), sma (lebih muda: skala disarankan
 * 0.84 di meta + seragam/topi/dasi), scientist (jas lab + goggles),
 * business (blazer + dasi), medical (jas dokter + scrubs + stetoskop).
 * Kaki, tumpuan, ekspresi, dan animasi idle/lambaian identik dengan aslinya.
 */
import { POSES, POSE_FACES, EXPRESSIONS, type RigNode, type SvgPath } from "./rig-data";
import type { ExprName, PoseName } from "./campus-student";

export type CampusVariantName = "female" | "sma" | "scientist" | "business" | "medical";

export const CAMPUS_VARIANT_META: Record<
  CampusVariantName,
  { label: string; description: string; scale: number }
> = {
  female: { label: "Campus Girl", description: "Cewek · rambut panjang + rok kampus", scale: 1 },
  sma: { label: "Anak SMA", description: "Lebih muda · seragam + topi sekolah + dasi", scale: 0.84 },
  scientist: { label: "Anak Scientis", description: "Jas lab + kacamata pelindung di dahi", scale: 1 },
  business: { label: "Ekonomi & Bisnis", description: "Blazer + dasi + lencana grafik", scale: 1 },
  medical: { label: "Kedokteran", description: "Jas dokter + scrubs + stetoskop", scale: 1 },
};

type ColorMap = Record<string, string>;

const remapPaths = (paths: SvgPath[] | undefined, map: ColorMap): SvgPath[] =>
  (paths ?? []).map((p) => ({
    ...p,
    fill: p.fill ? (map[p.fill.toUpperCase()] ?? p.fill) : p.fill,
    stroke: p.stroke ? (map[p.stroke.toUpperCase()] ?? p.stroke) : p.stroke,
  }));

const DrawPaths: React.FC<{ paths?: SvgPath[] }> = ({ paths }) => (
  <>
    {(paths ?? []).map((p, i) => (
      <path key={i} {...p} />
    ))}
  </>
);

/** Render grup rig rekursif dengan remap warna grup ini. */
const RigGroup: React.FC<{ node?: RigNode; map: ColorMap }> = ({ node, map }) =>
  node ? (
    <>
      <DrawPaths paths={remapPaths(node.paths, map)} />
      {Object.entries(node.groups ?? {}).map(([name, child]) => (
        <RigGroup key={name} node={child} map={map} />
      ))}
    </>
  ) : null;

const rot = (cx: number, cy: number, a: number) =>
  `translate(${cx} ${cy}) rotate(${a}) translate(${-cx} ${-cy})`;

// ------------------------------------------------------------------ palettes

type VariantPalette = {
  skin: string;
  skinShadow: string;
  hair: string;
  shirt: string;
  collarAccent: string;
  strap: string;
  sleeve: string;
  sleeveShade: string;
  hand: string;
  pantsBack: string;
  pantsFront: string;
  backpack: string;
  backpackDark: string;
  bookGold: string;
  bookGoldDark: string;
  bookRed: string;
  bookRedDark: string;
};

const SKIN = "#C98C62";
const SKIN_SHADOW = "#AC6D4A";

const PALETTES: Record<CampusVariantName, VariantPalette> = {
  female: {
    skin: SKIN, skinShadow: SKIN_SHADOW,
    hair: "#503126",
    shirt: "#FFD9C2", collarAccent: "#E4698B", strap: "#8E3A63",
    sleeve: "#FFD9C2", sleeveShade: "#F0B48F", hand: SKIN,
    pantsBack: "#3D4E6E", pantsFront: "#2C3A56",
    backpack: "#A63A69", backpackDark: "#7C2D52",
    bookGold: "#E8A317", bookGoldDark: "#B97E0E",
    bookRed: "#177E89", bookRedDark: "#0E5F69",
  },
  sma: {
    skin: SKIN, skinShadow: SKIN_SHADOW,
    hair: "#3A2618",
    shirt: "#FFFFFF", collarAccent: "#1D3A6E", strap: "#2456A6",
    sleeve: "#FFFFFF", sleeveShade: "#DDE8F5", hand: SKIN,
    pantsBack: "#22365E", pantsFront: "#1A2B4D",
    backpack: "#2563B8", backpackDark: "#173A7A",
    bookGold: "#F2B705", bookGoldDark: "#C99300",
    bookRed: "#0E7C86", bookRedDark: "#0A5A63",
  },
  scientist: {
    skin: SKIN, skinShadow: SKIN_SHADOW,
    hair: "#2F2119",
    shirt: "#CDEFF3", collarAccent: "#0E7C86", strap: "#40536B",
    sleeve: "#E8F6F8", sleeveShade: "#BFE0E8", hand: "#63B8D6",
    pantsBack: "#46566B", pantsFront: "#2F3E52",
    backpack: "#33536E", backpackDark: "#22344A",
    bookGold: "#12A5A5", bookGoldDark: "#0B6B74",
    bookRed: "#355C8A", bookRedDark: "#274A73",
  },
  business: {
    skin: SKIN, skinShadow: SKIN_SHADOW,
    hair: "#211A16",
    shirt: "#FFFFFF", collarAccent: "#8C1D18", strap: "#26324D",
    sleeve: "#26344E", sleeveShade: "#182338", hand: SKIN,
    pantsBack: "#2B3342", pantsFront: "#1D2533",
    backpack: "#27364F", backpackDark: "#182234",
    bookGold: "#FFB800", bookGoldDark: "#DE9E00",
    bookRed: "#36465E", bookRedDark: "#26324D",
  },
  medical: {
    skin: SKIN, skinShadow: SKIN_SHADOW,
    hair: "#2B211C",
    shirt: "#22A99A", collarAccent: "#0F766E", strap: "#155E63",
    sleeve: "#22A99A", sleeveShade: "#148276", hand: "#63CDBB",
    pantsBack: "#175E5A", pantsFront: "#0F4547",
    backpack: "#178276", backpackDark: "#0D4F4A",
    bookGold: "#14B8A6", bookGoldDark: "#0F766E",
    bookRed: "#DC2626", bookRedDark: "#B91C1C",
  },
};

// ---------------------------------------------------------------- accessories
// Semua koordinat aksesori kanonis pose hold (kepala x149-250 y228-351,
// torso x131-266 y357-567, leher x168-230). dx = pergeseran pose.

const FemaleHairBack: React.FC<{ dx: number; palette: VariantPalette }> = ({ dx, palette }) => (
  <g transform={`translate(${dx} 0)`}>
    <path
      d="M199 202C144 202 127 264 133 346C137 406 150 454 172 476C190 494 208 494 226 476C248 454 261 406 265 346C271 264 254 202 199 202Z"
      fill="#3B2317"
      stroke="#2E1A10"
      strokeWidth={3}
      strokeLinejoin="round"
    />
    <path d="M152 300C148 360 152 420 166 462" fill="none" stroke={palette.hair} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
    <path d="M246 300C250 360 246 420 232 462" fill="none" stroke={palette.hair} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
  </g>
);

const FemaleSkirt: React.FC<{ dx: number; palette: VariantPalette }> = ({ dx, palette }) => (
  <g transform={`translate(${dx} 0)`}>
    <path
      d="M151 520L246 520C258 585 278 655 293 724C258 742 139 742 104 724C119 655 139 585 151 520Z"
      fill={palette.pantsFront}
      stroke={palette.pantsBack}
      strokeWidth={3}
      strokeLinejoin="round"
    />
    <path d="M151 520L246 520L249 560L148 560Z" fill={palette.pantsBack} />
    <path d="M168 578C162 632 158 682 156 718" fill="none" stroke={palette.pantsBack} strokeWidth={4} strokeLinecap="round" />
    <path d="M199 582L199 722" fill="none" stroke={palette.pantsBack} strokeWidth={4} strokeLinecap="round" />
    <path d="M230 578C236 632 240 682 242 718" fill="none" stroke={palette.pantsBack} strokeWidth={4} strokeLinecap="round" />
    <path d="M116 704C160 722 237 722 281 704" fill="none" stroke={palette.pantsBack} strokeWidth={4} strokeLinecap="round" />
  </g>
);

const FemaleFrontHair: React.FC<{ dx: number; palette: VariantPalette }> = ({ dx, palette }) => (
  <g transform={`translate(${dx} 0)`}>
    <path
      d="M152 252C138 305 142 375 156 432C160 450 176 452 182 438C172 385 170 325 174 282C162 286 154 272 152 252Z"
      fill={palette.hair}
      stroke="#2E1A10"
      strokeWidth={2.5}
      strokeLinejoin="round"
    />
    <path
      d="M247 252C261 305 257 375 243 432C239 450 223 452 217 438C227 385 229 325 225 282C237 286 245 272 247 252Z"
      fill={palette.hair}
      stroke="#2E1A10"
      strokeWidth={2.5}
      strokeLinejoin="round"
    />
    {/* pita rambut */}
    <path d="M240 230L220 215C211 228 211 242 220 254L240 238Z" fill="#E4698B" stroke="#C24A70" strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M246 230L266 215C275 228 275 242 266 254L246 238Z" fill="#E4698B" stroke="#C24A70" strokeWidth={2.5} strokeLinejoin="round" />
    <circle cx={243} cy={235} r={7} fill="#C24A70" />
  </g>
);

const SmaCap: React.FC<{ dx: number }> = ({ dx }) => (
  <g transform={`translate(${dx} 0)`}>
    <path
      d="M148 284C150 238 172 215 200 215C228 215 250 238 252 284C225 274 175 274 148 284Z"
      fill="#1D3A6E"
      stroke="#142A52"
      strokeWidth={3}
      strokeLinejoin="round"
    />
    <path
      d="M144 284C172 298 228 298 256 284C254 296 230 304 200 304C170 304 146 296 144 284Z"
      fill="#142A52"
    />
    <circle cx={200} cy={217} r={6.5} fill="#FFB800" stroke="#C99300" strokeWidth={2} />
    <path d="M200 222L200 274" stroke="#2B4C8F" strokeWidth={4} strokeLinecap="round" />
  </g>
);

const ScientistHairAndGoggles: React.FC<{ dx: number; palette: VariantPalette }> = ({ dx, palette }) => (
  <g transform={`translate(${dx} 0)`}>
    {/* rambut jabrik */}
    <path
      d="M160 248L148 212L176 232L178 200L198 226L216 196L222 230L248 212L240 248C214 234 184 234 160 248Z"
      fill={palette.hair}
      stroke="#1D120B"
      strokeWidth={2.5}
      strokeLinejoin="round"
    />
    {/* tali goggles */}
    <path d="M146 264C175 254 225 254 254 264" fill="none" stroke="#17475D" strokeWidth={7} strokeLinecap="round" />
    {/* lensa */}
    <rect x={158} y={250} width={34} height={30} rx={11} fill="#AEE7F5" fillOpacity={0.85} stroke="#17475D" strokeWidth={5} />
    <rect x={208} y={250} width={34} height={30} rx={11} fill="#AEE7F5" fillOpacity={0.85} stroke="#17475D" strokeWidth={5} />
    <path d="M192 262L208 262" stroke="#17475D" strokeWidth={5} strokeLinecap="round" />
    <path d="M166 258L178 258" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.9} />
    <path d="M216 258L228 258" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.9} />
  </g>
);

const MedicalCap: React.FC<{ dx: number }> = ({ dx }) => (
  <g transform={`translate(${dx} 0)`}>
    <path
      d="M150 286C150 240 172 219 200 219C228 219 250 240 250 286C224 273 176 273 150 286Z"
      fill="#14B8A6"
      stroke="#0F766E"
      strokeWidth={3}
      strokeLinejoin="round"
    />
    <path d="M154 278C178 268 222 268 246 278" fill="none" stroke="#0F766E" strokeWidth={5} strokeLinecap="round" />
    <circle cx={200} cy={221} r={7} fill="#0F766E" />
    <path d="M178 232C172 248 170 262 172 274" fill="none" stroke="#0F766E" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    <path d="M222 232C228 248 230 262 228 274" fill="none" stroke="#0F766E" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
  </g>
);

const HeadAccessory: React.FC<{ variant: CampusVariantName; dx: number; palette: VariantPalette }> = ({
  variant,
  dx,
  palette,
}) => {
  if (variant === "female") return <FemaleFrontHair dx={dx} palette={palette} />;
  if (variant === "sma") return <SmaCap dx={dx} />;
  if (variant === "scientist") return <ScientistHairAndGoggles dx={dx} palette={palette} />;
  if (variant === "medical") return <MedicalCap dx={dx} />;
  return null;
};

const FaceAccessory: React.FC<{ variant: CampusVariantName; dx: number }> = ({ variant, dx }) => {
  if (variant === "female" || variant === "sma") {
    const tone = variant === "female" ? "#E4698B" : "#F0917A";
    return (
      <g transform={`translate(${dx} 0)`}>
        <ellipse cx={172} cy={323} rx={10} ry={6} fill={tone} opacity={0.55} />
        <ellipse cx={227} cy={323} rx={10} ry={6} fill={tone} opacity={0.55} />
      </g>
    );
  }
  if (variant === "business") {
    return (
      <g transform={`translate(${dx} 0)`} fill="none" stroke="#26324D" strokeWidth={4} strokeLinecap="round">
        <circle cx={186} cy={310} r={14} fill="#FFFFFF" fillOpacity={0.12} />
        <circle cx={213} cy={310} r={14} fill="#FFFFFF" fillOpacity={0.12} />
        <path d="M200 308L199 308" strokeWidth={5} />
        <path d="M172 306L152 300" />
        <path d="M227 306L247 300" />
      </g>
    );
  }
  return null;
};

const COAT_STYLE: Record<"scientist" | "business" | "medical", { main: string; shade: string; opening: string }> = {
  scientist: { main: "#FFFFFF", shade: "#C3D2DD", opening: "#CDEFF3" },
  business: { main: "#27364F", shade: "#182338", opening: "#FFFFFF" },
  medical: { main: "#FFFFFF", shade: "#C9D8E0", opening: "#22A99A" },
};

const TorsoCoat: React.FC<{ variant: "scientist" | "business" | "medical"; dx: number }> = ({ variant, dx }) => {
  const s = COAT_STYLE[variant];
  return (
    <g transform={`translate(${dx} 0)`}>
      <path
        d="M142 356L255 356C264 421 267 496 259 567L138 567C130 496 133 421 142 356Z"
        fill={s.main}
        stroke={s.shade}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {/* bukaan tengah: warna baju di dalamnya tetap terlihat */}
      <path d="M180 356L217 356L208 514L189 514Z" fill={s.opening} />
      <path d="M180 358L196 440L189 512" fill="none" stroke={s.shade} strokeWidth={4} strokeLinecap="round" />
      <path d="M217 358L201 440L208 512" fill="none" stroke={s.shade} strokeWidth={4} strokeLinecap="round" />
      <path d="M198 514L198 560" stroke={s.shade} strokeWidth={4} strokeLinecap="round" />
      <rect x={145} y={522} width={28} height={16} rx={4} fill="none" stroke={s.shade} strokeWidth={3.5} />
      <rect x={224} y={522} width={28} height={16} rx={4} fill="none" stroke={s.shade} strokeWidth={3.5} />
      {variant === "business" && (
        <path d="M238 378L258 378L253 396L243 396Z" fill="#FFB800" stroke="#C99300" strokeWidth={2.5} strokeLinejoin="round" />
      )}
    </g>
  );
};

const TorsoTie: React.FC<{ variant: "sma" | "business"; dx: number }> = ({ variant, dx }) => (
  <g transform={`translate(${dx} 0)`}>
    <path d="M191 356L206 356L202 380L195 380Z" fill="#961E1E" stroke="#6E1414" strokeWidth={2.5} strokeLinejoin="round" />
    <path
      d="M195 378L202 378L207 452L198.5 476L190 452Z"
      fill={variant === "sma" ? "#C62828" : "#B12323"}
      stroke="#6E1414"
      strokeWidth={2.5}
      strokeLinejoin="round"
    />
    <path d="M194 420L203 420" stroke="#FFB800" strokeWidth={4} strokeLinecap="round" />
  </g>
);

/** Aksesori terakhir di torso (digambar SETELAH buku+lengan, jadi terlihat). */
const LateTorsoAccessory: React.FC<{ variant: CampusVariantName; dx: number }> = ({ variant, dx }) => {
  if (variant === "sma") {
    return (
      <g transform={`translate(${dx} 0)`}>
        <path d="M176 364C205 402 228 458 241 516" fill="none" stroke="#2563B8" strokeWidth={6} strokeLinecap="round" />
        <g transform="translate(243 518)">
          <rect x={-17} y={0} width={34} height={44} rx={7} fill="#FFFFFF" stroke="#B9C8DC" strokeWidth={3} />
          <rect x={-9} y={-6} width={18} height={10} rx={4} fill="#2563B8" />
          <rect x={-10} y={12} width={20} height={6} rx={3} fill="#1D3A6E" />
          <rect x={-10} y={23} width={14} height={5} rx={2.5} fill="#9DB4D0" />
          <rect x={-10} y={32} width={17} height={5} rx={2.5} fill="#9DB4D0" />
        </g>
      </g>
    );
  }
  if (variant === "scientist") {
    return (
      <g transform={`translate(${dx} 0)`}>
        <circle cx={154} cy={538} r={18} fill="#EFFBFF" stroke="#0E7C86" strokeWidth={4} />
        <path
          d="M150 526L158 526L158 536L166 549C167 553 164 556 160 556L148 556C144 556 141 553 142 549L150 536Z"
          fill="#12A5A5"
          stroke="#0B6B74"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <circle cx={151} cy={548} r={2.4} fill="#FFFFFF" />
        <circle cx={157} cy={552} r={1.8} fill="#FFFFFF" />
      </g>
    );
  }
  if (variant === "business") {
    return (
      <g transform={`translate(${dx} 0)`}>
        <rect x={224} y={518} width={40} height={40} rx={9} fill="#FFFFFF" stroke="#FFB800" strokeWidth={3.5} />
        <rect x={233} y={540} width={6} height={10} rx={2} fill="#27364F" />
        <rect x={242} y={534} width={6} height={16} rx={2} fill="#C62828" />
        <rect x={251} y={528} width={6} height={22} rx={2} fill="#FFB800" />
      </g>
    );
  }
  if (variant === "medical") {
    return (
      <g transform={`translate(${dx} 0)`}>
        {/* stetoskop melingkar di leher, dada di bawah buku */}
        <path
          d="M168 360C165 432 175 492 198 528C221 492 231 432 228 360"
          fill="none"
          stroke="#243447"
          strokeWidth={7}
          strokeLinecap="round"
        />
        <circle cx={168} cy={358} r={6} fill="#243447" />
        <circle cx={228} cy={358} r={6} fill="#243447" />
        <circle cx={198} cy={536} r={14} fill="#DCE6EF" stroke="#64748B" strokeWidth={5} />
        <circle cx={198} cy={536} r={6} fill="#94A3B8" />
        {/* patch palang merah di saku jas */}
        <rect x={136} y={518} width={38} height={38} rx={8} fill="#FFFFFF" stroke="#DC2626" strokeWidth={3.5} />
        <path d="M151 526L159 526L159 534L167 534L167 542L159 542L159 550L151 550L151 542L143 542L143 534L151 534Z" fill="#DC2626" />
      </g>
    );
  }
  return null;
};

// -------------------------------------------------------------------- main

export const CampusVariantStudent: React.FC<{
  variant: CampusVariantName;
  pose?: PoseName;
  expression?: ExprName;
  waveAmp?: number; // 0..1 amplitudo lambaian
  nod?: number; // derajat anggukan kepala tambahan
  phase?: number; // fase global (radian) untuk idle halus
}> = ({ variant, pose = "hold", expression = "smile", waveAmp = 0, nod = 0, phase = 0 }) => {
  const P = POSES[pose];
  const g = (name: string): RigNode => P.groups?.[name] ?? { paths: [] };
  const palette = PALETTES[variant];

  // viewBox + pivot: disalin verbatim dari CampusStudent beku.
  const poseBox: Record<PoseName, { x: number; y: number; w: number; h: number }> = {
    hold: { x: -235.6, y: 176, w: 929, h: 619 },
    wave: { x: 116, y: 176, w: 929, h: 619 },
    step: { x: 445.25, y: 176, w: 929, h: 619 },
  };
  const vb = poseBox[pose];

  const hips: Record<PoseName, { f: { x: number; y: number }; b: { x: number; y: number } }> = {
    hold: { f: { x: 237, y: 556 }, b: { x: 181, y: 550 } },
    wave: { f: { x: 589, y: 556 }, b: { x: 533, y: 550 } },
    step: { f: { x: 946.7, y: 549.7 }, b: { x: 875.8, y: 544.2 } },
  };
  const hip = hips[pose];
  const stepA = 0;
  const stepB = 0;

  const waveRot = Math.sin(phase * 2) * 14 * waveAmp;
  const elbowWave = { x: 631.5, y: 455.8 };

  const headTilt = Math.sin(phase) * 1.2 + nod;
  const neckP: Record<PoseName, { x: number; y: number }> = {
    hold: { x: 209.4, y: 346.1 },
    wave: { x: 555, y: 344.6 },
    step: { x: 917.2, y: 347.6 },
  };
  const bob = -Math.abs(Math.sin(phase)) * 2;

  const BROW_C: Record<ExprName, { x: number; y: number }> = {
    smile: { x: 231.4, y: 985.1 },
    neutral: { x: 363.4, y: 985.1 },
    blink: { x: 495.4, y: 985.1 },
    laugh: { x: 627.4, y: 985.1 },
    surprised: { x: 759.5, y: 981 },
    thinking: { x: 891, y: 985 },
  };
  const BROW_P: Record<PoseName, { x: number; y: number }> = {
    hold: { x: 206.4, y: 288.1 },
    wave: { x: 553.5, y: 288.3 },
    step: { x: 913.3, y: 289.2 },
  };
  const bc = BROW_C[expression];
  const bp = BROW_P[pose];
  const exprTransform = `translate(${bp.x - bc.x} ${bp.y - bc.y})`;

  const nativeExpr: Record<PoseName, ExprName> = { hold: "smile", wave: "laugh", step: "neutral" };
  const useNative = expression === nativeExpr[pose];

  // offset aksesori per pose (dari bbox terukur rig asli)
  const headDx: Record<PoseName, number> = { hold: 0, wave: 346.5, step: 707.6 };
  const bodyDx: Record<PoseName, number> = { hold: 0, wave: 352, step: 704 };

  // peta warna per grup untuk varian ini
  const legBackMap: ColorMap = { "#5C4037": palette.pantsBack, "#482F28": palette.pantsBack };
  const legFrontMap: ColorMap = { "#21130F": palette.pantsFront, "#5C4037": palette.pantsBack };
  const backpackMap: ColorMap = { "#961E1E": palette.backpackDark, "#C62828": palette.backpack };
  const neckMap: ColorMap = { "#C98C62": palette.skin, "#AC6D4A": palette.skinShadow };
  const torsoMap: ColorMap = {
    "#FFEDBF": palette.shirt,
    "#FFCB46": palette.collarAccent,
    "#C62828": palette.strap,
    "#CC9700": palette.collarAccent,
  };
  const armMap: ColorMap = { "#FFEDBF": palette.sleeve, "#FFDC80": palette.sleeveShade, "#C98C62": palette.hand };
  const bookGoldMap: ColorMap = { "#DE9E00": palette.bookGoldDark, "#FFB800": palette.bookGold };
  const bookRedMap: ColorMap = { "#961E1E": palette.bookRedDark, "#C62828": palette.bookRed };
  const skinMap: ColorMap = { "#C98C62": palette.skin };
  const hairMap: ColorMap = { "#21130F": palette.hair };

  return (
    <svg
      viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
      width="100%"
      height="100%"
      style={{ display: "block", overflow: "visible" }}
    >
      {/* kaki belakang */}
      <g transform={rot(hip.b.x, hip.b.y, stepB)}>
        <RigGroup node={g("leg_back")} map={legBackMap} />
      </g>
      {/* ransel */}
      <g transform={`translate(0 ${bob})`}>
        <RigGroup node={g("backpack")} map={backpackMap} />
      </g>
      {/* kaki depan */}
      <g transform={rot(hip.f.x, hip.f.y, stepA)}>
        <RigGroup node={g("leg_front")} map={legFrontMap} />
      </g>
      {/* rok varian female (statis di kaki, pinggang tertutup torso) */}
      {variant === "female" && <FemaleSkirt dx={bodyDx[pose]} palette={palette} />}
      {/* badan + tangan pemegang buku */}
      <g transform={`translate(0 ${bob})`}>
        {variant === "female" && <FemaleHairBack dx={headDx[pose]} palette={palette} />}
        <DrawPaths paths={remapPaths(g("neck").paths, neckMap)} />
        <DrawPaths paths={remapPaths(g("torso").paths, torsoMap)} />
        <RigGroup node={g("torso").groups?.["shoulder_straps"]} map={torsoMap} />
        {(variant === "scientist" || variant === "business" || variant === "medical") && (
          <TorsoCoat variant={variant} dx={bodyDx[pose]} />
        )}
        {(variant === "sma" || variant === "business") && <TorsoTie variant={variant} dx={bodyDx[pose]} />}
        {/* lengan lambaian: lengan ATAS tetap di bahu, hanya FOREARM yang
            digoyang di siku (identik dengan versi beku) */}
        {pose === "wave" ? (
          <>
            <DrawPaths paths={remapPaths(g("arm_back_upper").paths, armMap)} />
            <g transform={rot(elbowWave.x, elbowWave.y, waveRot)}>
              <RigGroup node={g("arm_back_upper").groups?.["arm_back_forearm"]} map={armMap} />
            </g>
          </>
        ) : (
          <RigGroup node={g("arm_back_upper")} map={armMap} />
        )}
        <DrawPaths paths={remapPaths(g("books").groups?.["book_gold"]?.paths, bookGoldMap)} />
        <DrawPaths paths={remapPaths(g("books").groups?.["book_red"]?.paths, bookRedMap)} />
        <RigGroup node={g("arm_front_upper")} map={armMap} />
        <LateTorsoAccessory variant={variant} dx={bodyDx[pose]} />
        {/* kepala + wajah */}
        <g transform={rot(neckP[pose].x, neckP[pose].y, headTilt)}>
          <DrawPaths paths={remapPaths(g("head").groups?.["head_skin"]?.paths, skinMap)} />
          <DrawPaths paths={remapPaths(g("head").groups?.["hair"]?.paths, hairMap)} />
          <HeadAccessory variant={variant} dx={headDx[pose]} palette={palette} />
          {useNative ? (
            <DrawPaths paths={POSE_FACES[pose]} />
          ) : (
            <g transform={exprTransform}>
              <DrawPaths paths={EXPRESSIONS[expression]} />
            </g>
          )}
          <FaceAccessory variant={variant} dx={headDx[pose]} />
        </g>
      </g>
    </svg>
  );
};
