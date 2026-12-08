import React, { useEffect, useState } from "react"
import { Outlet, useLocation, useNavigate } from "react-router-dom"
import { useApp } from "../context/AppContext"
import { GlassHeader } from "../components/common/GlassHeader"
import { AksiFooter } from "../components/common/AksiFooter"
import { Sidebar } from "../components/common/Sidebar"
import { AuthModal } from "../components/common/AuthModal"
import { LogoutConfirmModal } from "../components/common/LogoutConfirmModal"
import { ResetPasswordModal } from "../components/common/ResetPasswordModal"
import { Page } from "../types"
import { PAGE_TO_ROUTE, ROUTE_TO_PAGE, ROUTES } from "./paths"

export const RootLayout: React.FC = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const {
    role,
    isSuperAdmin,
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
  const isForbidden = (role !== "admin" && (
    normalizedPath === ROUTES.ADMIN || normalizedPath.startsWith(`${ROUTES.ADMIN}/`)
  )) || (!isSuperAdmin && (
    normalizedPath === ROUTES.STATISTICS || normalizedPath === ROUTES.ADMIN_ANALYTICS || normalizedPath === ROUTES.ADMIN_USERS
  ))

  const handleNavigate = (p: Page) => {
    const target = PAGE_TO_ROUTE[p] || ROUTES.HOME
    navigate(target)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false)

  // After sign-in, wait for the role read from the database instead of
  // trusting the tab the user picked in the login form.
  const [redirectAfterLogin, setRedirectAfterLogin] = useState(false)
  useEffect(() => {
    if (!redirectAfterLogin || !role) return
    setRedirectAfterLogin(false)
    navigate(role === "admin" ? ROUTES.ADMIN : ROUTES.HOME)
  }, [redirectAfterLogin, role, navigate])

  const confirmLogout = () => {
    setLogoutConfirmOpen(false)
    logout()
    navigate(ROUTES.HOME, { replace: true })
    window.scrollTo({ top: 0, behavior: "smooth" })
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
          onLogout={() => setLogoutConfirmOpen(true)}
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

      <LogoutConfirmModal
        isOpen={logoutConfirmOpen}
        onCancel={() => setLogoutConfirmOpen(false)}
        onConfirm={confirmLogout}
      />

      {/* Auth / Login Modal */}
      <AuthModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        authMode={authMode}
        setAuthMode={setAuthMode}
        loginRole={loginRole}
        setLoginRole={setLoginRole}
        onSuccess={() => setRedirectAfterLogin(true)}
      />

      {/* Opens after a "Lupa kata sandi" email link */}
      <ResetPasswordModal />
    </div>
  )
}

export default RootLayout
