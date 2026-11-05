import React from "react"
import { Outlet, useLocation, useNavigate } from "react-router-dom"
import { useApp } from "../context/AppContext"
import { GlassHeader } from "../components/common/GlassHeader"
import { AksiFooter } from "../components/common/AksiFooter"
import { Sidebar } from "../components/common/Sidebar"
import { AuthModal } from "../components/common/AuthModal"
import { Page } from "../types"
import { PAGE_TO_ROUTE, ROUTE_TO_PAGE, ROUTES } from "./paths"

export const RootLayout: React.FC = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const {
    role,
    setRole,
    loggedIn,
    mobileNav,
    setMobileNav,
    loginOpen,
    setLoginOpen,
    authMode,
    setAuthMode,
    loginRole,
    setLoginRole,
    logout,
  } = useApp()

  const currentPage = ROUTE_TO_PAGE[location.pathname] || "notFound"
  const isHome = location.pathname === ROUTES.HOME
  const normalizedPath = location.pathname.toLowerCase().replace(/\/+$/, "") || "/"
  const isForbidden = role !== "admin" && (
    normalizedPath === ROUTES.ADMIN || normalizedPath.startsWith(`${ROUTES.ADMIN}/`) || normalizedPath === ROUTES.STATISTICS
  )

  const handleNavigate = (p: Page) => {
    const target = PAGE_TO_ROUTE[p] || ROUTES.HOME
    navigate(target)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleLogout = () => {
    logout()
    navigate(ROUTES.HOME)
  }

  return (
    <div
      className={`app-shell ${
        currentPage === "notFound" || isForbidden ? "not-found-layout" : ""
      }`}
    >
      {/* Sidebar Drawer */}
      <Sidebar
        page={currentPage}
        setPage={handleNavigate}
        open={mobileNav}
        close={() => setMobileNav(false)}
        loggedIn={loggedIn}
        role={role}
        onLogin={() => {
          setAuthMode("login")
          setLoginOpen(true)
        }}
        onRegister={() => {
          setAuthMode("register")
          setLoginRole("student")
          setLoginOpen(true)
        }}
      />
      {mobileNav && (
        <button
          className="overlay"
          onClick={() => setMobileNav(false)}
          aria-label="Tutup menu"
        />
      )}

      <div className="main-shell">
        {/* Floating Glass Header */}
        <GlassHeader
          onMenu={() => setMobileNav(true)}
          loggedIn={loggedIn}
          role={role}
          onLogin={() => {
            setAuthMode("login")
            setLoginOpen(true)
          }}
          onRegister={() => {
            setAuthMode("register")
            setLoginRole("student")
            setLoginOpen(true)
          }}
          onLogout={handleLogout}
          setPage={handleNavigate}
          currentPage={currentPage}
        />

        {/* Main Content Area with Smooth Feature Transition */}
        {isHome || currentPage === "notFound" || isForbidden ? (
          <div key={location.pathname} className="page-transition-wrap">
            <Outlet />
          </div>
        ) : (
          <main key={location.pathname} className="page-transition-wrap">
            <Outlet />
          </main>
        )}

        {/* Structured Multi-Column Aksi Footer */}
        <AksiFooter setPage={handleNavigate} />
      </div>

      {/* Auth / Login Modal */}
      <AuthModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        authMode={authMode}
        setAuthMode={setAuthMode}
        loginRole={loginRole}
        setLoginRole={setLoginRole}
        onSuccess={(selectedRole) => {
          setRole(selectedRole)
          if (selectedRole === "admin") {
            navigate(ROUTES.ADMIN)
          } else {
            navigate(ROUTES.HOME)
          }
        }}
      />
    </div>
  )
}

export default RootLayout
