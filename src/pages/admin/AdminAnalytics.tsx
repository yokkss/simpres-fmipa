import React from "react"
import Icon from "../../components/ui/Icon"
import { ROUTES } from "../../routes/paths"
import type { AdminPanelState } from "./useAdminPanel"

export const AnalyticsTab: React.FC<{ ctx: AdminPanelState }> = ({ ctx }) => {
  const {
    navigate,
    reviewsSyncError,
    tab,
    activity,
    maxActivity,
  } = ctx
  return (
    <>
      {tab === "analytics" && (
        <section className="card chart-card">
          <div className="section-head">
            <div>
              <h2>Aktivitas Pengajuan Prestasi</h2>
              <p>Aktivitas tujuh hari terakhir (WITA) berdasarkan antrean pengajuan yang dimuat.</p>
            </div>
            <button type="button" className="secondary" onClick={() => navigate(ROUTES.STATISTICS)}>
              Lihat Statistik Prestasi <Icon name="arrow" size={16} />
            </button>
          </div>
          {reviewsSyncError ? <p role="status">{reviewsSyncError}</p> : (
            <div className="bar-chart-enhanced">
              {activity.map(({ date, label, count }) => (
                <div className="bar-column-enhanced" key={date}>
                  <span className="bar-value-badge">{count}</span>
                  <div className="bar-track" aria-hidden="true">
                    <span style={{ height: `${count / maxActivity * 100}%` }} />
                  </div>
                  <b>{label}</b>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </>
  )
}
