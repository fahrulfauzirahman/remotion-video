import { loadFont } from "@remotion/google-fonts/DMSans";

/**
 * Font brand elevateCAMPUS: DM Sans (dari Google Fonts via @remotion/google-fonts).
 * loadFont() memblok render sampai font siap — aman untuk render CI.
 * Weights yang dipakai template: 500 (medium), 700 (bold), 900/800 (black/extra-bold).
 */
const { fontFamily } = loadFont("normal", {
  weights: ["500", "700", "800", "900"],
  subsets: ["latin"],
});

export const FONT = fontFamily;
