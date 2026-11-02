import React from "react"
import {
  Trophy3D,
  Medal3D,
  GraduationCap3D,
  Star3D,
  Diploma3D,
  Earth3D,
  Book3D,
  Target3D,
  Sparkle3D,
} from "./Floating3DAssets"

interface AksiHeroProps {
  onActionSubmitCompetition?: () => void
  onActionPrimary: () => void
  onActionSecondary: () => void
  submitCompetitionLabel?: string
  primaryLabel?: string
  secondaryLabel?: string
}

export const AksiHero: React.FC<AksiHeroProps> = ({
  onActionSubmitCompetition,
  onActionPrimary,
  onActionSecondary,
  submitCompetitionLabel = "Ajukan Informasi Lomba",
  primaryLabel = "Ajukan Prestasi",
  secondaryLabel = "Jelajahi Lomba",
}) => {
  return (
    <section className="aksi-hero-container">
      {/* Seamless Organic Wavy Contours Background (Soft Blue) */}
      <div className="aksi-hero-bg-contours" aria-hidden="true">
        <svg
          viewBox="0 0 1440 760"
          preserveAspectRatio="none"
          className="aksi-topo-svg"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient
              id="topoBlueStroke"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#B3CDE0" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#93c5fd" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#B3CDE0" stopOpacity="0.85" />
            </linearGradient>
            <radialGradient id="topoBlueGlow" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#f0f7ff" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#f8fafd" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft background fill */}
          <rect width="1440" height="760" fill="url(#topoBlueGlow)" />

          {/* Organic flowing contour lines shifted gracefully down below navbar */}
          <g transform="translate(0, 60)">
            <path
              d="M-40,120 C180,80 320,240 540,180 C760,120 920,260 1140,200 C1320,150 1420,220 1500,180"
              fill="none"
              stroke="url(#topoBlueStroke)"
              strokeWidth="32"
              strokeLinecap="round"
              opacity="0.55"
            />
            <path
              d="M-20,260 C220,200 360,420 620,340 C880,260 1020,440 1260,360 C1380,320 1460,390 1520,350"
              fill="none"
              stroke="url(#topoBlueStroke)"
              strokeWidth="42"
              strokeLinecap="round"
              opacity="0.5"
            />
            <path
              d="M-60,440 C140,360 280,580 560,520 C840,460 980,620 1240,560 C1380,520 1480,590 1520,570"
              fill="none"
              stroke="url(#topoBlueStroke)"
              strokeWidth="46"
              strokeLinecap="round"
              opacity="0.45"
            />
            <path
              d="M-30,620 C200,540 380,720 680,660 C960,600 1120,740 1360,680 C1440,660 1490,700 1530,690"
              fill="none"
              stroke="url(#topoBlueStroke)"
              strokeWidth="34"
              strokeLinecap="round"
              opacity="0.38"
            />
            {/* Echo inner fluid waves */}
            <path
              d="M100,-20 C260,140 420,60 620,180 C820,300 1000,160 1200,280 C1340,360 1420,260 1520,310"
              fill="none"
              stroke="#B3CDE0"
              strokeWidth="22"
              strokeLinecap="round"
              opacity="0.35"
            />
          </g>
        </svg>
      </div>

      {/* 4-Way Smooth Gradient Fade Overlays (Atas, Bawah, Kiri, Kanan) */}
      <div className="aksi-hero-fade-top" aria-hidden="true" />
      <div className="aksi-hero-fade-bottom" aria-hidden="true" />
      <div className="aksi-hero-fade-left" aria-hidden="true" />
      <div className="aksi-hero-fade-right" aria-hidden="true" />

      {/* Floating 3D Elements (Prestasi & Akademik ONLY - No leaves/sprouts) */}
      <div className="floating-assets-layer" aria-hidden="true">
        {/* Top-Left: 3D Gold Trophy */}
        <div className="floating-asset asset-trophy">
          <Trophy3D size={88} />
        </div>

        {/* Mid-Left: 3D Golden Star */}
        <div className="floating-asset asset-star">
          <Star3D size={64} />
        </div>

        {/* Bottom-Left: 3D Graduation Cap */}
        <div className="floating-asset asset-cap">
          <GraduationCap3D size={86} />
        </div>

        {/* Far-Left Sparkle */}
        <div className="floating-asset asset-sparkle-left">
          <Sparkle3D size={38} />
        </div>

        {/* Top-Right: 3D Diploma / Scroll */}
        <div className="floating-asset asset-diploma">
          <Diploma3D size={78} />
        </div>

        {/* Mid-Right: 3D Award Medal */}
        <div className="floating-asset asset-medal">
          <Medal3D size={72} />
        </div>

        {/* Mid-Right Inner: 3D Academic Research Book */}
        <div className="floating-asset asset-book">
          <Book3D size={68} />
        </div>

        {/* Bottom-Right: 3D Earth Globe */}
        <div className="floating-asset asset-earth">
          <Earth3D size={94} />
        </div>

        {/* Bottom-Left Inner: 3D Target Prestasi */}
        <div className="floating-asset asset-target">
          <Target3D size={64} />
        </div>

        {/* Top-Center Sparkle */}
        <div className="floating-asset asset-sparkle-center">
          <Sparkle3D size={32} />
        </div>
      </div>

      {/* Center Hero Content */}
      <div className="aksi-hero-content">
        {/* Main Punchline Typography */}
        <h1 className="aksi-hero-headline">Ukir. Raih. Rayakan.</h1>

        {/* Subtitle Paragraph */}
        <p className="aksi-hero-subtitle">
          Catat rekam jejak prestasimu, perluas jaringan kompetisi, dan raih
          rekognisi akademik bersama ekosistem kemahasiswaan FMIPA Universitas
          Udayana.
        </p>

        {/* Trio Pill CTA Buttons */}
        <div className="aksi-hero-buttons">
          {onActionSubmitCompetition && (
            <button
              type="button"
              className="aksi-btn-secondary"
              onClick={onActionSubmitCompetition}
            >
              <span>{submitCompetitionLabel}</span>
            </button>
          )}

          <button
            type="button"
            className="aksi-btn-primary"
            onClick={onActionPrimary}
          >
            <span className="btn-icon">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
            </span>
            <span>{primaryLabel}</span>
          </button>

          <button
            type="button"
            className="aksi-btn-secondary"
            onClick={onActionSecondary}
          >
            <span>{secondaryLabel}</span>
          </button>
        </div>
      </div>
    </section>
  )
}
