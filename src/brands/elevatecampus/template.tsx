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
import { Character, CharacterDefs, type Pose, type SkinTone } from "./characters";
import { Icon, type IconKey } from "./icons";
import {
  BookshelfBackdrop,
  CampusBuilding,
  CaptionBar,
  CharacterLabel,
  EyebrowPill,
  InfoCard,
  SAFE,
  SAFE_BOTTOM_Y,
  SceneBackground,
} from "./layout";
import { FONT } from "./font";
import { C } from "./theme";

/**
 * TEMPLATE elevateCAMPUS — "Perbandingan 3 Jalur" (baseline dari referensi S1/S2/S3).
 *
 * Storytelling (persis pola referensi, versi clean tanpa logo):
 *   1. HOOK      — pertanyaan besar, 3 karakter muncul berurutan di podium
 *   2. ASPEK xN  — tiap aspek: kartu + ikon pop-in SATU-SATU (S1→S2→S3),
 *                  yang belum tampil jadi kartu dashed "S2/S3" (sengaja),
 *                  caption bawah berganti tiap reveal, kata kunci di-highlight.
 *   3. CATATAN   — scene opsional: 1 karakter + kartu-kartu penjelas.
 *   4. PENUTUP   — ringkasan 3 kata kunci (chip berurutan) + CTA edit-sendiri.
 *
 * Semua teks bisa diganti lewat props. Durasi dihitung otomatis dari
 * numberOfAspects (lihat calculateMetadata) — jadi tinggal isi kontennya.
 *
 * Timing default @30fps (TOTAL 87 DETIK — di bawah batas 89s):
 * hook 8s, tiap aspek 19s (3 reveal @ 1.2/7.2/13.2s — lihat
 * REVEAL_AT_S), catatan 11s, penutup 11s. VO santai ala cerita
 * ke teman (script:
 * scripts/generate-vo.py) mulai di tiap caption muncul. Scene contoh "S1/S2/S3" memakai judul asli
 * referensi sebagai placeholder konten — ganti lewat props!
 */

// ---------------------------------------------------------------- types

export type Slot = {
  /** "S1" | "S2" | "S3" — label di podium & kartu dashed */
  label: string;
  /** "Sarjana" | "Magister" | "Doktor" */
  name: string;
  skin: SkinTone;
  hair?: string;
  shirt: string;
  accent: string;
};

export type Aspect = {
  title: string;
  /** index kata yang di-highlight di judul, contoh "riset" */
  highlight?: string;
  source?: string;
  slots: Array<{
    cardTitle: string;
    icon?: IconKey;
    caption: Array<{ text: string; highlight?: boolean }>;
    pose?: Pose;
  }>;
};

export type NoteCard = { title: string; icon?: IconKey; accent?: string };

export type TemplateProps = {
  hookEyebrow: string;
  hookTitle: Array<{ text: string; highlight?: boolean }>;
  hookCaption: Array<{ text: string; highlight?: boolean }>;
  slots: [Slot, Slot, Slot];
  aspects: Aspect[];
  noteEyebrow: string;
  noteTitle: Array<{ text: string; highlight?: boolean }>;
  noteCaption: Array<{ text: string; highlight?: boolean }>;
  noteCards: NoteCard[];
  /** teks chip kecil di penutup, contoh "Kurikulum berbasis proyek" */
  noteChip: string;
  summaryEyebrow: string;
  summaryTitle: Array<{ text: string; highlight?: boolean }>;
  summaryItems: string[]; // 3 kata: ["Kuasai", "Kembangkan", "Perbarui"]
  summaryCaption: Array<{ text: string; highlight?: boolean }>;
  /** KOSONG = clean. Isi sendiri nanti, contoh: "Follow @elevatecampus.id" */
  ctaText: string;
  /** KOSONG = clean. Isi sendiri nanti, contoh: 'Komen "guide campus"' */
  ctaSubText: string;
  showNote: boolean;
  /** Path audio VO di public/ (mis. "vo/vo-full.mp3"). Kosong = tanpa VO. */
  voSrc: string;
};

// ---------------------------------------------------------------- timing

const FPS_FALLBACK = 30;
export const TIMING = {
  hook: 8 * FPS_FALLBACK,
  aspect: 19 * FPS_FALLBACK,
} as const;

export const HOOK_FRAMES = 8 * FPS_FALLBACK;
export const ASPECT_FRAMES = 19 * FPS_FALLBACK;
export const NOTE_FRAMES = 11 * FPS_FALLBACK;
export const OUTRO_FRAMES = 11 * FPS_FALLBACK;

/**
 * Reveal per aspek (dalam frame lokal scene, @fps): karakter tampil
 * berurutan di 1.2s / 7.2s / 13.2s, caption menyusul 0.2s kemudian.
 * Ini sumber kebenaran timing — scripts/generate-vo.py mengikutinya.
 */
export const REVEAL_AT_S = [1.2, 7.2, 13.2] as const;

export const durationFor = (p: TemplateProps) =>
  HOOK_FRAMES +
  p.aspects.length * ASPECT_FRAMES +
  (p.showNote ? NOTE_FRAMES : 0) +
  OUTRO_FRAMES;

// ---------------------------------------------------------------- helpers

const clamp01 = (v: number) => interpolate(v, [0, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const PopIn: React.FC<{
  fromFrame: number;
  delay?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ fromFrame, delay = 0, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = spring({
    frame: frame - fromFrame - delay,
    fps,
    config: { damping: 12, stiffness: 190, mass: 0.9 },
  });
  const opacity = clamp01(interpolate(frame, [fromFrame + delay, fromFrame + delay + 0.25 * fps], [0, 1]));
  return (
    <div style={{ opacity, scale: `${Math.max(0, scale)}`, ...style }}>{children}</div>
  );
};

const FadeSlide: React.FC<{
  fromFrame: number;
  delay?: number;
  distance?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ fromFrame, delay = 0, distance = 34, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = interpolate(frame, [fromFrame + delay, fromFrame + delay + 0.45 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <div style={{ opacity: t, translate: `0px ${(1 - t) * distance}px`, ...style }}>
      {children}
    </div>
  );
};

/** Judul dengan highlight marker yang "tergambar" (scaleX) setelah scene masuk. */
const AnimatedTitle: React.FC<{
  segments: Array<{ text: string; highlight?: boolean }>;
  fromFrame: number;
  dark?: boolean;
}> = ({ segments, fromFrame, dark }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const grow = interpolate(frame, [fromFrame + 0.35 * fps, fromFrame + 0.75 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <FadeSlide fromFrame={fromFrame} distance={22}>
      <div
        style={{
          fontFamily: FONT,
          fontSize: 56,
          fontWeight: 900,
          lineHeight: 1.12,
          color: dark ? C.cream100 : C.dark500,
          textAlign: "center",
          maxWidth: 860,
        }}
      >
        {segments.map((s, i) =>
          s.highlight && dark ? (
            <span key={i} style={{ color: C.gold400 }}>{s.text}</span>
          ) : s.highlight ? (
            <span key={i} style={{ position: "relative", padding: "0 4px" }}>
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 6,
                  height: "42%",
                  backgroundColor: C.gold400,
                  scale: `${grow} 1`,
                  transformOrigin: "left center",
                  borderRadius: 3,
                }}
              />
              <span style={{ position: "relative", zIndex: 1 }}>{s.text}</span>
            </span>
          ) : (
            <span key={i}>{s.text}</span>
          ),
        )}
      </div>
    </FadeSlide>
  );
};

// ---------------------------------------------------------------- scenes

/**
 * Sprite karakter HASIL ISOLASI dari ilustrasi referensi user
 * (scripts/isolate-sprites.py -> public/sprites/). Yang ditampilkan
 * adalah KARAKTERNYA saja (background & prop dibuang), bukan gambar
 * utuh — sprite inilah yang dianimasikan dengan motion yang sama.
 */
const Illus: React.FC<{
  src: string;
  width: number;
  style?: React.CSSProperties;
}> = ({ src, width, style }) => (
  <Img
    src={staticFile(src)}
    style={{ width, height: "auto", display: "block", ...style }}
  />
);

const HookScene: React.FC<{ props: TemplateProps }> = ({ props: p }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const podiumH = [92, 140, 188];
  const qT = interpolate(frame, [5.6 * fps, 6.2 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Karakter isolate (sprite) masuk di 2.2s; podium SVG lama keluar.
  const heroIn = interpolate(frame, [2.2 * fps, 3.1 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const podiumOut = interpolate(frame, [2.0 * fps, 2.9 * fps], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill>
      <SceneBackground />
      <div style={{ position: "absolute", top: 505, left: "50%", translate: "-50% 0", opacity: podiumOut }}>
        <CampusBuilding width={860} />
      </div>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
          paddingTop: SAFE.top,
        }}
      >
        <FadeSlide fromFrame={4}>
          <EyebrowPill label={p.hookEyebrow} />
        </FadeSlide>
        <AnimatedTitle segments={p.hookTitle} fromFrame={10} />
      </div>

      {/* podium + karakter (masuk dulu, lalu digantikan sprite isolate) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 575,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-end",
          gap: 14,
          opacity: podiumOut,
        }}
      >
        {p.slots.map((s, i) => {
          const at = 18 + i * 26;
          const rise = spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 160 } });
          return (
            <div
              key={s.label}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                opacity: interpolate(frame, [at, at + 0.3 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
                translate: `0px ${(1 - Math.min(1, rise)) * 60}px`,
              }}
            >
              <div style={{ position: "relative", width: 240, display: "flex", justifyContent: "center" }}>
                <Character
                  skin={s.skin}
                  hair={s.hair}
                  shirt={s.shirt}
                  pose={i === 1 ? "point" : "idle"}
                  expression={i === 0 ? "thinking" : "happy"}
                  width={185}
                />
                {/* tanda tanya */}
                <div
                  style={{
                    position: "absolute",
                    right: 14,
                    top: 8,
                    width: 46,
                    height: 46,
                    borderRadius: "50%",
                    backgroundColor: "#fff",
                    border: `4px solid ${s.accent}`,
                    color: s.accent,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: FONT,
                    fontSize: 27,
                    fontWeight: 900,
                    opacity: qT,
                    scale: `${0.6 + 0.4 * qT}`,
                  }}
                >
                  ?
                </div>
              </div>
              <div
                style={{
                  width: 235,
                  height: podiumH[i],
                  backgroundColor: s.accent,
                  borderRadius: "14px 14px 0 0",
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "center",
                  paddingTop: 12,
                  fontFamily: FONT,
                  fontSize: 38,
                  fontWeight: 900,
                  color: "#fff",
                  boxShadow: "0 18px 34px rgba(12,7,5,0.22)",
                }}
              >
                {s.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Karakter isolate (sprite) — tiga mahasiswa dari ilustrasi referensi,
          background merah & properti dibuang, karakternya yang dianimasikan */}
      <div
        style={{
          position: "absolute",
          top: 500,
          left: 0,
          right: SAFE.right,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-end",
          gap: 8,
          opacity: heroIn,
          translate: `0px ${(1 - heroIn) * 36}px`,
        }}
      >
        <div style={{ translate: `0px ${Math.sin(frame / fps * (Math.PI * 2 / 2.6)) * 7}px` }}>
          <Illus src="sprites/nadia-smile.png" width={290} />
        </div>
        <div style={{ translate: `0px ${Math.sin(frame / fps * (Math.PI * 2 / 2.9) + 0.8) * 7}px` }}>
          <Illus src="sprites/avatar-raka.png" width={250} />
        </div>
        <div style={{ translate: `0px ${Math.sin(frame / fps * (Math.PI * 2 / 2.6) + 1.6) * 7}px` }}>
          <Illus src="sprites/avatar-sinta.png" width={290} />
        </div>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: SAFE_BOTTOM_Y - 118, display: "flex", justifyContent: "center" }}>
        <CaptionBar segments={p.hookCaption} fromFrame={10} />
      </div>
    </AbsoluteFill>
  );
};

const AspectScene: React.FC<{ props: TemplateProps; aspect: Aspect; index: number }> = ({ props: p, aspect, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const revealAt = REVEAL_AT_S.map((s) => s * fps);
  const captionStart = revealAt.map((f) => f + 0.2 * fps);
  const activeIdx = frame < revealAt[1] ? 0 : frame < revealAt[2] ? 1 : 2;

  return (
    <AbsoluteFill>
      <SceneBackground />
      <BookshelfBackdrop />
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          paddingTop: SAFE.top,
        }}
      >
        <FadeSlide fromFrame={2}>
          <EyebrowPill label={aspect.source ?? `Aspek ${index + 1} dari ${p.aspects.length}`} />
        </FadeSlide>
        <AnimatedTitle
          segments={
            aspect.highlight && aspect.title.includes(aspect.highlight)
              ? [
                  { text: aspect.title.split(aspect.highlight)[0] },
                  { text: aspect.highlight, highlight: true },
                  { text: aspect.title.split(aspect.highlight).slice(1).join(aspect.highlight) },
                ].filter((s) => s.text)
              : [{ text: aspect.title }]
          }
          fromFrame={8}
        />
      </div>

      {/* kartu */}
      <div
        style={{
          position: "absolute",
          top: 475,
          left: SAFE.left,
          right: SAFE.right,
          display: "flex",
          justifyContent: "center",
          gap: 14,
        }}
      >
        {aspect.slots.map((slot, i) => {
          const active = i <= activeIdx;
          const isNew = i === activeIdx;
          return (
            <PopIn key={i} fromFrame={active ? revealAt[i] : 0} delay={isNew ? 6 : 0}>
              <InfoCard title={active ? slot.cardTitle : p.slots[i].label} accent={p.slots[i].accent} active={active}>
                {active && slot.icon ? (
                  <div style={{ display: "flex", justifyContent: "center", marginTop: 14 }}>
                    <PopIn fromFrame={revealAt[i] + 0.25 * fps}>
                      <Icon name={slot.icon} size={72} />
                    </PopIn>
                  </div>
                ) : null}
              </InfoCard>
            </PopIn>
          );
        })}
      </div>

      {/* karakter */}
      <div
        style={{
          position: "absolute",
          bottom: 575,
          left: SAFE.left,
          right: SAFE.right,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-end",
          gap: 14,
        }}
      >
        {p.slots.map((s, i) => {
          const active = i <= activeIdx;
          const isNew = i === activeIdx;
          const pop = spring({ frame: frame - revealAt[i], fps, config: { damping: 13, stiffness: 180 } });
          return (
            <div key={s.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 9, width: 272 }}>
              <div
                style={{
                  opacity: active ? 1 : 0.35,
                  scale: `${0.82 + 0.18 * Math.max(0, Math.min(1, pop))}`,
                  translate: `0px ${isNew ? (1 - Math.min(1, pop)) * 22 : 0}px`,
                }}
              >
                <Character
                  skin={s.skin}
                  hair={s.hair}
                  shirt={s.shirt}
                  pose={active ? (aspect.slots[i].pose ?? (i === activeIdx ? "point" : "idle")) : "idle"}
                  expression={i === activeIdx ? "happy" : "neutral"}
                  width={205}
                />
              </div>
              <CharacterLabel
                text={`${s.label} · ${s.name}`}
                bg={active ? s.accent : C.dark300}
                width={260}
              />
            </div>
          );
        })}
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: SAFE_BOTTOM_Y - 118, display: "flex", justifyContent: "center" }}>
        <CaptionBar segments={aspect.slots[activeIdx].caption} fromFrame={captionStart[activeIdx]} />
      </div>
    </AbsoluteFill>
  );
};

const NoteScene: React.FC<{ props: TemplateProps }> = ({ props: p }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const illusIn = interpolate(frame, [0.5 * fps, 1.4 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <AbsoluteFill>
      <SceneBackground />
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          paddingTop: SAFE.top,
        }}
      >
        <FadeSlide fromFrame={2}>
          <EyebrowPill label={p.noteEyebrow} />
        </FadeSlide>
        <AnimatedTitle segments={p.noteTitle} fromFrame={8} />
      </div>

      {/* grid kartu penjelas */}
      <div
        style={{
          position: "absolute",
          top: 500,
          left: 0,
          right: SAFE.right,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 16,
          padding: "0 40px",
        }}
      >
        {p.noteCards.map((c, i) => (
          <PopIn key={`${c.title}-${i}`} fromFrame={30 + i * 1.1 * fps}>
            <div
              style={{
                width: 380,
                backgroundColor: "#fff",
                borderRadius: 18,
                padding: "18px 18px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 12,
                boxShadow: "0 14px 30px rgba(12,7,5,0.14)",
              }}
            >
              {c.icon ? <Icon name={c.icon} size={62} /> : null}
              <div
                style={{
                  fontFamily: FONT,
                  fontSize: 25,
                  fontWeight: 800,
                  color: C.dark500,
                  textAlign: "center",
                  lineHeight: 1.25,
                }}
              >
                {c.title}
              </div>
            </div>
          </PopIn>
        ))}
      </div>

      {/* chip ringkasan kecil */}
      <FadeSlide fromFrame={2.6 * fps} delay={0}>
        <div
          style={{
            position: "absolute",
            top: 788,
            left: "50%",
            translate: "-50% 0",
            backgroundColor: p.slots[0].accent,
            color: "#fff",
            borderRadius: 999,
            padding: "11px 28px",
            fontFamily: FONT,
            fontSize: 26,
            fontWeight: 800,
            whiteSpace: "nowrap",
          }}
        >
          {p.noteChip}
        </div>
      </FadeSlide>

      {/* Karakter isolate: mahasiswa lagi pusing (sprite, bukan gambar utuh).
          Bob pelan supaya terasa "karakternya yang bergerak". */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: SAFE.right,
          bottom: 565,
          display: "flex",
          justifyContent: "center",
          opacity: illusIn,
          translate: `0px ${(1 - illusIn) * 30 + Math.sin(frame / fps * (Math.PI * 2 / 3.2)) * 8}px`,
        }}
      >
        <Illus src="sprites/stressed-boy.png" width={330} />
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: SAFE_BOTTOM_Y - 118, display: "flex", justifyContent: "center" }}>
        <CaptionBar segments={p.noteCaption} fromFrame={30} />
      </div>
      <div style={{ display: "none" }}>{frame}</div>
    </AbsoluteFill>
  );
};

const OutroScene: React.FC<{ props: TemplateProps }> = ({ props: p }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chipAt = [1.4 * fps, 3.4 * fps, 5.4 * fps];
  return (
    <AbsoluteFill>
      <SceneBackground variant="red" />
      <div
        style={{
          position: "absolute",
          top: SAFE.top - 55,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: 0.95,
        }}
      >
        <CampusBuilding width={760} roof={C.dark800} />
      </div>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          paddingTop: 540,
        }}
      >
        <FadeSlide fromFrame={2}>
          <EyebrowPill label={p.summaryEyebrow} tone={C.gold500} textColor={C.dark900} />
        </FadeSlide>
        <AnimatedTitle segments={p.summaryTitle} fromFrame={8} dark />
      </div>

      {/* chip kata kunci berurutan */}
      <div
        style={{
          position: "absolute",
          top: 745,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 12,
          padding: "0 30px",
        }}
      >
        {p.summaryItems.map((item, i) => (
          <div key={item} style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {i > 0 ? (
              <span
                style={{
                  color: C.gold400,
                  fontSize: 34,
                  fontWeight: 900,
                  opacity: interpolate(frame, [chipAt[i] - 6, chipAt[i] + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
                }}
              >
                →
              </span>
            ) : null}
            <PopIn fromFrame={chipAt[i]}>
              <div
                style={{
                  backgroundColor: "#fff",
                  borderRadius: 16,
                  padding: "14px 24px",
                  fontFamily: FONT,
                  fontSize: 30,
                  fontWeight: 900,
                  color: p.slots[i]?.accent ?? C.red600,
                  boxShadow: "0 12px 26px rgba(0,0,0,0.28)",
                  borderTop: `7px solid ${p.slots[i]?.accent ?? C.red600}`,
                  whiteSpace: "nowrap",
                }}
              >
                {item}
              </div>
            </PopIn>
          </div>
        ))}
      </div>

      {/* CTA — kosong = clean, tidak dirender sama sekali */}
      {p.ctaText ? (
        <FadeSlide fromFrame={4 * fps}>
          <div
            style={{
              position: "absolute",
              top: 855,
              left: "50%",
              translate: "-50% 0",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
              width: "100%",
            }}
          >
            <div
              style={{
                backgroundColor: C.dark800,
                color: "#fff",
                borderRadius: 999,
                padding: "12px 32px",
                fontFamily: FONT,
                fontSize: 28,
                fontWeight: 800,
              }}
            >
              {p.ctaText}
            </div>
            {p.ctaSubText ? (
              <div
                style={{
                  backgroundColor: C.gold400,
                  color: C.dark900,
                  borderRadius: 16,
                  padding: "16px 34px",
                  fontFamily: FONT,
                  fontSize: 31,
                  fontWeight: 800,
                  textAlign: "center",
                }}
              >
                {p.ctaSubText}
              </div>
            ) : null}
          </div>
        </FadeSlide>
      ) : null}

      {/* 3 karakter wisuda celebrate */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 575,
          display: "flex",
          justifyContent: "center",
          gap: 18,
        }}
      >
        {p.slots.map((s, i) => (
          <PopIn key={s.label} fromFrame={12 + i * 0.4 * fps}>
            <Character skin={s.skin} hair={s.hair} shirt={s.shirt} gown gownAccent={s.accent} pose="celebrate" width={225} />
          </PopIn>
        ))}
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: SAFE_BOTTOM_Y - 118, display: "flex", justifyContent: "center" }}>
        <CaptionBar segments={p.summaryCaption} fromFrame={36} />
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- root comp

export const ElevateCampusTemplate: React.FC<TemplateProps> = (props) => {
  const p = props;
  let cursor = 0;
  const atoms: Array<{ from: number; node: React.ReactNode }> = [];
  atoms.push({
    from: cursor,
    node: (
      <Sequence key="hook" from={cursor} durationInFrames={HOOK_FRAMES}>
        <HookScene props={p} />
      </Sequence>
    ),
  });
  cursor += HOOK_FRAMES;
  p.aspects.forEach((aspect, i) => {
    const from = cursor;
    atoms.push({
      from,
      node: (
        <Sequence key={`aspect-${i}`} from={from} durationInFrames={ASPECT_FRAMES}>
          <AspectScene props={p} aspect={aspect} index={i} />
        </Sequence>
      ),
    });
    cursor += ASPECT_FRAMES;
  });
  if (p.showNote) {
    const from = cursor;
    atoms.push({
      from,
      node: (
        <Sequence key="note" from={from} durationInFrames={NOTE_FRAMES}>
          <NoteScene props={p} />
        </Sequence>
      ),
    });
    cursor += NOTE_FRAMES;
  }
  atoms.push({
    from: cursor,
    node: (
      <Sequence key="outro" from={cursor} durationInFrames={OUTRO_FRAMES}>
        <OutroScene props={p} />
      </Sequence>
    ),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.cream200 }}>
      <CharacterDefs />
      {p.voSrc ? <Audio src={staticFile(p.voSrc)} /> : null}
      {atoms.map((a) => a.node)}
    </AbsoluteFill>
  );
};

export const ElevateCampusComposition = () => {
  return (
    <Composition
      id="ElevateCampus-Template"
      component={ElevateCampusTemplate}
      durationInFrames={HOOK_FRAMES + 3 * ASPECT_FRAMES + NOTE_FRAMES + OUTRO_FRAMES}
      fps={30}
      width={1080}
      height={1920}
      calculateMetadata={({ props }) => ({
        durationInFrames: durationFor(props as TemplateProps),
      })}
      defaultProps={defaultElevateProps}
    />
  );
};

// ---------------------------------------------------------------- contoh konten
// Placeholder memakai topik referensi (S1/S2/S3) supaya gayanya langsung terlihat.
// Ganti semua teks ini dengan konten elevateCAMPUS kamu sendiri.

export const defaultElevateProps: TemplateProps = {
  hookEyebrow: "S1 · S2 · S3",
  hookTitle: [
    { text: "Gelar apa yang kamu " },
    { text: "perjuangkan?", highlight: true },
  ],
  hookCaption: [
    { text: "Guys, jujur aja ya… S1, S2, atau S3 — " },
    { text: "gelar", highlight: true },
    { text: " apa sih yang lagi kamu perjuangkan?" },
  ],
  slots: [
    { label: "S1", name: "Sarjana", skin: "hijab", shirt: C.red500, accent: C.red500 },
    { label: "S2", name: "Magister", skin: "mid", shirt: C.gold600, accent: C.gold600 },
    { label: "S3", name: "Doktor", skin: "light", shirt: C.dark700, accent: C.dark700 },
  ],
  aspects: [
    {
      title: "Fokus belajar",
      highlight: "Fokus",
      source: "Aspek 1 dari 3 · Contoh",
      slots: [
        {
          cardTitle: "Dasar ilmu & teknik",
          icon: "layers",
          caption: [
            { text: "Buat S1, fokusnya ke " },
            { text: "dasar ilmu", highlight: true },
            { text: " dan teknik dulu, pelan-pelan aja." },
          ],
        },
        {
          cardTitle: "Bidang spesifik",
          icon: "search",
          pose: "point",
          caption: [
            { text: "Kalau S2, biasanya mendalami " },
            { text: "bidang spesifik", highlight: true },
            { text: " secara profesional." },
          ],
        },
        {
          cardTitle: "Konsep baru",
          icon: "bulb",
          pose: "celebrate",
          caption: [
            { text: "S3? Itu sudah level mengembangkan " },
            { text: "konsep baru", highlight: true },
            { text: "." },
          ],
        },
      ],
    },
    {
      title: "Cara berpikir utama",
      highlight: "berpikir",
      source: "Aspek 2 dari 3 · Contoh",
      slots: [
        {
          cardTitle: "Sistematis aplikatif",
          icon: "layers",
          caption: [
            { text: "Sarjana itu biasanya " },
            { text: "sistematis", highlight: true },
            { text: " dan aplikatif." },
          ],
        },
        {
          cardTitle: "Analitis, kritis",
          icon: "gear",
          pose: "thinking",
          caption: [
            { text: "Magister? " },
            { text: "Analitis", highlight: true },
            { text: ", kritis, dan strategis." },
          ],
        },
        {
          cardTitle: "Strategis visioner",
          icon: "compass",
          pose: "point",
          caption: [
            { text: "Doktor cara berpikirnya " },
            { text: "visioner", highlight: true },
            { text: " — mikirin jangka panjang." },
          ],
        },
      ],
    },
    {
      title: "Hubungan dengan riset",
      highlight: "riset",
      source: "Aspek 3 dari 3 · Contoh",
      slots: [
        {
          cardTitle: "Metodologi skripsi",
          icon: "book",
          caption: [
            { text: "Soal riset, sarjana kenalan dulu lewat " },
            { text: "skripsi", highlight: true },
            { text: "." },
          ],
        },
        {
          cardTitle: "Riset terapan tesis",
          icon: "chart",
          pose: "point",
          caption: [
            { text: "Magister lanjut ke riset terapan lewat " },
            { text: "tesis", highlight: true },
            { text: "." },
          ],
        },
        {
          cardTitle: "Riset fundamental",
          icon: "rocket",
          pose: "celebrate",
          caption: [
            { text: "Doktor? Menghasilkan " },
            { text: "pengetahuan baru", highlight: true },
            { text: "." },
          ],
        },
      ],
    },
  ],
  noteEyebrow: "Catatan · Contoh",
  noteTitle: [
    { text: "Catatan: ", highlight: true },
    { text: "tugas akhir tidak harus satu bentuk" },
  ],
  noteCaption: [
    { text: "Oh iya — tugas akhir itu " },
    { text: "nggak harus", highlight: true },
    { text: " selalu skripsi, tesis, atau disertasi, kok." },
  ],
  noteCards: [
    { title: "Skripsi · Tesis · Disertasi", icon: "book", accent: C.red500 },
    { title: "Proyek", icon: "chart", accent: C.gold600 },
    { title: "Prototipe", icon: "gear", accent: C.dark700 },
    { title: "Bentuk sejenis", icon: "check", accent: C.red500 },
  ],
  noteChip: "S1: bisa juga kurikulum berbasis proyek",
  summaryEyebrow: "Ringkasan",
  summaryTitle: [
    { text: "Kuasai, kembangkan, ", highlight: true },
    { text: "perbarui" },
  ],
  summaryCaption: [
    { text: "Jadi: " },
    { text: "kuasai", highlight: true },
    { text: ", kembangkan, lalu perbarui ilmu. Santai aja, semua ada prosesnya." },
  ],
  summaryItems: ["Kuasai", "Kembangkan", "Perbarui"],
  ctaText: "",
  ctaSubText: "",
  showNote: true,
  voSrc: "vo/vo-full.mp3",
};
