import React, { ReactNode } from "react"
import { GlassHeader } from "../common/GlassHeader"
import { AksiFooter } from "../common/AksiFooter"

export interface PublicLayoutProps {
  children?: ReactNode
  onMenu?: () => void
  loggedIn?: boolean
  role?: "student" | "admin" | null
  onLogin?: () => void
  onRegister?: () => void
  onLogout?: () => void
  setPage?: (p: any) => void
  currentPage?: any
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({
  children,
  onMenu = () => {},
  loggedIn = false,
  role = null,
  onLogin = () => {},
  onRegister,
  onLogout = () => {},
  setPage = () => {},
  currentPage = "dashboard",
}) => {
  return (
    <div className="main-shell">
      <GlassHeader
        onMenu={onMenu}
        loggedIn={loggedIn}
        role={role}
        onLogin={onLogin}
        onRegister={onRegister}
        onLogout={onLogout}
        setPage={setPage}
        currentPage={currentPage}
      />
      {children}
      <AksiFooter setPage={setPage} />
    </div>
  )
}

export default PublicLayout
