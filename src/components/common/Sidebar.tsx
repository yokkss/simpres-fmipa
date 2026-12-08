import React from "react"
import Icon from "../ui/Icon"
import { Page, Role, IconName } from "../../types"
import { useApp } from "../../context/AppContext"

interface NavItem {
  id: Page
  label: string
  icon: IconName
}

const navItems: NavItem[] = [
  { id: "dashboard", label: "Beranda", icon: "grid" },
  { id: "competitions", label: "Informasi Lomba", icon: "calendar" },
  { id: "news", label: "Berita Prestasi", icon: "news" },
  { id: "admin", label: "Verifikasi", icon: "check" },
  { id: "statistics", label: "Statistik SIMPRES", icon: "award" },
  { id: "submitCompetition", label: "Ajukan Informasi Lomba", icon: "plus" },
  { id: "submit", label: "Ajukan Prestasi", icon: "plus" },
  { id: "portfolio", label: "Portofolio Saya", icon: "award" },
  { id: "settings", label: "Pengaturan", icon: "settings" },
]

export interface SidebarProps {
  page: Page
  setPage: (p: Page) => void
  open: boolean
  close: () => void
  loggedIn: boolean
  role: Role
  onLogin: () => void
  onRegister?: () => void
}

export const Sidebar: React.FC<SidebarProps> = ({
  page,
  setPage,
  open,
  close,
  loggedIn,
  role,
  onLogin,
  onRegister,
}) => {
  const { reviews, competitionSubmissions, isSuperAdmin } = useApp()
  const pendingAchievements = reviews.filter((i) => i.status === "Menunggu").length
  const pendingCompetitions = competitionSubmissions.filter((i) => i.status === "pending").length

  return (
    <aside className={`sidebar ${open ? "open" : ""}`}>
      <div
        className="brand"
        onClick={() => {
          setPage("dashboard")
          close()
        }}
        style={{ cursor: "pointer" }}
      >
        <img
          src="/logo.png"
          alt="Logo SIMPRES FMIPA"
          className="brand-logo-img"
        />
        <div>
          <strong>SIMPRES</strong>
          <small>FMIPA • Universitas Udayana</small>
        </div>
        <button
          className="sidebar-close"
          onClick={(e) => {
            e.stopPropagation()
            close()
          }}
          aria-label="Tutup"
        >
          <Icon name="close" />
        </button>
      </div>
      <nav>
        {role === "admin" ? (
          <>
            <button
              className={page === "dashboard" ? "active" : ""}
              onClick={() => {
                setPage("dashboard")
                close()
              }}
            >
              <Icon name="grid" />
              <span>Beranda Utama</span>
            </button>
            <button
              className={page === "admin" ? "active" : ""}
              onClick={() => {
                setPage("admin")
                close()
              }}
            >
              <Icon name="check" />
              <span>Verifikasi Prestasi</span>
              {pendingAchievements > 0 && (
                <span className="sidebar-nav-badge">
                  {pendingAchievements}
                </span>
              )}
            </button>
            <button
              className={page === "adminCompetitions" ? "active" : ""}
              onClick={() => {
                setPage("adminCompetitions")
                close()
              }}
            >
              <Icon name="calendar" />
              <span>Verifikasi Pengajuan Lomba</span>
              {pendingCompetitions > 0 && (
                <span className="sidebar-nav-badge warning">
                  {pendingCompetitions}
                </span>
              )}
            </button>
            {isSuperAdmin && (
              <>
            <button
              className={page === "statistics" ? "active" : ""}
              onClick={() => {
                setPage("statistics")
                close()
              }}
            >
              <Icon name="award" />
              <span>Statistik SIMPRES (Publik)</span>
            </button>
            <button
              className={page === "adminAnalytics" ? "active" : ""}
              onClick={() => {
                setPage("adminAnalytics")
                close()
              }}
            >
              <Icon name="sparkle" />
              <span>Analitik Internal Admin</span>
            </button>
            <button
              className={page === "adminUsers" ? "active" : ""}
              onClick={() => {
                setPage("adminUsers")
                close()
              }}
            >
              <Icon name="user" />
              <span>Kelola Pengguna & Role</span>
            </button>
              </>
            )}
          </>
        ) : (
          navItems
            .filter(
              (item) =>
                !["admin", "statistics"].includes(item.id) &&
                (loggedIn ||
                  !["submit", "portfolio", "settings"].includes(item.id)),
            )
            .map((item) => (
              <button
                key={item.id}
                className={page === item.id ? "active" : ""}
                onClick={() => {
                  setPage(item.id)
                  close()
                }}
              >
                <Icon name={item.icon} />
                <span>{item.label}</span>
              </button>
            ))
        )}
      </nav>
      {!loggedIn && (
        <div className="guest-sidebar">
          <span>
            <Icon name="user" size={18} />
          </span>
          <b>Mode Pengunjung</b>
          <p>
            Masuk untuk mengajukan prestasi dan mengelola portofolio digital.
          </p>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              marginTop: "12px",
              width: "100%",
            }}
          >
            <button
              onClick={() => {
                onLogin()
                close()
              }}
              style={{ width: "100%" }}
            >
              Masuk ke Akun
            </button>
            <button
              onClick={() => {
                ;(onRegister || onLogin)()
                close()
              }}
              style={{
                width: "100%",
                background: "#f0f5f9",
                color: "#2B5C92",
                border: "1px solid #B3CDE0",
                borderRadius: "10px",
                padding: "8px 12px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Daftar Mahasiswa
            </button>
          </div>
        </div>
      )}
      <div className="sidebar-help">
        <span className="help-icon">?</span>
        <b>Butuh bantuan?</b>
        <p>Hubungi admin kemahasiswaan FMIPA Universitas Udayana.</p>
        <button
          onClick={() =>
            alert("Hubungi Helpdesk FMIPA di kemahasiswaan.fmipa@unud.ac.id")
          }
        >
          Hubungi Admin
        </button>
      </div>
      <div className="sidebar-footer">
        SIMPRES FMIPA <span>v1.0</span>
      </div>
    </aside>
  )
}

export default Sidebar
