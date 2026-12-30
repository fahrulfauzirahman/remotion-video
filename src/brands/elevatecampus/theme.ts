/**
 * elevateCAMPUS — design tokens (dari brandbook 02/04).
 * Dipakai semua template brand ini. Jangan hardcode hex di komponen;
 * ambil dari sini supaya ganti warna brand cukup di satu file.
 */
export const C = {
  // Red — CAMPUS red family
  red50: "#FEF4F4",
  red100: "#FBEAEA",
  red200: "#F3CACA",
  red300: "#E89B9B",
  red400: "#D95F5F",
  red500: "#C62828", // Main CAMPUS Red
  red600: "#B12323",
  red700: "#961E1E",
  red800: "#721717",
  red900: "#4D0F0F",

  // Gold — Opportunity gold family
  gold50: "#FFFBF2",
  gold100: "#FFFBE6",
  gold200: "#FFEDB7",
  gold300: "#FFDC80",
  gold400: "#FFCA40",
  gold500: "#FFB800", // Main Opportunity Gold
  gold600: "#E0A200",
  gold700: "#BF8A00",
  gold800: "#996E00",
  gold900: "#735300",

  // Cream — Warm campus neutrals
  cream50: "#FFFFFF",
  cream100: "#FFFCF8",
  cream200: "#FEFAF3", // Soft Section Background
  cream300: "#FEF8EF", // Card Background
  cream400: "#FDF6EC", // Main Warm Campus Cream
  cream500: "#F4E7D5", // Warm Border
  cream600: "#E8D5BC",
  cream700: "#CDBB9D",
  cream800: "#9D8668",
  cream900: "#665742",

  // Dark — Warm dark neutrals
  dark50: "#F4F2F1",
  dark100: "#E8E3E1",
  dark200: "#C9BDB8",
  dark300: "#9A8780", // Muted Text
  dark400: "#5C4D37", // Secondary Text
  dark500: "#21150F", // Main Dark (judul di atas cream)
  dark600: "#1C100D",
  dark700: "#170D0A",
  dark800: "#120A08",
  dark900: "#0C0705",

  // Skin tones (karakter kartun)
  skinLight: "#FFDFC4",
  skinMid: "#F5C99B",
  skinDeep: "#C68642",
  hairDark: "#2B211C",
  cheek: "#F6A48B",
} as const;

export type SkinTone = "light" | "mid" | "deep" | "hijab";

export const skinHex: Record<Exclude<SkinTone, "hijab">, string> = {
  light: C.skinLight,
  mid: C.skinMid,
  deep: C.skinDeep,
};
