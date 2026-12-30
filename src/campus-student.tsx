/**
 * CampusStudent — karakter SVG kit "Rig mahasiswa · elevateCAMPUS".
 *
 * BEKU di tag freeze-campus-student-2026-12-31 (commit f3dba5b).
 * Jangan ubah nilai di bawah (viewBox per pose, pivot kaki/siku/leher,
 * pemetaan ekspresi) tanpa revisi eksplisit dari user.
 * Dipakai bersama oleh demo NewFlatCampus dan video GalauJurusan.
 */
import { POSES, POSE_FACES, EXPRESSIONS, type RigNode, type SvgPath } from "./rig-data";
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

export type PoseName = "hold" | "wave" | "step";
export type ExprName = keyof typeof EXPRESSIONS;

/**
 * Karakter SVG kit user, di-rig per grup asli.
 *
 * Koordinat SVG asli per pose (lihat rig-data: poseBbox). Pose hold jadi
 * referensi kanvas 720x720 (translate -164.4,-201.1 dari pose hold asli):
 *   - pivot lutut: front (212.4, 437.9), back (136.6, 437.9)  [local]
 *   - pivot siku lambaian (pose wave): (633.9, 235.1)n (295.5, 436)n
 *     di kanvas lokal wave -> dikonversi saat render wave.
 */
export const CampusStudent: React.FC<{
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

