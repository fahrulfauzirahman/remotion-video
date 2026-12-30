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
 * DEMO FLAT DESIGN — standalone, TANPA template/brand elevateCAMPUS.
 *
 * Sengaja dibuat seringan mungkin untuk dibuktikan lewat GitHub Actions:
 *   - tidak pakai sprite/VO/font brand, semua digambar SVG/CSS di file ini
 *   - 10 detik @30fps = 300 frame, 1080x1920 (Reels)
 *   - satu file, langsung bisa dihapus kalau cuma mau tes
 */

export type FlatDemoProps = {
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

/** Karakter mahasiswa flat (SVG murni) — kepala besar ala ilustrasi referensi. */
const Student: React.FC<{ shirt: string; pants: string; skin: string; hair: string; hijab?: boolean }> = ({
  shirt,
  pants,
  skin,
  hair,
  hijab,
}) => (
  <svg viewBox="0 0 200 340" width="100%" height="100%" style={{ display: "block", overflow: "visible" }}>
    {/* kaki */}
    <rect x={76} y={278} width={18} height={44} rx={8} fill={pants} />
    <rect x={108} y={278} width={18} height={44} rx={8} fill={pants} />
    <ellipse cx={82} cy={328} rx={20} ry={9} fill="#12324F" />
    <ellipse cx={120} cy={328} rx={20} ry={9} fill="#12324F" />
    {/* torso */}
    <rect x={58} y={128} width={84} height={156} rx={26} fill={shirt} />
    {/* lengan */}
    <rect x={40} y={140} width={24} height={104} rx={12} fill={shirt} transform="rotate(10 52 142)" />
    <rect x={136} y={140} width={24} height={104} rx={12} fill={shirt} transform="rotate(-10 148 142)" />
    <circle cx={46} cy={248} r={12} fill={skin} />
    <circle cx={154} cy={248} r={12} fill={skin} />
    {/* leher + kepala */}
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
    {/* wajah */}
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
        <circle cx={26} cy={72} r={24} fill={tone} opacity={0.85} />
        <circle cx={64} cy={72} r={24} fill={tone} opacity={0.85} />
      </svg>
    </div>
  );
};

const Cloud: React.FC<{ x: number; y: number; s: number; drift: number }> = ({ x, y, s, drift }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 190 * s, translate: `${drift}px 0px` }}>
    <svg viewBox="0 0 190 60" width="100%" style={{ display: "block" }}>
      <ellipse cx={48} cy={42} rx={42} ry={17} fill="#fff" />
      <ellipse cx={92} cy={30} rx={40} ry={24} fill="#fff" />
      <ellipse cx={132} cy={43} rx={38} ry={16} fill="#fff" />
    </svg>
  </div>
);

const Building: React.FC<{ x: number; y: number; w: number; h: number; tone: string; delay: number }> = ({
  x,
  y,
  w,
  h,
  tone,
  delay,
}) => {
  const pop = usePop(delay);
  const rows = Math.max(2, Math.floor(h / 46));
  const cols = Math.max(2, Math.floor(w / 42));
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        backgroundColor: tone,
        borderRadius: "10px 10px 0 0",
        scale: `${Math.max(0.001, pop)}`,
        transformOrigin: "50% 100%",
        padding: 16,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 12, height: "100%" }}>
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} style={{ display: "flex", gap: 12, flex: 1 }}>
            {Array.from({ length: cols }).map((_, c) => (
              <div
                key={c}
                style={{
                  flex: 1,
                  borderRadius: 5,
                  backgroundColor: (r + c) % 3 === 0 ? "#FFD93D" : "rgba(255,255,255,0.5)",
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

const Chip: React.FC<{ label: string; at: number; tone: string; fg?: string }> = ({
  label,
  at,
  tone,
  fg = "#fff",
}) => {
  const pop = usePop(at);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bob = Math.sin(((frame - at) / fps) * ((Math.PI * 2) / 2.4)) * 5 * seg(frame, at, at + 0.5 * fps, false);
  return (
    <div
      style={{
        backgroundColor: tone,
        color: fg,
        fontFamily: FONT_STACK,
        fontSize: 27,
        fontWeight: 800,
        borderRadius: 999,
        padding: "12px 26px",
        boxShadow: "0 10px 24px rgba(18,50,79,0.22)",
        scale: `${Math.max(0.001, pop)}`,
        translate: `0px ${bob}px`,
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </div>
  );
};

type SvgPath = {
  d: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  strokeLinecap?: "round" | "square" | "butt" | "inherit";
  strokeLinejoin?: "round" | "bevel" | "miter" | "inherit";
  opacity?: number;
};

const SVG_P: Record<string, SvgPath[]> = {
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

const SvgPaths: React.FC<{ group: string }> = ({ group }) => (
  <>
    {SVG_P[group].map((p, i) => (
      <path key={i} {...p} />
    ))}
  </>
);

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
        <SvgPaths group="legBack" />
      </g>
      {/* ransel */}
      <g transform={`translate(0 ${bodyBob})`}>
        <SvgPaths group="backpack" />
      </g>
      {/* kaki depan */}
      <g transform={`translate(400 400) rotate(${step * 20 * walkAmp}) translate(-400 -400)`}>
        <SvgPaths group="legFront" />
      </g>
      {/* badan */}
      <g transform={`translate(0 ${bodyBob})`}>
        <SvgPaths group="torso" />
        {/* lengan + buku (pivot bahu) */}
        <g transform={`translate(360 260) rotate(${armSwing}) translate(-360 -260)`}>
          <SvgPaths group="bookBack" />
          <SvgPaths group="handBack" />
          <SvgPaths group="bookFront" />
          <SvgPaths group="handFront" />
        </g>
        {/* leher + kepala (pivot leher) */}
        <SvgPaths group="neck" />
        <g transform={`translate(350 215) rotate(${headTilt + nod}) translate(-350 -215)`}>
          <SvgPaths group="headBase" />
          <SvgPaths group="hair" />
          <SvgPaths group="earDetail" />
          <SvgPaths group="face" />
        </g>
      </g>
    </svg>
  );
};

// ------------------------------------------------------------------ scene

const FlatDemoScene: React.FC<FlatDemoProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // kamera: pan pelan ke kanan lalu berhenti (13.5s-nya scene 10s: pan 0.5s->7s)
  const camX = interpolate(frame, [0.5 * fps, 7 * fps], [0, -70], { ...clamp, easing: Easing.inOut(Easing.quad) });
  // parallax: latar jauh bergerak lebih lambat
  const camFar = camX * 0.35;

  const titleIn = seg(frame, 0.5 * fps, 1.2 * fps);
  const subIn = seg(frame, 1.5 * fps, 2.1 * fps);
  const ctaIn = seg(frame, 7.6 * fps, 8.3 * fps);
  const ctaPulse = 1 + 0.03 * Math.sin(frame / fps * Math.PI * 2 * 0.9) * seg(frame, 8.3 * fps, 9 * fps, false);

  // karakter jalan: dari kiri ke tengah (0.8s -> 3.6s), lalu diam + bob kecil
  const walkT = seg(frame, 0.8 * fps, 3.6 * fps);
  const charX = interpolate(walkT, [0, 1], [-640, 0]);
  const stride = Math.sin(((frame - 0.8 * fps) / fps) * Math.PI * 2 * 1.15);
  const walking = frame > 0.8 * fps && frame < 3.6 * fps ? 1 : 0;
  void stride;
  const charBob = Math.abs(Math.sin(((frame - 0.8 * fps) / fps) * Math.PI * 2 * 1.15)) * 5 * walking
    + Math.sin(frame / fps * (Math.PI * 2 / 2.2)) * 3 * (1 - walking) * seg(frame, 3.6 * fps, 4.2 * fps, false);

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
      <Cloud x={120} y={150} s={1} drift={Math.sin(frame / fps * 0.6) * 12} />
      <Cloud x={640} y={240} s={0.65} drift={Math.sin(frame / fps * 0.45 + 2) * 10} />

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

      {/* pohon-pohon (pop-in berurutan) */}
      <Tree x={70} y={880} s={1.15} tone="#3E9B4F" delay={1.1 * fps} />
      <Tree x={330} y={920} s={0.85} tone="#55B96A" delay={1.5 * fps} />
      <Tree x={820} y={890} s={1.05} tone="#3E9B4F" delay={1.9 * fps} />
      <Tree x={1000} y={950} s={0.8} tone="#55B96A" delay={2.3 * fps} />

      {/* karakter utama: SVG user (mahasiswa ransel + buku), di-rig per bagian */}
      <div
        style={{
          position: "absolute",
          left: 170,
          bottom: 160,
          width: 720,
          height: 720,
          translate: `${charX}px ${-charBob * 0.6}px`,
          scale: `${0.7 + 0.3 * seg(frame, 0.8 * fps, 1.6 * fps)}`,
          transformOrigin: "55% 86%",
        }}
      >
        <RigStudent
          phase={(frame - 0.8 * fps) / fps / 0.55}
          walkAmp={walking}
          nod={seg(frame, 4.6 * fps, 5.2 * fps) * (1 - seg(frame, 5.6 * fps, 6.2 * fps)) * 4}
        />
      </div>

      {/* dua karakter penggembira (pop-in) */}
      <div style={{ position: "absolute", left: 36, bottom: 160, width: 190, height: 324, scale: `${Math.max(0.001, usePop(2.6 * fps))}`, transformOrigin: "50% 100%" }}>
        <Student shirt="#4EA8DE" pants="#2E4A67" skin="#F5C99B" hair="#2B211C" />
      </div>
      <div style={{ position: "absolute", right: 40, bottom: 160, width: 190, height: 324, scale: `${Math.max(0.001, usePop(3.0 * fps))}`, transformOrigin: "50% 100%" }}>
        <Student shirt="#FFD93D" pants="#8A5A33" skin="#C68642" hair="#21150F" hijab />
      </div>

      {/* chip melayang — digeser turun + ke kiri supaya tidak bertabrakan dengan kepala karakter */}
      <div style={{ position: "absolute", left: 60, top: 1140, display: "flex", gap: 16 }}>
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

export const FlatDemoComposition = () => (
  <Composition
    id="FlatDemo"
    component={FlatDemoScene}
    durationInFrames={300}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{
      titleTop: "Belajar jadi",
      titleAccent: "lebih seru",
      subtitle: "Flat design digambar pakai kode, dianimasikan per frame — cepat dirender, gampang direvisi.",
      cta: "Coba bikin punyamu →",
    } satisfies FlatDemoProps}
  />
);
