import React, { ReactNode } from "react"

export interface MahasiswaLayoutProps {
  children?: ReactNode
}

export const MahasiswaLayout: React.FC<MahasiswaLayoutProps> = ({
  children,
}) => {
  return (
    <div className="mahasiswa-layout-shell">
      {/* Skeleton Header Mahasiswa */}
      <header className="mahasiswa-header">
        <div className="mahasiswa-header-inner">
          <div className="header-brand">
            <strong>SIMPRES FMIPA</strong>
            <small>Portal Mahasiswa</small>
          </div>
        </div>
      </header>

      <div className="mahasiswa-body-wrapper">
        {/* Skeleton Sidebar Mahasiswa */}
        <aside className="mahasiswa-sidebar" aria-label="Navigasi Mahasiswa">
          <nav className="mahasiswa-nav-menu">
            {/* Nav links will be attached in routing phase */}
          </nav>
        </aside>

        {/* Content Area */}
        <main className="mahasiswa-content-area">{children}</main>
      </div>
    </div>
  )
}

export default MahasiswaLayout
