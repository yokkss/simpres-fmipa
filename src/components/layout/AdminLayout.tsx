import React, { ReactNode } from "react"

export interface AdminLayoutProps {
  children?: ReactNode
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  return (
    <div className="admin-layout-shell">
      {/* Skeleton Header Admin */}
      <header className="admin-header">
        <div className="admin-header-inner">
          <div className="header-brand">
            <strong>SIMPRES FMIPA</strong>
            <small>Portal Administrator</small>
          </div>
        </div>
      </header>

      <div className="admin-body-wrapper">
        {/* Skeleton Sidebar Admin */}
        <aside className="admin-sidebar" aria-label="Navigasi Administrator">
          <nav className="admin-nav-menu">
            {/* Nav links will be attached in routing phase */}
          </nav>
        </aside>

        {/* Content Area */}
        <main className="admin-content-area">{children}</main>
      </div>
    </div>
  )
}

export default AdminLayout
