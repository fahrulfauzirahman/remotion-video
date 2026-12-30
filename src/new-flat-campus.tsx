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
 * DEMO BARU — NewFlatCampus
 * Pakai SVG kit user: "Rig mahasiswa · elevateCAMPUS.svg"
 * (3 pose full-body: hold/wave/step + 6 ekspresi wajah, grup bernama lengkap).
 *
 * Bedanya dengan FlatDemo lama: karakter di sini membaca grup rig asli dari SVG
 * (thigh/knee/shin/foot, arm upper/forearm/elbow/hand, head/face), jadi kaki
 * bisa melangkah betulan dan ekspresi bisa diganti-ganti per adegan.
 * Path data diekstrak sekali ke ./rig-data.ts (lihat scripts/extract-rig.py).
 * Scene: karakter berdiri diam dari awal (pose depan tidak enak untuk jalan),
 * hanya badan atas dimainkan: lambaian tangan (pose wave + goyang siku),
 * anggukan kepala, ganti ekspresi smile->laugh, blink sesekali.
 * 10 detik @30fps, 1080x1920.
 */

import { POSES, POSE_FACES, EXPRESSIONS, type RigNode, type SvgPath } from "./rig-data";

export type NewFlatCampusProps = {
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

const DrawPaths: React.FC<{ paths?: SvgPath[] }> = ({ paths }) => (
  <>
    {(paths ?? []).map((p, i) => (
      <path key={i} {...p} />
    ))}
  </>
);

/** Render satu grup rig: path langsung + sub-grup rekursif (tanpa transform). */
const RigGroup: React.FC<{ node: RigNode }> = ({ node }) => (
  <>
    <DrawPaths paths={node.paths} />
    {Object.entries(node.groups ?? {}).map(([name, child]) => (
      <RigGroup key={name} node={child} />
    ))}
  </>
);

const rot = (cx: number, cy: number, a: number) =>
  `translate(${cx} ${cy}) rotate(${a}) translate(${-cx} ${-cy})`;

type PoseName = "hold" | "wave" | "step";
type ExprName = keyof typeof EXPRESSIONS;

/**
 * Karakter SVG kit user, di-rig per grup asli.
 *
 * Koordinat SVG asli per pose (lihat rig-data: poseBbox). Pose hold jadi
 * referensi kanvas 720x720 (translate -164.4,-201.1 dari pose hold asli):
 *   - pivot lutut: front (212.4, 437.9), back (136.6, 437.9)  [local]
 *   - pivot siku lambaian (pose wave): (633.9, 235.1)n (295.5, 436)n
 *     di kanvas lokal wave -> dikonversi saat render wave.
 */
const CampusStudent: React.FC<{
  pose: PoseName;
  expression: ExprName;
  waveAmp: number; // 0..1 amplitudo lambaian
  nod: number; // derajat anggukan kepala tambahan
  phase: number; // fase global (radian) untuk idle halus
}> = ({ pose, expression, waveAmp, nod, phase }) => {
  const P = POSES[pose];
  const g = (name: string): RigNode => P.groups?.[name] ?? { paths: [] };

  // viewBox DISAMAKAN ukurannya untuk semua pose (929x619) supaya skala
  // karakter tidak berubah saat pose berganti; hanya asal-x yang digeser
  // per pose (pusat karakter sheet: hold 200, wave 580.5, step 902.5 ->
  // semua dipetakan ke tengah viewBox 464.5). Tinggi & tumpuan kaki (y=795)
  // sama -> tidak ada lonjakan posisi antar-pose.
  // Asal-x per pose DIHITUNG dari bbox kaki asli (bukan perkiraan pusat sheet):
  // kaki hold x 113.4..316.4 (tengah 214.9), kaki wave x 465.4..668.4 (tengah 566.9),
  // kaki step x 809.2..1010.3 (tengah 909.75) -> semua dipetakan ke tengah 464.5.
  // (Dulu dipakai pusat sheet 200/580.5/902.5 -> kaki wave meleset ~41px.)
  const poseBox: Record<PoseName, { x: number; y: number; w: number; h: number }> = {
    hold: { x: -235.6, y: 176, w: 929, h: 619 },
    wave: { x: 116, y: 176, w: 929, h: 619 },
    step: { x: 445.25, y: 176, w: 929, h: 619 },
  };
  const vb = poseBox[pose];

  // pivot pangkal paha per pose: tengah-atas bbox paha (koordinat asli pose itu)
  const hips: Record<PoseName, { f: { x: number; y: number }; b: { x: number; y: number } }> = {
    hold: { f: { x: 237, y: 556 }, b: { x: 181, y: 550 } },
    wave: { f: { x: 589, y: 556 }, b: { x: 533, y: 550 } },
    step: { f: { x: 946.7, y: 549.7 }, b: { x: 875.8, y: 544.2 } },
  };
  const hip = hips[pose];
  // kaki SENGAJA tidak dipakai bergerak: pose depan terlihat aneh kalau jalan.
  // sudut langkah selalu 0 -> kaki menapak diam.
  const stepA = 0;
  const stepB = 0;

  // tangan lambaian: pivot siku pose wave (koordinat asli)
  const waveRot = Math.sin(phase * 2) * 14 * waveAmp;
  const elbowWave = { x: 631.5, y: 455.8 };

  // kepala: pivot leher bawah head_skin per pose
  const headTilt = Math.sin(phase) * 1.2 + nod; // idle halus + anggukan (tanpa jalan)
  const neckP: Record<PoseName, { x: number; y: number }> = {
    hold: { x: 209.4, y: 346.1 },
    wave: { x: 555, y: 344.6 },
    step: { x: 917.2, y: 347.6 },
  };
  const bob = -Math.abs(Math.sin(phase)) * 2; // napas idle kecil, kaki tetap diam

  // ekspresi: fitur contoh diterjemahkan (tanpa skala) menyelaraskan pusat alis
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

  // wajah native pose dipakai saat ekspresi sudah sama dengan bawaan pose itu
  const nativeExpr: Record<PoseName, ExprName> = { hold: "smile", wave: "laugh", step: "neutral" };
  const useNative = expression === nativeExpr[pose];

  return (
    <svg
      viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
      width="100%"
      height="100%"
      style={{ display: "block", overflow: "visible" }}
    >
      {/* kaki belakang */}
      <g transform={rot(hip.b.x, hip.b.y, stepB)}>
        <RigGroup node={g("leg_back")} />
      </g>
      {/* ransel */}
      <g transform={`translate(0 ${bob})`}>
        <RigGroup node={g("backpack")} />
      </g>
      {/* kaki depan */}
      <g transform={rot(hip.f.x, hip.f.y, stepA)}>
        <RigGroup node={g("leg_front")} />
      </g>
      {/* badan + tangan pemegang buku */}
      <g transform={`translate(0 ${bob})`}>
        <DrawPaths paths={g("neck").paths} />
        <DrawPaths paths={g("torso").paths} />
        <RigGroup node={g("torso").groups?.["shoulder_straps"] ?? { paths: [] }} />
        {/* lengan lambaian: lengan ATAS tetap di bahu, hanya FOREARM yang
            digoyang di siku (pivot dari bbox elbow_left pose wave) */}
        {pose === "wave" ? (
          <>
            <DrawPaths paths={g("arm_back_upper").paths} />
            <g transform={rot(elbowWave.x, elbowWave.y, waveRot)}>
              <RigGroup node={g("arm_back_upper").groups?.["arm_back_forearm"] ?? { paths: [] }} />
            </g>
          </>
        ) : (
          <RigGroup node={g("arm_back_upper")} />
        )}
        <DrawPaths paths={g("books").groups?.["book_gold"]?.paths} />
        <DrawPaths paths={g("books").groups?.["book_red"]?.paths} />
        <RigGroup node={g("arm_front_upper")} />
        {/* kepala + wajah */}
        <g transform={rot(neckP[pose].x, neckP[pose].y, headTilt)}>
          <DrawPaths paths={g("head").groups?.["head_skin"]?.paths} />
          <DrawPaths paths={g("head").groups?.["hair"]?.paths} />
          {useNative ? (
            <DrawPaths paths={POSE_FACES[pose]} />
          ) : (
            <g transform={exprTransform}>
              <DrawPaths paths={EXPRESSIONS[expression]} />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
};

/** Karakter kecil penggembira (kode murni, sama seperti FlatDemo). */
const MiniStudent: React.FC<{ shirt: string; pants: string; skin: string; hair: string; hijab?: boolean }> = ({
  shirt,
  pants,
  skin,
  hair,
  hijab,
}) => (
  <svg viewBox="0 0 200 340" width="100%" height="100%" style={{ display: "block", overflow: "visible" }}>
    <rect x={76} y={278} width={18} height={44} rx={8} fill={pants} />
    <rect x={108} y={278} width={18} height={44} rx={8} fill={pants} />
    <ellipse cx={82} cy={328} rx={20} ry={9} fill="#12324F" />
    <ellipse cx={120} cy={328} rx={20} ry={9} fill="#12324F" />
    <rect x={58} y={128} width={84} height={156} rx={26} fill={shirt} />
    <rect x={40} y={140} width={24} height={104} rx={12} fill={shirt} transform="rotate(10 52 142)" />
    <rect x={136} y={140} width={24} height={104} rx={12} fill={shirt} transform="rotate(-10 148 142)" />
    <circle cx={46} cy={248} r={12} fill={skin} />
    <circle cx={154} cy={248} r={12} fill={skin} />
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
        <circle cx={28} cy={66} r={24} fill={tone} opacity={0.85} />
        <circle cx={63} cy={66} r={24} fill={tone} opacity={0.85} />
      </svg>
    </div>
  );
};

const Cloud: React.FC<{ x: number; y: number; s: number; drift: number }> = ({ x, y, s, drift }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 170 * s, height: 56 * s, translate: `${drift}px 0px` }}>
    <svg viewBox="0 0 170 56" width="100%" height="100%" style={{ display: "block" }}>
      <ellipse cx={45} cy={38} rx={38} ry={18} fill="#fff" opacity={0.95} />
      <ellipse cx={85} cy={26} rx={34} ry={22} fill="#fff" />
      <ellipse cx={125} cy={38} rx={38} ry={18} fill="#fff" opacity={0.95} />
    </svg>
  </div>
);

const Building: React.FC<{ x: number; y: number; w: number; h: number; tone: string; delay: number }> = ({ x, y, w, h, tone, delay }) => {
  const pop = usePop(delay);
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
        scale: `${Math.max(0.001, pop)}`,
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

const Chip: React.FC<{ label: string; at: number; tone: string }> = ({ label, at, tone }) => {
  const pop = usePop(at);
  return (
    <div
      style={{
        backgroundColor: tone,
        color: "#fff",
        fontSize: 26,
        fontWeight: 800,
        padding: "14px 30px",
        borderRadius: 999,
        boxShadow: "0 10px 22px rgba(18,50,79,0.25)",
        scale: `${Math.max(0.001, pop)}`,
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </div>
  );
};

// ------------------------------------------------------------------ scene

const NewFlatCampusScene: React.FC<NewFlatCampusProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // kamera: pan pelan ke kanan lalu berhenti
  const camX = interpolate(frame, [0.5 * fps, 7 * fps], [0, -70], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const camFar = camX * 0.35;

  const titleIn = seg(frame, 0.5 * fps, 1.2 * fps);
  const subIn = seg(frame, 1.5 * fps, 2.1 * fps);
  const ctaIn = seg(frame, 7.6 * fps, 8.3 * fps);
  const ctaPulse = 1 + 0.03 * Math.sin(t * Math.PI * 2 * 0.9) * seg(frame, 8.3 * fps, 9 * fps, false);

  // ---- koreografi karakter kit ----
  // Karakter pose depan tidak didesain untuk jalan (kaki terlihat aneh kalau diayun),
  // jadi dari awal DIAM di posisi final. Yang dimainkan hanya badan ATAS:
  // lambaian tangan (4.2s-7.4s), anggukan kepala, ganti ekspresi, blink sesekali.
  const pose: PoseName = frame < 4.2 * fps ? "hold" : "wave";
  // (pose "step" tetap tersedia di kit, tapi tidak dipakai: kaki pose depan aneh kalau jalan)
  const blinkOn = (t % 2.7) > 2.55 && t > 1.2;
  const expression: ExprName = blinkOn ? "blink" : frame < 5.2 * fps ? "smile" : "laugh";
  const waveAmp = seg(frame, 4.2 * fps, 4.8 * fps) * (1 - seg(frame, 6.8 * fps, 7.4 * fps));
  const nod = seg(frame, 5.4 * fps, 6.0 * fps) * (1 - seg(frame, 6.4 * fps, 7.0 * fps)) * 5;
  // fase idle pelan untuk kepala/miring halus (bukan langkah)
  const phase = t * Math.PI * 2 * 0.35;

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
      <Cloud x={120} y={150} s={1} drift={Math.sin(t * 0.6) * 12} />
      <Cloud x={640} y={240} s={0.65} drift={Math.sin(t * 0.45 + 2) * 10} />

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

      {/* pohon-pohon */}
      <Tree x={70} y={880} s={1.15} tone="#3E9B4F" delay={1.1 * fps} />
      <Tree x={330} y={920} s={0.85} tone="#55B96A" delay={1.5 * fps} />
      <Tree x={820} y={890} s={1.05} tone="#3E9B4F" delay={1.9 * fps} />
      <Tree x={1000} y={950} s={0.8} tone="#55B96A" delay={2.3 * fps} />

      {/* karakter utama: SVG kit user (Rig mahasiswa elevateCAMPUS)
          viewBox semua pose 929x619 (1.5:1) -> box 1350x900 di tengah layar,
          skala sama untuk semua pose. Karakter ada di tengah viewBox,
          jadi box ditaruh tepat di tengah (left = (1080-1350)/2). */}
      <div
        style={{
          position: "absolute",
          left: -135,
          bottom: 142,
          width: 1350,
          height: 900,
          scale: `${0.94 + 0.06 * seg(frame, 0.8 * fps, 1.6 * fps)}`,
          transformOrigin: "50% 100%",
        }}
      >
        {/* bayangan tanah */}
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
        <CampusStudent
          pose={pose}
          expression={expression}
          waveAmp={waveAmp}
          nod={nod}
          phase={phase}
        />
      </div>

      {/* dua karakter penggembira (pop-in) */}
      <div style={{ position: "absolute", left: 36, bottom: 160, width: 190, height: 324, scale: `${Math.max(0.001, usePop(2.6 * fps))}`, transformOrigin: "50% 100%" }}>
        <MiniStudent shirt="#4EA8DE" pants="#2E4A67" skin="#F5C99B" hair="#2B211C" />
      </div>
      <div style={{ position: "absolute", right: 40, bottom: 160, width: 190, height: 324, scale: `${Math.max(0.001, usePop(3.0 * fps))}`, transformOrigin: "50% 100%" }}>
        <MiniStudent shirt="#FFD93D" pants="#8A5A33" skin="#C68642" hair="#21150F" hijab />
      </div>

      {/* chip melayang — di atas kepala karakter (rambut mulai ~y1010) */}
      <div style={{ position: "absolute", left: 150, top: 905, display: "flex", gap: 16 }}>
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

      {/* CTA — di bawah subtitle, di atas kepala karakter supaya tidak menutupi wajah */}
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
          {props.cta}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const NewFlatCampusComposition = () => (
  <Composition
    id="NewFlatCampus"
    component={NewFlatCampusScene}
    durationInFrames={300}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{
      titleTop: "Belajar jadi",
      titleAccent: "lebih seru",
      subtitle: "Karakter flat dari SVG kit — berdiri diam, badan atas saja yang dimainkan: lambaian, anggukan, ekspresi.",
      cta: "Coba bikin punyamu →",
    } satisfies NewFlatCampusProps}
  />
);
