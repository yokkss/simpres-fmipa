import React, { useState, useRef, useEffect } from "react"
import { Page, Role } from "../../types"
import { useApp } from "../../context/AppContext"
import { getCompetitionStatus, parseCompetitionDeadline } from "../../services/competitionDates"

interface GlassHeaderProps {
  onMenu: () => void
  loggedIn: boolean
  role: Role
  onLogin: () => void
  onRegister?: () => void
  onLogout: () => void
  setPage: (p: Page) => void
  currentPage: Page
}

export const GlassHeader: React.FC<GlassHeaderProps> = ({
  onMenu,
  loggedIn,
  role,
  onLogin,
  onRegister,
  onLogout,
  setPage,
  currentPage,
}) => {
  const { reviews, competitionSubmissions, competitionsList, currentUser, avatarUrl, isSuperAdmin } = useApp()
  const pendingAchievements = reviews.filter((i) => i.status === "Menunggu").length
  const pendingCompetitions = competitionSubmissions.filter((i) => i.status === "pending").length

  const preferences = currentUser?.notifications
  const now = Date.now()
  const day = 86400000
  const alerts: { id: string; title: string; text: string; page: Page }[] = []
  if (role === "student" && preferences) {
    if (preferences.notify_reviews) {
      for (const review of reviews.filter((item) => item.status !== "Menunggu").slice(0, 5)) {
        alerts.push({ id: String(review.id), title: `Prestasi ${review.status.toLowerCase()}`,
          text: review.title, page: "portfolio" })
      }
    }
    const competitions = competitionsList.filter((item) => getCompetitionStatus(item, now) === "active")
    if (preferences.notify_deadlines) {
      const upcoming = competitions.filter((item) => {
        const deadline = parseCompetitionDeadline(item.deadlineAt || item.deadline)
        return deadline !== null && deadline - now <= 3 * day
      }).slice(0, 5)
      for (const item of upcoming) alerts.push({
        id: `deadline-${item.id}`, title: "Batas pendaftaran mendekat", text: `${item.title} · ${item.deadline}`, page: "competitions",
      })
    }
    if (preferences.notify_competitions) {
      const recent = competitions.filter((item) => item.publishedAt && Date.parse(item.publishedAt) >= now - 7 * day)
        .sort((a, b) => Date.parse(b.publishedAt!) - Date.parse(a.publishedAt!)).slice(0, 5)
      for (const item of recent) alerts.push({ id: `new-${item.id}`, title: "Lomba baru", text: item.title, page: "competitions" })
    }
  } else if (role === "admin") {
    if (pendingAchievements) alerts.push({ id: "reviews", title: "Verifikasi prestasi", text: `${pendingAchievements} pengajuan menunggu`, page: "admin" })
    if (pendingCompetitions) alerts.push({ id: "competitions", title: "Pengajuan lomba", text: `${pendingCompetitions} pengajuan menunggu`, page: "adminCompetitions" })
  }

  const avatarInitials = currentUser?.name
    ? currentUser.name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0].toUpperCase())
        .join("")
    : role === "admin"
      ? "AD"
      : "MH"

  const displayName =
    currentUser?.name || (role === "admin" ? (isSuperAdmin ? "Admin FMIPA" : "Staf FMIPA") : "Mahasiswa FMIPA")

  const [profileOpen, setProfileOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const notifRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)
  const navRef = useRef<HTMLElement>(null)

  // Animated sliding indicator pill state
  const [mounted, setMounted] = useState(false)
  const [indicatorStyle, setIndicatorStyle] = useState<{
    left: number
    width: number
    opacity: number
  }>({ left: 0, width: 0, opacity: 0 })

  // Measure and track active navigation pill smoothly
  useEffect(() => {
    const updateIndicator = () => {
      if (!navRef.current) return
      const activeBtn = navRef.current.querySelector<HTMLButtonElement>(
        ".glass-nav-item.active"
      )
      if (activeBtn) {
        setIndicatorStyle({
          left: activeBtn.offsetLeft,
          width: activeBtn.offsetWidth,
          opacity: 1,
        })
      } else {
        setIndicatorStyle((prev) => ({ ...prev, opacity: 0 }))
      }
    }

    updateIndicator()
    const timer = setTimeout(() => {
      updateIndicator()
      setMounted(true)
    }, 40)

    window.addEventListener("resize", updateIndicator)
    return () => {
      clearTimeout(timer)
      window.removeEventListener("resize", updateIndicator)
    }
  }, [currentPage, role, pendingAchievements, pendingCompetitions])

  // Close popovers on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false)
      }
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <header className="glass-header-wrapper">
      <div className={`glass-header-bar${role === "admin" ? " glass-header-bar--admin" : ""}`}>
        {/* Brand Logo & Name */}
        <div
          className="glass-brand-area"
          onClick={() => setPage("dashboard")}
          role="button"
          tabIndex={0}
        >
          <img
            src="/logo.png"
            alt="Logo SIMPRES FMIPA"
            className="glass-logo-img"
          />
          <div className="glass-brand-text">
            <span className="glass-brand-title">SIMPRES FMIPA</span>
            <span className="glass-brand-subtitle">Universitas Udayana</span>
          </div>
        </div>

        {/* Center Nav Pills with Dynamic Gliding Indicator */}
        <nav
          className="glass-nav-center"
          aria-label="Menu Utama"
          ref={navRef}
        >
          {/* Animated Sliding Pill Indicator */}
          <span
            className={`glass-nav-indicator ${mounted ? "is-animated" : ""}`}
            style={{
              transform: `translate3d(${indicatorStyle.left}px, 0, 0)`,
              width: `${indicatorStyle.width}px`,
              opacity: indicatorStyle.opacity,
            }}
            aria-hidden="true"
          />
          <button
            type="button"
            className={`glass-nav-item ${
              currentPage === "dashboard" ? "active" : ""
            }`}
            onClick={() => setPage("dashboard")}
          >
            Beranda
          </button>
          <button
            type="button"
            className={`glass-nav-item ${
              currentPage === "competitions" ? "active" : ""
            }`}
            onClick={() => setPage("competitions")}
          >
            Informasi Lomba
          </button>
          <button
            type="button"
            className={`glass-nav-item ${
              currentPage === "news" ? "active" : ""
            }`}
            onClick={() => setPage("news")}
          >
            Berita Prestasi
          </button>

          {role === "student" && (
            <>
              <button
                type="button"
                className={`glass-nav-item ${
                  currentPage === "submit" ? "active" : ""
                }`}
                onClick={() => setPage("submit")}
              >
                Ajukan Prestasi
              </button>
              <button
                type="button"
                className={`glass-nav-item ${
                  currentPage === "portfolio" ? "active" : ""
                }`}
                onClick={() => setPage("portfolio")}
              >
                Portofolio
              </button>
            </>
          )}

          {role === "admin" && (
            <>
              <button
                type="button"
                className={`glass-nav-item ${
                  currentPage === "admin" ? "active" : ""
                }`}
                onClick={() => setPage("admin")}
                title="Verifikasi Prestasi Mahasiswa & Publikasi Berita"
              >
                <span>Verifikasi Prestasi</span>
                {pendingAchievements > 0 && (
                  <span className="glass-nav-badge-count">
                    {pendingAchievements}
                  </span>
                )}
              </button>
              <button
                type="button"
                className={`glass-nav-item ${
                  currentPage === "adminCompetitions" ? "active" : ""
                }`}
                onClick={() => setPage("adminCompetitions")}
                title="Verifikasi Pengajuan Lomba & Pengelolaan Publikasi"
              >
                <span>Pengajuan Lomba</span>
                {pendingCompetitions > 0 && (
                  <span className="glass-nav-badge-count warning">
                    {pendingCompetitions}
                  </span>
                )}
              </button>
              {isSuperAdmin && (
              <button
                type="button"
                className={`glass-nav-item ${
                  currentPage === "statistics" ? "active" : ""
                }`}
                onClick={() => setPage("statistics")}
              >
                Statistik SIMPRES
              </button>
              )}
            </>
          )}
        </nav>

        {/* Right Action Buttons */}
        <div className="glass-actions-right">
          {loggedIn ? (
            <div className="flex items-center gap-2.5">
              {/* Notifications Container */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  className={`glass-icon-btn ${
                    notificationsOpen ? "active" : ""
                  }`}
                  onClick={() => {
                    setNotificationsOpen(!notificationsOpen)
                    setProfileOpen(false)
                  }}
                  aria-label="Notifikasi"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                  {alerts.length > 0 && <span className="glass-notif-dot" />}
                </button>

                {notificationsOpen && (
                  <div className="popover notification-popover">
                    <div className="popover-title">
                      <b>Notifikasi</b>
                      {alerts.length > 0 && <span className="notif-badge">{alerts.length}</span>}
                    </div>
                    <div className="notification-list-scroll">
                      {alerts.length === 0 && <p className="px-3 py-2">Belum ada notifikasi.</p>}
                      {alerts.map((alert) => (
                        <button type="button" className="notification-item w-full text-left" key={alert.id}
                          onClick={() => { setNotificationsOpen(false); setPage(alert.page) }}>
                          <div><b>{alert.title}</b><small>{alert.text}</small></div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Container */}
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  className={`glass-profile-pill ${
                    profileOpen ? "active" : ""
                  }`}
                  onClick={() => {
                    setProfileOpen(!profileOpen)
                    setNotificationsOpen(false)
                  }}
                  aria-label="Menu akun profil"
                >
                  <span className="glass-avatar">
                    {avatarUrl ? <img src={avatarUrl} alt="" className="profile-avatar-image" /> : avatarInitials}
                  </span>
                  <span className="glass-profile-name">
                    {displayName}
                  </span>
                  <span
                    className={`glass-chevron ${profileOpen ? "rotate" : ""}`}
                  >
                    ▾
                  </span>
                </button>

                {profileOpen && (
                  <div className="popover profile-popover">
                    <div className="profile-popover-header">
                      <b>{displayName}</b>
                      <small>
                        {role === "admin"
                          ? `${isSuperAdmin ? "Super Admin" : "Staf"} · ${currentUser?.email || "FMIPA"}`
                          : currentUser?.nim ? `NIM: ${currentUser.nim}` : (currentUser?.email || "Mahasiswa FMIPA")}
                      </small>
                    </div>
                    <div className="profile-popover-divider" />
                    <button
                      type="button"
                      onClick={() => {
                        setPage(role === "admin" ? "admin" : "portfolio")
                        setProfileOpen(false)
                      }}
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="8" r="5" />
                        <path d="m8.5 12-1 9 4.5-2.5 4.5 2.5-1-9" />
                      </svg>
                      <span>
                        {role === "admin"
                          ? "Verifikasi Prestasi"
                          : "Portofolio Saya"}
                      </span>
                    </button>
                    {role === "admin" && (
                      <button
                        type="button"
                        onClick={() => {
                          setPage("adminCompetitions")
                          setProfileOpen(false)
                        }}
                      >
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                          <line x1="16" x2="16" y1="2" y2="6" />
                          <line x1="8" x2="8" y1="2" y2="6" />
                          <line x1="3" x2="21" y1="10" y2="10" />
                        </svg>
                        <span>Pengajuan Lomba</span>
                      </button>
                    )}
                    {isSuperAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          setPage("adminUsers")
                          setProfileOpen(false)
                        }}
                      >
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>
                        <span>Kelola Pengguna</span>
                      </button>
                    )}
                    {/* Pengaturan Akun is a student-only page (route /pengaturan). */}
                    {role === "student" && (
                    <button
                      type="button"
                      onClick={() => {
                        setPage("settings")
                        setProfileOpen(false)
                      }}
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.56V21h-4v-.08A1.7 1.7 0 0 0 9 19.37a1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.63 15 1.7 1.7 0 0 0 3.08 14H3v-4h.08A1.7 1.7 0 0 0 4.63 9a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 9 4.63h.01A1.7 1.7 0 0 0 10 3.08V3h4v.08A1.7 1.7 0 0 0 15 4.63a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.37 9v.01A1.7 1.7 0 0 0 20.92 10H21v4h-.08A1.7 1.7 0 0 0 19.4 15Z" />
                      </svg>
                      <span>Pengaturan Akun</span>
                    </button>
                    )}
                    <div className="profile-popover-divider" />
                    <button
                      type="button"
                      className="danger"
                      onClick={() => {
                        onLogout()
                        setProfileOpen(false)
                      }}
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" y1="12" x2="9" y2="12" />
                      </svg>
                      <span>Keluar (Logout)</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                className="glass-btn-login"
                onClick={onLogin}
              >
                Login
              </button>
              <button
                type="button"
                className="glass-btn-register"
                onClick={onRegister || onLogin}
              >
                Register
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            className="glass-mobile-toggle"
            onClick={onMenu}
            aria-label="Buka menu navigasi"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  )
}
