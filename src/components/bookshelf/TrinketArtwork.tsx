import { TrinketPreset } from '../../types'

export const TRINKET_PRESETS: {
  id: TrinketPreset
  label: string
  width: number
  height: number
}[] = [
  { id: 'star-mug', label: 'Caneca de Estrelas', width: 66, height: 64 },
  { id: 'kindle', label: 'Kindle', width: 76, height: 108 },
  { id: 'plant', label: 'Vasinho de Eucalipto', width: 70, height: 104 },
  { id: 'candle', label: 'Vela Aromática', width: 56, height: 74 },
  { id: 'vinyl', label: 'Vinil folklore', width: 96, height: 100 },
  { id: 'teacup', label: 'Xícara de Chá', width: 70, height: 58 },
  { id: 'frame', label: 'Porta-Retrato', width: 76, height: 96 },
  { id: 'cat', label: 'Gatinho de Cerâmica', width: 62, height: 82 },
  { id: 'mini-tree', label: 'Pinheirinho de Natal', width: 68, height: 108 },
  { id: 'snow-globe', label: 'Globo de Neve', width: 68, height: 84 },
]

interface TrinketArtworkProps {
  preset?: TrinketPreset | null
  imageUrl?: string | null
  title?: string
  width: number
  height: number
}

export function TrinketArtwork({
  preset,
  imageUrl,
  title,
  width,
  height,
}: TrinketArtworkProps) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={title || 'Item decorativo'}
        style={{ width, height }}
        className="pointer-events-none select-none object-contain drop-shadow-sm"
        draggable={false}
      />
    )
  }

  switch (preset) {
    case 'star-mug':
      return (
        <svg
          width={width}
          height={height}
          viewBox="0 0 80 76"
          fill="none"
          aria-label="Caneca de estrelas"
        >
          {/* Handle */}
          <path
            d="M58 26 C72 26, 72 52, 58 52"
            stroke="#EDE6DA"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M58 26 C70 26, 70 52, 58 52"
            stroke="#D6CCBD"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Body */}
          <rect
            x="10"
            y="18"
            width="48"
            height="48"
            rx="9"
            fill="#F6F1E7"
            stroke="#DDD5C7"
            strokeWidth="1.5"
          />
          {/* Rim */}
          <ellipse cx="34" cy="18" rx="23" ry="4" fill="#E9E1D3" />
          {/* Stars */}
          <path
            d="M24 31 L25.6 34.4 L29.2 34.8 L26.5 37.3 L27.2 40.8 L24 39 L20.8 40.8 L21.5 37.3 L18.8 34.8 L22.4 34.4 Z"
            fill="#C79B4B"
          />
          <path
            d="M44 37 L45.3 39.8 L48.3 40.1 L46 42.2 L46.6 45.2 L44 43.7 L41.4 45.2 L42 42.2 L39.7 40.1 L42.7 39.8 Z"
            fill="#C79B4B"
          />
          <path
            d="M31 48 L32.1 50.3 L34.6 50.6 L32.7 52.3 L33.2 54.8 L31 53.6 L28.8 54.8 L29.3 52.3 L27.4 50.6 L29.9 50.3 Z"
            fill="#C79B4B"
          />
        </svg>
      )

    case 'kindle':
      return (
        <svg
          width={width}
          height={height}
          viewBox="0 0 84 118"
          fill="none"
          aria-label="Kindle"
        >
          {/* Outer dark sage/charcoal case */}
          <rect
            x="6"
            y="4"
            width="72"
            height="110"
            rx="9"
            fill="#2B2A28"
            stroke="#1F1E1C"
            strokeWidth="1.5"
          />
          {/* E-ink paper screen */}
          <rect x="13" y="12" width="58" height="86" rx="3" fill="#ECEAE2" />
          {/* E-ink text lines */}
          <rect x="20" y="22" width="28" height="2.5" rx="1" fill="#474542" />
          <rect x="20" y="31" width="44" height="1.8" rx="0.9" fill="#8B8780" />
          <rect x="20" y="37" width="41" height="1.8" rx="0.9" fill="#8B8780" />
          <rect x="20" y="43" width="44" height="1.8" rx="0.9" fill="#8B8780" />
          <rect x="20" y="49" width="35" height="1.8" rx="0.9" fill="#8B8780" />
          <rect x="20" y="59" width="43" height="1.8" rx="0.9" fill="#8B8780" />
          <rect x="20" y="65" width="38" height="1.8" rx="0.9" fill="#8B8780" />
          <rect x="20" y="71" width="42" height="1.8" rx="0.9" fill="#8B8780" />
          <rect x="20" y="88" width="16" height="1.6" rx="0.8" fill="#A7A299" />
          {/* Subtle kindle wordmark */}
          <text
            x="42"
            y="108"
            textAnchor="middle"
            fill="#9B968E"
            fontSize="7"
            fontFamily="Karla, sans-serif"
            letterSpacing="1.2"
          >
            kindle
          </text>
        </svg>
      )

    case 'plant':
      return (
        <svg
          width={width}
          height={height}
          viewBox="0 0 80 118"
          fill="none"
          aria-label="Vasinho de eucalipto"
        >
          {/* Stems */}
          <path d="M40 72 Q35 45 26 24" stroke="#4D604E" strokeWidth="2" />
          <path d="M40 72 Q42 42 42 16" stroke="#5B6D5B" strokeWidth="2" />
          <path d="M40 72 Q48 48 58 30" stroke="#4D604E" strokeWidth="2" />
          {/* Eucalyptus leaves */}
          <ellipse cx="24" cy="24" rx="8" ry="6" transform="rotate(-25 24 24)" fill="#738A74" />
          <ellipse cx="32" cy="39" rx="9" ry="6.5" transform="rotate(-15 32 39)" fill="#627863" />
          <ellipse cx="22" cy="48" rx="8" ry="5.5" transform="rotate(-35 22 48)" fill="#7F9680" />
          <ellipse cx="42" cy="17" rx="7.5" ry="6" fill="#7D947E" />
          <ellipse cx="47" cy="33" rx="8.5" ry="6" transform="rotate(20 47 33)" fill="#5E755F" />
          <ellipse cx="58" cy="31" rx="8" ry="5.5" transform="rotate(28 58 31)" fill="#738A74" />
          <ellipse cx="55" cy="49" rx="8.5" ry="6" transform="rotate(18 55 49)" fill="#687E69" />
          {/* Ceramic pot */}
          <path
            d="M21 70 H59 L54 112 C53.7 114.5 51.5 116 49 116 H31 C28.5 116 26.3 114.5 26 112 L21 70 Z"
            fill="#E7DFD3"
            stroke="#D2C7B7"
            strokeWidth="1.5"
          />
          <rect x="18" y="66" width="44" height="8" rx="3" fill="#EFE8DD" stroke="#D2C7B7" strokeWidth="1.5" />
        </svg>
      )

    case 'candle':
      return (
        <svg
          width={width}
          height={height}
          viewBox="0 0 64 86"
          fill="none"
          aria-label="Vela aromática"
        >
          {/* Soft flame */}
          <path
            d="M32 8 C36 14, 37 19, 32 23 C27 19, 28 14, 32 8 Z"
            fill="#E5B663"
          />
          <path
            d="M32 13 C34 16, 34.5 19, 32 21.5 C29.5 19, 30 16, 32 13 Z"
            fill="#FDF3D7"
          />
          <line x1="32" y1="23" x2="32" y2="28" stroke="#3D3833" strokeWidth="1.5" />
          {/* Glass jar */}
          <rect
            x="12"
            y="28"
            width="40"
            height="54"
            rx="6"
            fill="#F3ECE0"
            stroke="#D9CFC0"
            strokeWidth="1.5"
          />
          {/* Minimal label */}
          <rect x="18" y="45" width="28" height="22" rx="2" fill="#FAF7F1" stroke="#E0D8CB" />
          <line x1="23" y1="53" x2="41" y2="53" stroke="#8C8378" strokeWidth="1.4" />
          <line x1="26" y1="59" x2="38" y2="59" stroke="#B5ADA1" strokeWidth="1.2" />
        </svg>
      )

    case 'vinyl':
      return (
        <svg
          width={width}
          height={height}
          viewBox="0 0 112 108"
          fill="none"
          aria-label="Vinil folklore"
        >
          {/* Peeking vinyl disc */}
          <circle cx="72" cy="56" r="36" fill="#232220" />
          <circle cx="72" cy="56" r="28" stroke="#34322F" strokeWidth="1" />
          <circle cx="72" cy="56" r="20" stroke="#34322F" strokeWidth="1" />
          <circle cx="72" cy="56" r="12" fill="#C9C3B8" />
          <circle cx="72" cy="56" r="3" fill="#232220" />
          {/* Sleeve */}
          <rect
            x="6"
            y="14"
            width="76"
            height="86"
            rx="3"
            fill="#DFDCD4"
            stroke="#C5C0B5"
            strokeWidth="1.5"
          />
          {/* Subtle forest silhouette lines */}
          <rect x="13" y="21" width="62" height="54" rx="1.5" fill="#C7C5BE" />
          <path d="M22 75 L22 32 M31 75 L31 28 M46 75 L46 34 M58 75 L58 26 M67 75 L67 36" stroke="#9D9B93" strokeWidth="2.5" />
          <text
            x="44"
            y="90"
            textAnchor="middle"
            fill="#56524C"
            fontSize="10"
            fontFamily="EB Garamond, Georgia, serif"
            fontStyle="italic"
          >
            folklore
          </text>
        </svg>
      )

    case 'teacup':
      return (
        <svg
          width={width}
          height={height}
          viewBox="0 0 84 68"
          fill="none"
          aria-label="Xícara de chá"
        >
          <path
            d="M57 25 C69 25, 69 44, 55 44"
            stroke="#ECE5D9"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d="M16 20 H58 L54 47 C53 54 46 58 37 58 C28 58 21 54 20 47 L16 20 Z"
            fill="#F7F2E8"
            stroke="#DBD2C3"
            strokeWidth="1.5"
          />
          <ellipse cx="37" cy="20" rx="20" ry="3.5" fill="#C9A27B" />
          <ellipse cx="37" cy="60" rx="30" ry="5" fill="#EFE8DC" stroke="#D8CFC0" strokeWidth="1.4" />
        </svg>
      )

    case 'frame':
      return (
        <svg
          width={width}
          height={height}
          viewBox="0 0 84 104"
          fill="none"
          aria-label="Porta-retrato"
        >
          <rect
            x="8"
            y="8"
            width="68"
            height="88"
            rx="4"
            fill="#9A7D62"
            stroke="#7C6149"
            strokeWidth="1.5"
          />
          <rect x="16" y="16" width="52" height="72" fill="#F8F5EE" />
          <rect x="22" y="22" width="40" height="58" fill="#E3E6DC" />
          <circle cx="35" cy="38" r="5" fill="#F4EAD5" />
          <path d="M22 68 Q34 52 44 62 T62 56 V80 H22 Z" fill="#8C9E8C" />
        </svg>
      )

    case 'mini-tree':
      return (
        <svg
          width={width}
          height={height}
          viewBox="0 0 76 118"
          fill="none"
          aria-label="Pinheirinho de Natal"
        >
          {/* Star on top */}
          <path
            d="M38 7 L39.8 11.4 L44.5 11.8 L41 14.9 L42 19.5 L38 17.1 L34 19.5 L35 14.9 L31.5 11.8 L36.2 11.4 Z"
            fill="#D4AF63"
          />
          {/* Pine tiers */}
          <path d="M38 18 L54 44 H22 Z" fill="#4E6652" />
          <path d="M38 34 L59 66 H17 Z" fill="#435A47" />
          <path d="M38 52 L64 88 H12 Z" fill="#3B503F" />
          {/* Warm golden fairy lights */}
          <circle cx="34" cy="34" r="2.2" fill="#F2D28B" />
          <circle cx="44" cy="40" r="2" fill="#F2D28B" />
          <circle cx="29" cy="56" r="2.2" fill="#F2D28B" />
          <circle cx="45" cy="58" r="2.4" fill="#E8B968" />
          <circle cx="24" cy="76" r="2.2" fill="#F2D28B" />
          <circle cx="39" cy="74" r="2.2" fill="#E8B968" />
          <circle cx="52" cy="79" r="2" fill="#F2D28B" />
          {/* Trunk & ceramic base */}
          <rect x="34" y="88" width="8" height="10" fill="#7D5D46" />
          <path
            d="M24 96 H52 L49 112 C48.7 114 47 115 45 115 H31 C29 115 27.3 114 27 112 L24 96 Z"
            fill="#EAE2D5"
            stroke="#D2C7B7"
            strokeWidth="1.4"
          />
        </svg>
      )

    case 'snow-globe':
      return (
        <svg
          width={width}
          height={height}
          viewBox="0 0 76 94"
          fill="none"
          aria-label="Globo de neve"
        >
          {/* Glass dome */}
          <circle
            cx="38"
            cy="38"
            r="30"
            fill="#EDF2EE"
            stroke="#D1D9D2"
            strokeWidth="1.5"
          />
          {/* Inner pine tree */}
          <path d="M38 22 L48 44 H28 Z" fill="#526B56" />
          <path d="M38 33 L51 54 H25 Z" fill="#465E4A" />
          {/* Snow ground */}
          <path d="M14 55 Q38 49 62 55 A30 30 0 0 1 14 55 Z" fill="#FFFFFF" />
          {/* Tiny falling snow dots */}
          <circle cx="24" cy="30" r="1.5" fill="#FFFFFF" />
          <circle cx="50" cy="27" r="1.8" fill="#FFFFFF" />
          <circle cx="29" cy="41" r="1.4" fill="#FFFFFF" />
          <circle cx="53" cy="40" r="1.5" fill="#FFFFFF" />
          <circle cx="38" cy="17" r="1.4" fill="#FFFFFF" />
          {/* Wooden base */}
          <path
            d="M17 65 H59 L63 85 C63.2 87 61.5 89 59.5 89 H16.5 C14.5 89 12.8 87 13 85 L17 65 Z"
            fill="#8D6E58"
            stroke="#725744"
            strokeWidth="1.4"
          />
          <rect x="27" y="74" width="22" height="6" rx="2" fill="#D8BC82" />
        </svg>
      )

    case 'cat':
    default:
      return (
        <svg
          width={width}
          height={height}
          viewBox="0 0 72 92"
          fill="none"
          aria-label="Gatinho de cerâmica"
        >
          {/* Ears */}
          <path d="M22 28 L25 14 L34 24 Z" fill="#F3ECE1" stroke="#D5CBB9" strokeWidth="1.4" />
          <path d="M50 28 L47 14 L38 24 Z" fill="#F3ECE1" stroke="#D5CBB9" strokeWidth="1.4" />
          {/* Head */}
          <circle cx="36" cy="34" r="14" fill="#F7F1E7" stroke="#D5CBB9" strokeWidth="1.4" />
          {/* Body */}
          <path
            d="M21 84 C21 56, 25 46, 36 46 C47 46, 51 56, 51 84 Z"
            fill="#F7F1E7"
            stroke="#D5CBB9"
            strokeWidth="1.4"
          />
          {/* Closed peaceful eyes */}
          <path d="M29 34 Q31.5 36.5 34 34" stroke="#5A534B" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M38 34 Q40.5 36.5 43 34" stroke="#5A534B" strokeWidth="1.5" strokeLinecap="round" />
          {/* Tail */}
          <path
            d="M50 80 C60 80, 62 68, 56 64"
            stroke="#E5DCCE"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </svg>
      )
  }
}
