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
 * DEMO SVG RIG — karakter dari SVG user (sample.svg) yang dipecah jadi layer.
 *
 * SVG aslinya flat path list (51 path, tanpa id/layer). Path-nya saya
 * kelompokkan manual per bagian tubuh berdasarkan posisi + warna:
 *   legBack / legFront  -> kaki + sepatu (pivot pinggul)
 *   backpack / torso    -> ransel & badan (ikut bob badan)
 *   headBase+hair+face  -> kepala (pivot leher, bisa nod/tilt)
 *   bookBack/bookFront + handFront/handBack -> buku + tangan (pivot bahu)
 *
 * Bandingkan dengan flat-demo.tsx: di sana karakter digambar dari nol
 * pakai rect/circle. Di sini bentuknya persis SVG user, tapi tetap bisa
 * dianimasikan per bagian karena path-nya sudah dipisah.
 *
 * 10 detik @30fps = 300 frame, 1080x1920 (Reels). Standalone:
 * tidak memakai template/token/font elevateCAMPUS.
 */

export type SvgRigDemoProps = {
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

const FONT_STACK =
  '"Inter","DM Sans","Segoe UI",system-ui,-apple-system,Roboto,"Helvetica Neue",Arial,sans-serif';

const INK = "#12324F";
const MUTED = "#5B7A94";

// ------------------------------------------------------------ SVG paths
// Hasil pengelompokan manual dari sample.svg user (viewBox 720x720).

type SvgPath = {
  d: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  strokeLinecap?: "round" | "square" | "butt" | "inherit";
  strokeLinejoin?: "round" | "bevel" | "miter" | "inherit";
  opacity?: number;
};

const P: Record<string, SvgPath[]> = {
  arch: [{ d: "M123 529V306C123 194 205 116 306 116C407 116 489 194 489 306V529H423V307C423 233 372 181 306 181C240 181 189 233 189 307V529H123Z", fill: "#F4E7D5" }, { d: "M306 181C240 181 189 233 189 307V529H174V308C174 228 229 169 300 169C344 169 381 191 404 227C381 198 347 181 306 181Z", fill: "#E8D5BC" }, { d: "M114 528H198V538H114V528ZM415 528H498V538H415V528Z", fill: "#F4E7D5" }],
  sun: [{ d: "M537 175C554.121 175 568 161.121 568 144C568 126.879 554.121 113 537 113C519.879 113 506 126.879 506 144C506 161.121 519.879 175 537 175Z", fill: "#FFB800" }],
  plantR: [{ d: "M552 537C533 529 519 507 519 488C542 494 555 514 552 537Z", fill: "#BF8A00" }, { d: "M552.999 537C539.999 511 542.999 478 558.999 458C568.999 482 566.999 511 552.999 537Z", fill: "#FFDC80" }, { d: "M554 537C555 514 569 496 591 488C588 511 575 529 554 537Z", fill: "#996E00" }],
  plantL: [{ d: "M150 554C134 551 120 539 116 523C133 525 147 534 150 554Z", fill: "#FFDC80" }, { d: "M149.999 554C147.999 537 155.999 520 169.999 509C173.999 528 165.999 544 149.999 554Z", fill: "#BF8A00" }],
  shadow: [{ d: "M365 626C450.052 626 519 621.971 519 617C519 612.029 450.052 608 365 608C279.948 608 211 612.029 211 617C211 621.971 279.948 626 365 626Z", fill: "#E8E3E1" }],
  backpack: [{ d: "M270.001 284C268.001 261 279.001 243 293.001 243C304.001 243 310.001 253 309.001 263", stroke: "#721717", strokeWidth: 9 }, { d: "M289.999 251C267.999 249 250.999 261 243.999 283C235.999 310 227.999 353 226.999 382C225.999 403 237.999 415 257.999 418L300.999 423L324.999 268L289.999 251Z", fill: "#C62828" }, { d: "M274 263C263 268 254 278 251 295L239 365L263 369L280 283C282 270 286 263 293 257L274 263Z", fill: "#D95F5F" }, { d: "M233.001 342C242.001 338 256.001 340 266.001 345L257.001 410L246.001 409C230.001 407 223.001 399 225.001 383L229.001 352C230.001 347 231.001 344 233.001 342Z", fill: "#961E1E" }, { d: "M233 355L257 359", stroke: "#E89B9B", strokeWidth: 3, strokeLinecap: "round" }],
  legBack: [{ d: "M307 386L376 400L340 493C336 504 332 511 323 520L257 590L225 565L288 483L307 386Z", fill: "#5C4037" }, { d: "M230 557L259 582L248 595L217 572L230 557Z", fill: "#E8D5BC" }, { d: "M223 558C229 565 237 573 245 576L256 578C259 584 255 593 256 599C257 604 268 611 266 617C265 621 258 624 251 622C233 615 217 599 200 583C197 580 197 577 200 573L214 557C217 554 220 554 223 558Z", fill: "#FFFBF2", stroke: "#21130F", strokeWidth: 2.5, strokeLinejoin: "round" }, { d: "M201 578C222 599 246 621 263 618M237 587L249 583M242 594L252 590", stroke: "#CDB89D", strokeWidth: 3, strokeLinecap: "round" }],
  legFront: [{ d: "M322 383C346 375 375 375 401 384L415 466C417 479 422 488 428 500L475 585L438 601C417 568 392 537 374 502C369 493 364 488 358 481L313 425L322 383Z", fill: "#21130F" }, { d: "M435 586L470 569L478 585L441 602L435 586Z", fill: "#5C4037" }, { d: "M445 599L474 586L481 598L447 607L445 599Z", fill: "#E8D5BC" }, { d: "M441 599C446 596 451 599 457 597C463 595 469 589 471 584C472 581 475 581 478 583L492 593C497 596 506 597 514 598C522 599 527 605 526 611C525 615 520 617 514 617H445C440 617 438 614 438 610L441 599Z", fill: "#FFFBF2", stroke: "#21130F", strokeWidth: 2.5, strokeLinejoin: "round" }, { d: "M441 610C463 612 495 612 523 609M471 596L478 590M479 600L486 594", stroke: "#CDB89D", strokeWidth: 3, strokeLinecap: "round" }],
  torso: [{ d: "M339 208C325 212 302 216 290 227C281 236 277 255 278 278L283 343L277 399C307 411 362 412 405 398L400 328L415 297C412 263 399 233 377 216L365 209L339 208Z", fill: "#FFEDBF" }, { d: "M285 295C292 309 300 323 314 332L360 328L354 351C332 359 305 363 286 349L280 391L283 343L285 295Z", fill: "#FFDC80" }, { d: "M332 214L372 213L382 256L370 258L332 214Z", fill: "#FFFBF2" }, { d: "M331 208L360 235L351 252L322 219L331 208ZM367 208L379 217L387 246L370 233L367 208Z", fill: "#FFCA40" }, { d: "M365 245L383 401", stroke: "#BF8A00", strokeWidth: 3 }, { d: "M381.001 386.7C382.492 386.7 383.701 385.491 383.701 384C383.701 382.509 382.492 381.3 381.001 381.3C379.51 381.3 378.301 382.509 378.301 384C378.301 385.491 379.51 386.7 381.001 386.7Z", fill: "#FFFBF2" }, { d: "M292 226C298 220 306 216 314 214C328 242 328 283 320 321L305 326C315 283 313 250 292 226Z", fill: "#B12323" }],
  neck: [{ d: "M331 178L365 182L366 206L374 216C373 226 365 230 358 232L331 209C336 203 337 191 331 178Z", fill: "#B87550" }],
  headBase: [{ d: "M337 184H364L366 204C356 205 345 200 337 189V184Z", fill: "#995C43" }, { d: "M325.002 128C330.002 108 352.002 99 371.002 106C393.002 114 396.002 130 395.002 151L401.002 166C402.002 170 398.002 172 393.002 172C392.002 187 384.002 199 370.002 200C355.002 201 339.002 190 332.002 176C325.002 178 317.002 172 315.002 163C314.002 156 317.002 151 323.002 150L325.002 128Z", fill: "#C88A61" }],
  hair: [{ d: "M322.002 155C312.002 147 307.002 136 310.002 126C302.002 115 306.002 103 316.002 97C317.002 85 328.002 78 340.002 81C348.002 70 364.002 69 373.002 78C386.002 74 398.002 81 400.002 92C410.002 97 412.002 109 405.002 117C402.002 125 392.002 130 382.002 128C373.002 135 361.002 135 352.002 131C351.002 141 344.002 146 338.002 148L337.002 161L331.002 162C331.002 155 327.002 150 322.002 155Z", fill: "#21130F" }],
  earDetail: [{ d: "M321 159C325 157 329 161 329 165", stroke: "#9B6047", strokeWidth: 2.5, strokeLinecap: "round" }],
  face: [{ d: "M373 143C377.667 140.333 382 140 386 142", stroke: "#5C4037", strokeWidth: 3.5, strokeLinecap: "round" }, { d: "M382.002 154.3C383.438 154.3 384.602 152.823 384.602 151C384.602 149.177 383.438 147.7 382.002 147.7C380.566 147.7 379.402 149.177 379.402 151C379.402 152.823 380.566 154.3 382.002 154.3Z", fill: "#21130F" }, { d: "M373 178C378.333 182 383.667 181.667 389 177", stroke: "#784631", strokeWidth: 2.7, strokeLinecap: "round" }],
  bookBack: [{ d: "M389 233C404 244 413 263 418 285L429 332C431 343 426 352 415 355L391 348L381 284L389 233Z", fill: "#FFDC80" }, { d: "M410.187 234.859L345.189 246.32C343.014 246.704 341.561 248.778 341.945 250.954L359.657 351.404C360.04 353.58 362.115 355.032 364.291 354.649L429.288 343.188C431.463 342.804 432.916 340.73 432.532 338.554L414.82 238.104C414.437 235.928 412.362 234.476 410.187 234.859Z", fill: "#E0A200" }, { d: "M347.855 249.912L410.883 238.798L411.578 242.738L348.55 253.851L347.855 249.912Z", fill: "#FFEDBF" }],
  bookFront: [{ d: "M402.715 244.301L335.748 256.109C333.572 256.492 332.12 258.567 332.503 260.742L350.215 361.193C350.599 363.368 352.674 364.821 354.849 364.437L421.816 352.629C423.992 352.246 425.444 350.171 425.061 347.996L407.349 247.545C406.965 245.37 404.89 243.917 402.715 244.301Z", fill: "#C62828" }, { d: "M336.73 255.935L341.655 255.067L360.756 363.396L355.832 364.264L336.73 255.935Z", fill: "#961E1E" }, { d: "M355.603 357.197L422.569 345.388L423.264 349.328L356.297 361.136C353.343 361.657 352.648 357.717 355.603 357.197Z", fill: "#FEFAF3" }],
  handBack: [{ d: "M417 325C421 322 422 318 422 314L421 303C421 299 426 298 428 303L432 316C434 324 433 333 428 339L421 346L417 325Z", fill: "#BB7852" }],
  handFront: [{ d: "M348 301L372 296C378 293 381 285 386 280C390 276 394 279 392 283L388 291L406 284C411 282 413 287 409 290L397 296L410 292C414 291 416 295 412 298L399 304L410 301C414 300 415 304 411 307L399 313C393 317 385 318 377 317L351 327L348 301Z", fill: "#C88A61" }, { d: "M296 234C281 238 274 253 275 271L278 320C279 338 289 347 306 344L357 332L350 298L308 305L306 264L296 234Z", fill: "#FFEDBF" }, { d: "M306 268L308 305L297 309", stroke: "#E0A200", strokeWidth: 3, strokeLinecap: "round" }, { d: "M338 299L353 295L362 331L346 335L338 299Z", fill: "#FFF8E6" }, { d: "M353.998 326.6C355.434 326.6 356.598 325.436 356.598 324C356.598 322.564 355.434 321.4 353.998 321.4C352.563 321.4 351.398 322.564 351.398 324C351.398 325.436 352.563 326.6 353.998 326.6Z", fill: "#FFFBF2" }],
};

const Paths: React.FC<{ group: string }> = ({ group }) => (
  <>
    {P[group].map((p, i) => (
      <path key={i} {...p} />
    ))}
  </>
);

// ------------------------------------------------------------ character

/**
 * Karakter hasil rig. Pose dihitung dari fase langkah (phase 0..1).
 * - Kaki berayun dari pinggul (270,400) & (400,400), berlawanan fase.
 * - Badan bob mengikuti langkah.
 * - Kepala nod kecil dari leher (350,210) + tilt halus.
 * - Lengan+buku berayun lembut dari bahu (360,260).
 */
const RigStudent: React.FC<{ phase: number; walkAmp: number; nod: number }> = ({
  phase,
  walkAmp,
  nod,
}) => {
  const step = Math.sin(phase * Math.PI * 2);
  const step2 = Math.sin(phase * Math.PI * 2 + Math.PI);
  const bodyBob = -Math.abs(Math.sin(phase * Math.PI * 2)) * 7 * walkAmp;
  const armSwing = step * 7 * walkAmp;
  const headTilt = step * 1.5 * walkAmp + Math.sin(phase * Math.PI * 4) * 0.8 * walkAmp;

  return (
    <svg viewBox="0 0 720 720" width="100%" height="100%" style={{ display: "block", overflow: "visible" }}>
      {/* kaki belakang */}
      <g transform={`translate(270 400) rotate(${step2 * 20 * walkAmp}) translate(-270 -400)`}>
        <Paths group="legBack" />
      </g>
      {/* ransel */}
      <g transform={`translate(0 ${bodyBob})`}>
        <Paths group="backpack" />
      </g>
      {/* kaki depan */}
      <g transform={`translate(400 400) rotate(${step * 20 * walkAmp}) translate(-400 -400)`}>
        <Paths group="legFront" />
      </g>
      {/* badan */}
      <g transform={`translate(0 ${bodyBob})`}>
        <Paths group="torso" />
        {/* lengan + buku (pivot bahu) */}
        <g transform={`translate(360 260) rotate(${armSwing}) translate(-360 -260)`}>
          <Paths group="bookBack" />
          <Paths group="handBack" />
          <Paths group="bookFront" />
          <Paths group="handFront" />
        </g>
        {/* leher + kepala (pivot leher) */}
        <Paths group="neck" />
        <g transform={`translate(350 215) rotate(${headTilt + nod}) translate(-350 -215)`}>
          <Paths group="headBase" />
          <Paths group="hair" />
          <Paths group="earDetail" />
          <Paths group="face" />
        </g>
      </g>
    </svg>
  );
};

// ------------------------------------------------------------ scene

const SvgRigDemoScene: React.FC<SvgRigDemoProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleIn = seg(frame, 0.5 * fps, 1.2 * fps);
  const subIn = seg(frame, 1.5 * fps, 2.1 * fps);
  const ctaIn = seg(frame, 7.4 * fps, 8.1 * fps);
  const ctaPulse = 1 + 0.03 * Math.sin(frame / fps * Math.PI * 2 * 0.9) * seg(frame, 8.1 * fps, 8.8 * fps, false);

  // Karakter masuk jalan dari kiri (0.6s -> 4.2s), lalu berhenti & nod.
  const walkT = seg(frame, 0.6 * fps, 4.2 * fps);
  const charX = interpolate(walkT, [0, 1], [-560, 0]);
  const walking = frame > 0.6 * fps && frame < 4.2 * fps ? 1 : 0;
  const phase = (frame - 0.6 * fps) / fps / 0.55; // satu langkah penuh = 0.55s
  const nod = seg(frame, 4.6 * fps, 5.2 * fps) * (1 - seg(frame, 5.6 * fps, 6.2 * fps)) * 4
    + seg(frame, 6.0 * fps, 6.6 * fps) * (1 - seg(frame, 7.0 * fps, 7.6 * fps)) * 4;
  const camX = interpolate(frame, [0.6 * fps, 4.2 * fps], [0, -24], clamp);

  const charPop = seg(frame, 0.6 * fps, 1.3 * fps);
  const archScale = 0.96 + 0.04 * seg(frame, 0.4 * fps, 1.4 * fps);
  const shadowScale = (0.94 + 0.06 * charPop) * (walking ? 1 : 1.08);

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#BFDBFE", fontFamily: FONT_STACK }}>
      {/* langit */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg,#7FB2E0 0%,#A8D2F2 45%,#CFE6F8 75%,#E8F3FB 100%)",
          translate: `${camX * 0.35}px 0px`,
          width: "112%",
        }}
      />

      {/* lengkungan + matahari SVG asli user */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 590,
          width: 860,
          height: 860,
          translate: `calc(-50% + ${camX * 0.5}px) 0px`,
          scale: `${archScale}`,
          transformOrigin: "50% 82%",
        }}
      >
        <svg viewBox="0 0 720 720" width="100%" height="100%" style={{ display: "block", overflow: "visible" }}>
          <Paths group="arch" />
          <Paths group="sun" />
          <Paths group="plantL" />
          <Paths group="plantR" />
        </svg>
      </div>

      {/* tanah */}
      <div
        style={{
          position: "absolute",
          left: -60,
          right: -60,
          bottom: 0,
          height: 470,
          backgroundColor: "#7FC97F",
          translate: `${camX}px 0px`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -60,
          right: -60,
          bottom: 0,
          height: 200,
          backgroundColor: "#F2C894",
          borderTop: "6px solid rgba(150,105,60,0.35)",
          translate: `${camX}px 0px`,
        }}
      />

      {/* bayangan SVG asli — ditempatkan tepat di bawah sepatu */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: 512,
          width: 560,
          height: 560,
          translate: `calc(-50% + 8px + ${charX + camX}px) 0px`,
          scale: `${shadowScale}`,
          opacity: 0.55 * charPop,
          transformOrigin: "50% 86.5%",
        }}
      >
        <svg viewBox="0 0 720 720" width="100%" height="100%" style={{ display: "block", overflow: "visible" }}>
          <Paths group="shadow" />
        </svg>
      </div>

      {/* karakter SVG hasil rig — diperbesar dan diposisikan di lengkungan */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: 486,
          width: 920,
          height: 920,
          translate: `calc(-50% + ${charX + camX}px) 0px`,
          scale: `${0.94 + 0.06 * charPop}`,
          transformOrigin: "50% 87%",
        }}
      >
        <RigStudent phase={phase} walkAmp={walking} nod={nod} />
      </div>

      {/* teks utama */}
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

      {/* CTA */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 510,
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

export const SvgRigDemoComposition = () => (
  <Composition
    id="SvgRigDemo"
    component={SvgRigDemoScene}
    durationInFrames={300}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{
      titleTop: "Karakter SVG",
      titleAccent: "bisa di-rig",
      subtitle: "Bentuknya persis SVG kirimanmu — kaki, kepala, dan buku digerakkan terpisah.",
      cta: "Itulah bedanya dengan gambar PNG →",
    } satisfies SvgRigDemoProps}
  />
);

// spring dipakai untuk pop halus pada lengkungan bila perlu (diimpor agar lint bersih)
void spring;
