import { C } from "./theme";

/**
 * Ikon set elevateCAMPUS — semua digambar pakai SVG shapes.
 * Panggil dari props `icon` di template (string key).
 */

export type IconKey =
  | "target"
  | "bulb"
  | "search"
  | "gear"
  | "chart"
  | "book"
  | "grad"
  | "rocket"
  | "check"
  | "heart"
  | "calendar"
  | "money"
  | "users"
  | "compass"
  | "layers"
  | "star"
  | "question";

const stroke = C.dark700;

export const Icon: React.FC<{ name: IconKey; size?: number }> = ({
  name,
  size = 64,
}) => {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 64 64",
    style: { display: "block" as const },
  };
  switch (name) {
    case "bulb":
      return (
        <svg {...common}>
          <circle cx={32} cy={28} r={16} fill={C.gold400} stroke={stroke} strokeWidth={2.6} />
          <rect x={26} y={42} width={12} height={6} rx={2} fill={C.dark300} />
          <rect x={27} y={49} width={10} height={5} rx={2} fill={C.dark300} />
          <path d="M14 18 L9 13 M50 18 L55 13 M32 7 L32 3" stroke={C.gold600} strokeWidth={3} strokeLinecap="round" />
        </svg>
      );
    case "target":
      return (
        <svg {...common}>
          <circle cx={32} cy={32} r={20} fill={C.red500} stroke={stroke} strokeWidth={2.6} />
          <circle cx={32} cy={32} r={12} fill={C.cream50} />
          <circle cx={32} cy={32} r={5} fill={C.gold500} stroke={stroke} strokeWidth={2} />
          <path d="M32 32 L50 14" stroke={stroke} strokeWidth={3} strokeLinecap="round" />
          <path d="M50 14 L42 14 M50 14 L50 22" stroke={stroke} strokeWidth={3} strokeLinecap="round" fill="none" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <circle cx={27} cy={27} r={15} fill="#BCD9EA" stroke={stroke} strokeWidth={3} />
          <line x1={38} y1={38} x2={52} y2={52} stroke={stroke} strokeWidth={6} strokeLinecap="round" />
        </svg>
      );
    case "gear":
      return (
        <svg {...common}>
          <path
            d="M32 12 L36 19 L45 17 L45 25 L52 29 L47 36 L52 43 L45 47 L45 55 L36 53 L32 60 L28 53 L19 55 L19 47 L12 43 L17 36 L12 29 L19 25 L19 17 L28 19 Z"
            fill={C.gold400}
            stroke={stroke}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <circle cx={32} cy={36} r={7} fill={C.cream50} stroke={stroke} strokeWidth={2.4} />
        </svg>
      );
    case "chart":
      return (
        <svg {...common}>
          <rect x={10} y={34} width={10} height={20} rx={2} fill={C.red400} stroke={stroke} strokeWidth={2.2} />
          <rect x={26} y={24} width={10} height={30} rx={2} fill={C.gold400} stroke={stroke} strokeWidth={2.2} />
          <rect x={42} y={12} width={10} height={42} rx={2} fill={C.red600} stroke={stroke} strokeWidth={2.2} />
          <path d="M8 14 L26 22 L40 10 L54 16" fill="none" stroke={stroke} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "book":
      return (
        <svg {...common}>
          <path d="M12 14 Q22 9 32 14 Q42 9 52 14 L52 52 Q42 47 32 52 Q22 47 12 52 Z" fill={C.red500} stroke={stroke} strokeWidth={2.6} strokeLinejoin="round" />
          <path d="M32 14 L32 52" stroke={stroke} strokeWidth={2.4} />
          <path d="M18 24 Q24 21 28 23 M18 32 Q24 29 28 31 M36 23 Q40 21 46 24 M36 31 Q40 29 46 32" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" fill="none" />
        </svg>
      );
    case "grad":
      return (
        <svg {...common}>
          <polygon points="32,14 58,26 32,38 6,26" fill={C.dark800} stroke={stroke} strokeWidth={2.4} strokeLinejoin="round" />
          <path d="M16 31 L16 44 Q32 52 48 44 L48 31 Q32 39 16 31 Z" fill={C.dark700} stroke={stroke} strokeWidth={2.2} />
          <line x1={58} y1={26} x2={58} y2={42} stroke={C.gold500} strokeWidth={3.4} strokeLinecap="round" />
          <circle cx={58} cy={46} r={3.4} fill={C.gold500} stroke={stroke} strokeWidth={1.8} />
        </svg>
      );
    case "rocket":
      return (
        <svg {...common}>
          <path d="M32 6 Q48 20 46 38 L32 50 L18 38 Q16 20 32 6 Z" fill={C.red500} stroke={stroke} strokeWidth={2.6} strokeLinejoin="round" />
          <circle cx={32} cy={26} r={7} fill={C.cream50} stroke={stroke} strokeWidth={2.4} />
          <path d="M18 38 Q10 44 10 52 Q18 50 22 46 M46 38 Q54 44 54 52 Q46 50 42 46" fill={C.gold400} stroke={stroke} strokeWidth={2.2} strokeLinejoin="round" />
          <path d="M27 50 Q32 60 37 50 Q32 54 27 50 Z" fill={C.gold400} stroke={stroke} strokeWidth={2} strokeLinejoin="round" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <circle cx={32} cy={32} r={22} fill={C.gold400} stroke={stroke} strokeWidth={2.6} />
          <path d="M20 33 L29 42 L45 23" fill="none" stroke={stroke} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "heart":
      return (
        <svg {...common}>
          <path d="M32 54 Q8 36 8 22 Q8 10 20 10 Q28 10 32 18 Q36 10 44 10 Q56 10 56 22 Q56 36 32 54 Z" fill={C.red500} stroke={stroke} strokeWidth={2.6} strokeLinejoin="round" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...common}>
          <rect x={10} y={14} width={44} height={40} rx={5} fill={C.cream50} stroke={stroke} strokeWidth={2.6} />
          <rect x={10} y={14} width={44} height={12} rx={5} fill={C.red500} />
          <circle cx={22} cy={36} r={3} fill={C.dark400} />
          <circle cx={32} cy={36} r={3} fill={C.dark400} />
          <circle cx={42} cy={36} r={3} fill={C.dark400} />
          <circle cx={22} cy={46} r={3} fill={C.dark400} />
          <circle cx={32} cy={46} r={3} fill={C.gold500} stroke={stroke} strokeWidth={1.4} />
        </svg>
      );
    case "money":
      return (
        <svg {...common}>
          <circle cx={32} cy={32} r={22} fill={C.gold400} stroke={stroke} strokeWidth={2.6} />
          <path d="M32 16 L32 48 M38 22 Q36 18 32 20 Q26 22 28 26 Q30 29 34 30 Q40 31 39 36 Q38 41 32 40 Q27 40 25 36" fill="none" stroke={stroke} strokeWidth={3} strokeLinecap="round" />
        </svg>
      );
    case "users":
      return (
        <svg {...common}>
          <circle cx={24} cy={24} r={9} fill={C.skinMid} stroke={stroke} strokeWidth={2.4} />
          <path d="M10 50 Q10 36 24 36 Q38 36 38 50 Q38 54 34 54 L14 54 Q10 54 10 50 Z" fill={C.red500} stroke={stroke} strokeWidth={2.4} strokeLinejoin="round" />
          <circle cx={43} cy={26} r={7.5} fill={C.skinDeep} stroke={stroke} strokeWidth={2.2} />
          <path d="M33 50 Q34 39 44 39 Q54 39 55 50 L55 54 L33 54 Z" fill={C.dark700} stroke={stroke} strokeWidth={2.2} strokeLinejoin="round" />
        </svg>
      );
    case "compass":
      return (
        <svg {...common}>
          <circle cx={32} cy={32} r={22} fill={C.cream50} stroke={stroke} strokeWidth={2.6} />
          <polygon points="32,32 44,22 36,36 32,32" fill={C.red500} />
          <polygon points="32,32 20,42 28,28 32,32" fill={C.gold400} />
          <circle cx={32} cy={32} r={3.4} fill={C.dark800} />
        </svg>
      );
    case "layers":
      return (
        <svg {...common}>
          <polygon points="32,10 56,22 32,34 8,22" fill={C.gold400} stroke={stroke} strokeWidth={2.4} strokeLinejoin="round" />
          <path d="M10 32 L32 43 L54 32 L54 42 L32 53 L10 42 Z" fill={C.red500} stroke={stroke} strokeWidth={2.4} strokeLinejoin="round" />
        </svg>
      );
    case "star":
      return (
        <svg {...common}>
          <path d="M32 8 L39 25 L57 26 L43 37 L48 54 L32 44 L16 54 L21 37 L7 26 L25 25 Z" fill={C.gold400} stroke={stroke} strokeWidth={2.6} strokeLinejoin="round" />
        </svg>
      );
    case "question":
    default:
      return (
        <svg {...common}>
          <circle cx={32} cy={32} r={22} fill={C.cream50} stroke={stroke} strokeWidth={2.6} />
          <path d="M24 24 Q24 16 32 16 Q40 16 40 24 Q40 30 32 32 L32 36" fill="none" stroke={stroke} strokeWidth={4} strokeLinecap="round" />
          <circle cx={32} cy={44} r={3} fill={stroke} />
        </svg>
      );
  }
};
