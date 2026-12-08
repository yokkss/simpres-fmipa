import React from "react"
import Icon from "../../components/ui/Icon"
import { PageHeader } from "../../components/common/PageHeader"
import { ROUTES } from "../../routes/paths"
import type { AdminPanelProps } from "./adminPanelShared"
import { useAdminPanel } from "./useAdminPanel"
import { VerificationTab, ReviewModal, RejectReviewModal } from "./AdminVerification"
import { CompetitionSubmissionsTab, CompetitionSubmissionModal, ApproveCompetitionModal, RejectCompetitionModal } from "./AdminCompetitionSubmissions"
import { PublishNewsTab, PublishNewsModal, PublishedArticlePreviewModal } from "./AdminPublishNews"
import { PublishCompetitionTab, CompetitionFormModal, CompetitionPreviewModal } from "./AdminPublishCompetition"
import { AnalyticsTab } from "./AdminAnalytics"
import { AdminUsers } from "./AdminUsers"

export type { AdminPanelProps } from "./adminPanelShared"

export const AdminPanel: React.FC<AdminPanelProps> = (props) => {
  const ctx = useAdminPanel(props)
  const {
    isSuperAdmin,
    isUsersDomain,
    items,
    competitions,
    navigate,
    reviewsSyncError,
    competitionSubmissions,
    tab,
    setTab,
    filter,
    toastMessage,
    setToastMessage,
    approvedItems,
    isAchievementDomain,
    isCompetitionDomain,
    isAnalyticsDomain,
    headerInfo,
  } = ctx

  return (
    <>
      <PageHeader
        eyebrow={headerInfo.eyebrow}
        title={headerInfo.title}
        description={headerInfo.description}
      />

      {isAchievementDomain && reviewsSyncError && <p role="status" className="form-message">{reviewsSyncError}</p>}

      {/* Toast Alert */}
      {toastMessage && (
        <div className="admin-toast-banner">
          <Icon name="check" size={18} />
          <span>{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            aria-label="Tutup notifikasi"
          >
            ×
          </button>
        </div>
      )}

      {/* Subnav Tabs: Verifikasi Prestasi & Publikasi Berita */}
      {isAchievementDomain && (
        <div className="admin-subnav-tabs">
          <button
            className={`admin-subnav-btn ${
              tab === "verification" ? "active" : ""
            }`}
            onClick={() => setTab("verification")}
          >
            <Icon name="check" size={17} />
            <span>Antrean Verifikasi Prestasi</span>
            <span className="admin-subnav-badge">
              {items.filter((i) => i.status === "Menunggu").length}
            </span>
          </button>
          <button
            className={`admin-subnav-btn ${
              tab === "publishNews" ? "active" : ""
            }`}
            onClick={() => setTab("publishNews")}
          >
            <Icon name="news" size={17} />
            <span>Publikasi Berita Prestasi</span>
            <span className="admin-subnav-badge">{approvedItems.length}</span>
          </button>
          {isSuperAdmin && (
          <div style={{ marginLeft: "auto", display: "flex", gap: "8px" }}>
            <button
              type="button"
              className="admin-subnav-btn"
              style={{ fontSize: "12.5px" }}
              onClick={() => {
                setTab("analytics")
                navigate(ROUTES.ADMIN_ANALYTICS)
              }}
            >
              <Icon name="award" size={15} />
              <span>Analitik Portal</span>
            </button>
          </div>
          )}
        </div>
      )}

      {/* Subnav Tabs: Review Pengajuan Lomba & Kelola Publikasi Lomba */}
      {isCompetitionDomain && (
        <div className="admin-subnav-tabs">
          <button
            className={`admin-subnav-btn ${
              tab === "competitionSubmissions" ? "active" : ""
            }`}
            onClick={() => setTab("competitionSubmissions")}
          >
            <Icon name="calendar" size={17} />
            <span>Review Pengajuan Lomba</span>
            <span
              className="admin-subnav-badge"
              style={{
                backgroundColor: "#f59e0b",
                color: "#ffffff",
                fontWeight: 700,
              }}
            >
              {
                competitionSubmissions.filter((i) => i.status === "pending")
                  .length
              }
            </span>
          </button>
          <button
            className={`admin-subnav-btn ${
              tab === "publishCompetition" ? "active" : ""
            }`}
            onClick={() => setTab("publishCompetition")}
          >
            <Icon name="calendar" size={17} />
            <span>Kelola & Publikasi Informasi Lomba</span>
            <span className="admin-subnav-badge">{competitions.length}</span>
          </button>
          {isSuperAdmin && (
          <div style={{ marginLeft: "auto", display: "flex", gap: "8px" }}>
            <button
              type="button"
              className="admin-subnav-btn"
              style={{ fontSize: "12.5px" }}
              onClick={() => {
                setTab("analytics")
                navigate(ROUTES.ADMIN_ANALYTICS)
              }}
            >
              <Icon name="award" size={15} />
              <span>Analitik Portal</span>
            </button>
          </div>
          )}
        </div>
      )}

      {/* Subnav Tabs: Statistik & Analitik Portal / Kelola Pengguna */}
      {(isAnalyticsDomain || isUsersDomain) && (
        <div className="admin-subnav-tabs">
          <button
            className={`admin-subnav-btn ${isAnalyticsDomain ? "active" : ""}`}
            onClick={() => {
              setTab("analytics")
              navigate(ROUTES.ADMIN_ANALYTICS)
            }}
          >
            <Icon name="award" size={17} />
            <span>Statistik & Analitik Portal</span>
          </button>
          <button
            className={`admin-subnav-btn ${isUsersDomain ? "active" : ""}`}
            onClick={() => {
              setTab("users")
              navigate(ROUTES.ADMIN_USERS)
            }}
          >
            <Icon name="user" size={17} />
            <span>Kelola Pengguna & Role</span>
          </button>
          <div style={{ marginLeft: "auto", display: "flex", gap: "8px" }}>
            <button
              type="button"
              className="admin-subnav-btn"
              onClick={() => {
                setTab("verification")
                navigate(ROUTES.ADMIN)
              }}
            >
              <Icon name="check" size={15} />
              <span>Ke Verifikasi Prestasi</span>
            </button>
            <button
              type="button"
              className="admin-subnav-btn"
              onClick={() => {
                setTab("competitionSubmissions")
                navigate(ROUTES.ADMIN_COMPETITIONS)
              }}
            >
              <Icon name="calendar" size={15} />
              <span>Ke Pengajuan Lomba</span>
            </button>
          </div>
        </div>
      )}

      <VerificationTab ctx={ctx} />
      <CompetitionSubmissionsTab ctx={ctx} />
      <PublishNewsTab ctx={ctx} />
      <PublishCompetitionTab ctx={ctx} />
      <AnalyticsTab ctx={ctx} />
      {isUsersDomain && isSuperAdmin && <AdminUsers />}
      <ReviewModal ctx={ctx} />
      <PublishNewsModal ctx={ctx} />
      <CompetitionFormModal ctx={ctx} />
      <CompetitionSubmissionModal ctx={ctx} />
      <ApproveCompetitionModal ctx={ctx} />
      <RejectCompetitionModal ctx={ctx} />
      <RejectReviewModal ctx={ctx} />
      <PublishedArticlePreviewModal ctx={ctx} />
      <CompetitionPreviewModal ctx={ctx} />
    </>
  )
}

export default AdminPanel
