import React from "react"

export interface Asset3DProps {
  size?: number
  className?: string
}

/**
 * 🏆 Volumetric 3D Gold Trophy
 */
export const Trophy3D: React.FC<Asset3DProps> = ({
  size = 80,
  className = "",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ filter: "drop-shadow(0 14px 20px rgba(180, 110, 20, 0.28))" }}
  >
    <defs>
      <linearGradient id="goldCupGrad" x1="20%" y1="0%" x2="80%" y2="100%">
        <stop offset="0%" stopColor="#FFF9C4" />
        <stop offset="25%" stopColor="#FFD54F" />
        <stop offset="65%" stopColor="#FFA000" />
        <stop offset="100%" stopColor="#E65100" />
      </linearGradient>
      <linearGradient id="goldBaseGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#4E342E" />
        <stop offset="35%" stopColor="#6D4C41" />
        <stop offset="70%" stopColor="#8D6E63" />
        <stop offset="100%" stopColor="#3E2723" />
      </linearGradient>
      <linearGradient id="goldHandleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFE082" />
        <stop offset="50%" stopColor="#FFB300" />
        <stop offset="100%" stopColor="#FF8F00" />
      </linearGradient>
      <radialGradient id="goldShine" cx="35%" cy="30%" r="45%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
        <stop offset="40%" stopColor="#FFF59D" stopOpacity="0.3" />
        <stop offset="100%" stopColor="#FFD54F" stopOpacity="0" />
      </radialGradient>
    </defs>
    {/* Left Handle */}
    <path
      d="M36 40 C18 40 16 64 34 70 C36 70.8 38 67 38 64 C25 60 26 46 38 46 Z"
      fill="url(#goldHandleGrad)"
    />
    {/* Right Handle */}
    <path
      d="M84 40 C102 40 104 64 86 70 C84 70.8 82 67 82 64 C95 60 94 46 82 46 Z"
      fill="url(#goldHandleGrad)"
    />
    {/* Base Pedestal */}
    <rect
      x="42"
      y="96"
      width="36"
      height="14"
      rx="4"
      fill="url(#goldBaseGrad)"
    />
    <path d="M46 96 L48 88 L72 88 L74 96 Z" fill="#D7CCC8" opacity="0.3" />
    <rect x="46" y="86" width="28" height="6" rx="2" fill="url(#goldCupGrad)" />
    {/* Cup Stem */}
    <path d="M54 74 L54 86 L66 86 L66 74 Z" fill="url(#goldHandleGrad)" />
    {/* Main Trophy Bowl */}
    <path
      d="M32 30 C32 62 48 76 60 76 C72 76 88 62 88 30 Z"
      fill="url(#goldCupGrad)"
    />
    {/* Specular Highlight on Bowl */}
    <path
      d="M38 34 C38 58 48 68 56 70 C52 66 44 56 44 34 Z"
      fill="url(#goldShine)"
    />
    {/* Top Rim of Trophy */}
    <ellipse cx="60" cy="30" rx="28" ry="7" fill="#FFE082" />
    <ellipse cx="60" cy="30" rx="25" ry="5.5" fill="#FF8F00" />
    <ellipse cx="60" cy="29" rx="22" ry="4" fill="#FFA000" />
    {/* Star Crest on Trophy */}
    <path
      d="M60 44 L62.5 50.5 L69 51 L64 55.5 L65.5 62 L60 58.5 L54.5 62 L56 55.5 L51 51 L57.5 50.5 Z"
      fill="#FFF9C4"
      opacity="0.95"
    />
  </svg>
)

/**
 * 🥇 3D Gold Medal with Ribbon
 */
export const Medal3D: React.FC<Asset3DProps> = ({
  size = 70,
  className = "",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ filter: "drop-shadow(0 12px 18px rgba(180, 110, 20, 0.25))" }}
  >
    <defs>
      <linearGradient id="ribbonLeft" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#1E3A8A" />
        <stop offset="50%" stopColor="#2B5C92" />
        <stop offset="100%" stopColor="#1F456E" />
      </linearGradient>
      <linearGradient id="ribbonRight" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#DC2626" />
        <stop offset="50%" stopColor="#EF4444" />
        <stop offset="100%" stopColor="#B91C1C" />
      </linearGradient>
      <linearGradient id="medalGold" x1="20%" y1="10%" x2="80%" y2="90%">
        <stop offset="0%" stopColor="#FFF9C4" />
        <stop offset="30%" stopColor="#FFCA28" />
        <stop offset="70%" stopColor="#FFA000" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>
    </defs>
    {/* Ribbon Left */}
    <path d="M40 10 L30 52 L44 54 L50 20 Z" fill="url(#ribbonLeft)" />
    {/* Ribbon Right */}
    <path d="M60 10 L70 52 L56 54 L50 20 Z" fill="url(#ribbonRight)" />
    {/* Ribbon Ring */}
    <rect x="44" y="44" width="12" height="6" rx="2" fill="#FFA000" />
    {/* Outer Medallion */}
    <circle cx="50" cy="66" r="26" fill="url(#medalGold)" />
    {/* Inner Rim */}
    <circle
      cx="50"
      cy="66"
      r="21"
      fill="#FFA000"
      stroke="#FFE082"
      strokeWidth="1.5"
    />
    {/* Center Number 1 */}
    <path
      d="M48 57 L52 54 L54 54 L54 75 L50 75 L50 59 L48 60 Z"
      fill="#FFF9C4"
      stroke="#FFD54F"
      strokeWidth="0.5"
    />
    <rect x="44" y="73" width="14" height="3" rx="1.5" fill="#FFF9C4" />
    {/* Sparkle highlight */}
    <circle cx="38" cy="54" r="3.5" fill="#FFFFFF" opacity="0.7" />
  </svg>
)

/**
 * 🎓 3D Graduation Cap (Toga)
 */
export const GraduationCap3D: React.FC<Asset3DProps> = ({
  size = 80,
  className = "",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 110 110"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ filter: "drop-shadow(0 14px 22px rgba(20, 30, 60, 0.25))" }}
  >
    <defs>
      <linearGradient id="capTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#334155" />
        <stop offset="50%" stopColor="#1E293B" />
        <stop offset="100%" stopColor="#0F172A" />
      </linearGradient>
      <linearGradient id="capBrimGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#1E293B" />
        <stop offset="100%" stopColor="#020617" />
      </linearGradient>
      <linearGradient id="tasselGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="70%" stopColor="#EAB308" />
        <stop offset="100%" stopColor="#CA8A04" />
      </linearGradient>
    </defs>
    {/* Cap Skull Under-Brim */}
    <path
      d="M32 54 C32 54 32 74 55 78 C78 74 78 54 78 54 Z"
      fill="url(#capBrimGrad)"
    />
    {/* Mortarboard Diamond Top (Perspectival Isometric) */}
    <path
      d="M55 24 L100 44 L55 64 L10 44 Z"
      fill="url(#capTopGrad)"
      stroke="#475569"
      strokeWidth="1"
    />
    {/* Mortarboard Edge Thickness */}
    <path d="M10 44 L55 64 L55 68 L10 48 Z" fill="#0F172A" />
    <path d="M100 44 L55 64 L55 68 L100 48 Z" fill="#1E293B" />
    {/* Center Button */}
    <ellipse cx="55" cy="44" rx="4.5" ry="3" fill="url(#tasselGold)" />
    {/* Tassel Cord */}
    <path
      d="M55 44 C66 46 80 52 86 64 L87 78"
      stroke="url(#tasselGold)"
      strokeWidth="2.5"
      strokeLinecap="round"
      fill="none"
    />
    {/* Tassel Fringe */}
    <path d="M84 76 L90 76 L91 88 L83 88 Z" fill="url(#tasselGold)" />
  </svg>
)

/**
 * ⭐ 3D Golden Star (Faceted)
 */
export const Star3D: React.FC<Asset3DProps> = ({
  size = 60,
  className = "",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 80 80"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ filter: "drop-shadow(0 10px 16px rgba(230, 150, 20, 0.32))" }}
  >
    <defs>
      <linearGradient id="starLight" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFF9C4" />
        <stop offset="100%" stopColor="#FFD54F" />
      </linearGradient>
      <linearGradient id="starDark" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFB300" />
        <stop offset="100%" stopColor="#E65100" />
      </linearGradient>
      <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FDE047" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="40" cy="40" r="38" fill="url(#starGlow)" />
    {/* Center is at (40, 40) */}
    {/* Top Point */}
    <polygon points="40,40 40,8 49,28" fill="url(#starLight)" />
    <polygon points="40,40 40,8 31,28" fill="url(#starDark)" />
    {/* Top Right Point */}
    <polygon points="40,40 70,28 55,42" fill="url(#starLight)" />
    <polygon points="40,40 70,28 49,28" fill="url(#starDark)" />
    {/* Bottom Right Point */}
    <polygon points="40,40 58,70 40,54" fill="url(#starLight)" />
    <polygon points="40,40 58,70 55,42" fill="url(#starDark)" />
    {/* Bottom Left Point */}
    <polygon points="40,40 22,70 25,42" fill="url(#starLight)" />
    <polygon points="40,40 22,70 40,54" fill="url(#starDark)" />
    {/* Top Left Point */}
    <polygon points="40,40 10,28 31,28" fill="url(#starLight)" />
    <polygon points="40,40 10,28 25,42" fill="url(#starDark)" />
  </svg>
)

/**
 * 📜 3D Diploma / Certificate Scroll
 */
export const Diploma3D: React.FC<Asset3DProps> = ({
  size = 70,
  className = "",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 90 90"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ filter: "drop-shadow(0 12px 18px rgba(100, 70, 30, 0.22))" }}
  >
    <defs>
      <linearGradient id="scrollPaper" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFDE7" />
        <stop offset="50%" stopColor="#FFF9C4" />
        <stop offset="100%" stopColor="#FFE082" />
      </linearGradient>
      <linearGradient id="ribbonScroll" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#EF4444" />
        <stop offset="100%" stopColor="#B91C1C" />
      </linearGradient>
    </defs>
    {/* Rotated Diploma Cylinder */}
    <g transform="rotate(-25 45 45)">
      {/* Paper Cylinder Body */}
      <rect
        x="20"
        y="32"
        width="50"
        height="26"
        rx="4"
        fill="url(#scrollPaper)"
      />
      {/* Scroll Roll Left End */}
      <ellipse cx="20" cy="45" rx="5" ry="13" fill="#FFE082" />
      <ellipse cx="20" cy="45" rx="3.5" ry="9" fill="#FFB300" />
      {/* Scroll Roll Right End */}
      <ellipse cx="70" cy="45" rx="5" ry="13" fill="#FFF9C4" />
      {/* Ribbon Band in middle */}
      <rect x="42" y="32" width="7" height="26" fill="url(#ribbonScroll)" />
      {/* Wax / Ribbon Seal */}
      <circle cx="45.5" cy="45" r="7.5" fill="#DC2626" />
      <circle cx="45.5" cy="45" r="5" fill="#EF4444" />
      {/* Hanging Ribbon Tails */}
      <path d="M42 49 L36 65 L43 62 L48 64 L45 49 Z" fill="#B91C1C" />
    </g>
  </svg>
)

/**
 * 🌍 3D Earth / Globe
 */
export const Earth3D: React.FC<Asset3DProps> = ({
  size = 80,
  className = "",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ filter: "drop-shadow(0 14px 22px rgba(10, 80, 60, 0.28))" }}
  >
    <defs>
      <radialGradient id="oceanGrad" cx="35%" cy="30%" r="65%">
        <stop offset="0%" stopColor="#7DD3FC" />
        <stop offset="35%" stopColor="#0284C7" />
        <stop offset="80%" stopColor="#0369A1" />
        <stop offset="100%" stopColor="#075985" />
      </radialGradient>
      <linearGradient id="landGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#86EFAC" />
        <stop offset="50%" stopColor="#22C55E" />
        <stop offset="100%" stopColor="#15803D" />
      </linearGradient>
      <radialGradient id="globeAtmosphere" cx="50%" cy="50%" r="50%">
        <stop offset="80%" stopColor="#38BDF8" stopOpacity="0" />
        <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.45" />
      </radialGradient>
    </defs>
    {/* Ocean Ball */}
    <circle cx="50" cy="50" r="38" fill="url(#oceanGrad)" />
    {/* Continents (Curved 3D contours) */}
    <path
      d="M32 30 C35 24 45 22 52 28 C56 32 50 40 44 42 C38 44 30 36 32 30 Z"
      fill="url(#landGrad)"
    />
    <path
      d="M58 35 C66 32 74 38 76 46 C74 54 64 56 60 52 C56 46 52 38 58 35 Z"
      fill="url(#landGrad)"
    />
    <path
      d="M34 52 C42 50 46 58 48 68 C44 76 36 78 32 72 C30 64 28 56 34 52 Z"
      fill="url(#landGrad)"
    />
    <path
      d="M54 62 C62 60 70 66 68 76 C62 82 54 80 52 74 Z"
      fill="url(#landGrad)"
    />
    {/* Rim Atmosphere Glow */}
    <circle cx="50" cy="50" r="38" fill="url(#globeAtmosphere)" />
    {/* Specular Glint */}
    <ellipse
      cx="38"
      cy="32"
      rx="10"
      ry="6"
      transform="rotate(-30 38 32)"
      fill="#FFFFFF"
      opacity="0.35"
    />
  </svg>
)

/**
 * 🌱 3D Organic Sprout (Seedling)
/**
 * 📚 3D Academic Research Book / Jurnal Sains
 */
export const Book3D: React.FC<Asset3DProps> = ({
  size = 70,
  className = "",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ filter: "drop-shadow(0 12px 18px rgba(30, 60, 120, 0.22))" }}
  >
    <defs>
      <linearGradient id="bookCoverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3B82F6" />
        <stop offset="60%" stopColor="#1F456E" />
        <stop offset="100%" stopColor="#1E3A8A" />
      </linearGradient>
      <linearGradient id="bookPagesGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#F1F5F9" />
        <stop offset="100%" stopColor="#CBD5E1" />
      </linearGradient>
      <linearGradient id="bookGoldSpine" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>
    </defs>
    <g transform="rotate(-15 50 50)">
      {/* Back Cover */}
      <rect x="22" y="24" width="56" height="58" rx="5" fill="#1E3A8A" />
      {/* Paper Pages Block */}
      <rect
        x="26"
        y="22"
        width="50"
        height="54"
        rx="3"
        fill="url(#bookPagesGrad)"
      />
      {/* Page Lines Detail */}
      <line
        x1="74"
        y1="26"
        x2="74"
        y2="72"
        stroke="#94A3B8"
        strokeWidth="1"
        strokeDasharray="2 2"
      />
      {/* Front Cover */}
      <rect
        x="20"
        y="20"
        width="54"
        height="56"
        rx="5"
        fill="url(#bookCoverGrad)"
      />
      {/* Gold Crest on Cover */}
      <rect
        x="22"
        y="20"
        width="8"
        height="56"
        rx="2"
        fill="url(#bookGoldSpine)"
        opacity="0.6"
      />
      {/* Gold Star / Insignia on Front */}
      <polygon
        points="46,42 48,47 53,47.5 49.5,51 50.5,56 46,53 41.5,56 42.5,51 39,47.5 44,47"
        fill="#FDE047"
      />
      {/* Bookmark Ribbon */}
      <path d="M42 76 L42 88 L46 84 L50 88 L50 76 Z" fill="#EF4444" />
    </g>
  </svg>
)

/**
 * 🎯 3D Bullseye Target (Prestasi & Capaian)
 */
export const Target3D: React.FC<Asset3DProps> = ({
  size = 68,
  className = "",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ filter: "drop-shadow(0 12px 18px rgba(30, 80, 160, 0.22))" }}
  >
    <defs>
      <linearGradient id="targetOuter" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#60A5FA" />
        <stop offset="100%" stopColor="#1E40AF" />
      </linearGradient>
      <linearGradient id="targetGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#EA580C" />
      </linearGradient>
    </defs>
    {/* Outer 3D Disk */}
    <circle cx="50" cy="50" r="38" fill="url(#targetOuter)" />
    {/* Inner White Ring */}
    <circle cx="50" cy="50" r="28" fill="#F8FAFC" />
    {/* Inner Soft Blue Ring */}
    <circle cx="50" cy="50" r="19" fill="#3B82F6" />
    {/* Center Bullseye Gold */}
    <circle cx="50" cy="50" r="10" fill="url(#targetGold)" />
    <circle cx="47" cy="47" r="3" fill="#FFFFFF" opacity="0.8" />
  </svg>
)

/**
 * ✨ 3D Sparkle Star
 */
export const Sparkle3D: React.FC<Asset3DProps> = ({
  size = 42,
  className = "",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 60 60"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ filter: "drop-shadow(0 6px 12px rgba(59, 130, 246, 0.3))" }}
  >
    <defs>
      <radialGradient id="sparkleGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="sparkleCore" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="50%" stopColor="#60A5FA" />
        <stop offset="100%" stopColor="#2B5C92" />
      </linearGradient>
    </defs>
    <circle cx="30" cy="30" r="28" fill="url(#sparkleGlow)" />
    <path
      d="M30 6 C30 18 36 24 48 24 C36 24 30 30 30 42 C30 30 24 24 12 24 C24 24 30 18 30 6 Z"
      fill="url(#sparkleCore)"
    />
  </svg>
)
