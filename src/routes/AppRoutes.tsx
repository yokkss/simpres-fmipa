import React, { Suspense, lazy } from "react"
import { Routes, Route, Navigate, useNavigate } from "react-router-dom"
import { useApp } from "../context/AppContext"
import { RootLayout } from "./RootLayout"
import { ROUTES, PAGE_TO_ROUTE } from "./paths"
import {
  LandingPage,
  CompetitionsPage,
  NewsPage,
  NotFoundPage,
} from "../pages/public"
import { Page } from "../types"

// Admin-only pages load on demand so public visitors do not download them.
const AdminPanel = lazy(() => import("../pages/admin/AdminPanel").then((m) => ({ default: m.AdminPanel })))
const StatistikPage = lazy(() => import("../pages/public/StatistikPage").then((m) => ({ default: m.StatistikPage })))
// Student-only pages and the competition submission form also load on demand.
const FormTambahPrestasi = lazy(() => import("../pages/mahasiswa/FormTambahPrestasi").then((m) => ({ default: m.FormTambahPrestasi })))
const PortfolioPage = lazy(() => import("../pages/mahasiswa/PortfolioPage").then((m) => ({ default: m.PortfolioPage })))
const SettingsPage = lazy(() => import("../pages/mahasiswa/SettingsPage").then((m) => ({ default: m.SettingsPage })))
const AjukanLombaPage = lazy(() => import("../pages/public/AjukanLombaPage").then((m) => ({ default: m.AjukanLombaPage })))

const withSuspense = (page: React.ReactNode) => (
  <Suspense fallback={<p className="sr-only" role="status">Memuat halaman…</p>}>{page}</Suspense>
)

export const AppRoutes: React.FC = () => {
  const navigate = useNavigate()
  const {
    role,
    loggedIn,
    isSuperAdmin,
    newSubmission,
    competitionsList,
    competitionsStatus,
    articlesList,
    articlesStatus,
    reviews,
    setAuthMode,
    setLoginOpen,
    handleNewSubmission,
    updateReviewStatus,
    onAddCompetition,
    onPublishNews,
  } = useApp()

  const handleNavigatePage = (p: string) => {
    const target = PAGE_TO_ROUTE[(p as Page)] || ROUTES.HOME
    navigate(target)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const openLogin = () => {
    setAuthMode("login")
    setLoginOpen(true)
  }

  return (
    <Routes>
      <Route path="/" element={<RootLayout />}>
        {/* Beranda (Landing / Dashboard) */}
        <Route
          index
          element={
            <LandingPage
              onNavigate={handleNavigatePage}
              newSubmission={newSubmission}
              loggedIn={loggedIn}
              role={role}
              onLogin={openLogin}
              onSelectSubmission={(id) => {
                navigate(ROUTES.PORTFOLIO, { state: { submissionId: id } })
                window.scrollTo({ top: 0, behavior: "smooth" })
              }}
              competitions={competitionsList}
              competitionsStatus={competitionsStatus}
              articles={articlesList}
              articlesStatus={articlesStatus}
              reviews={reviews}
            />
          }
        />

        {/* Informasi Lomba */}
        <Route
          path="lomba"
          element={<CompetitionsPage items={competitionsList} />}
        />

        {/* Ajukan Informasi Lomba (Publik & Tanpa Login) */}
        <Route path="lomba/ajukan" element={withSuspense(<AjukanLombaPage />)} />

        {/* Berita Prestasi */}
        <Route path="berita" element={<NewsPage items={articlesList} />} />

        {/* Statistik SIMPRES (Khusus Admin) */}
        <Route
          path="statistik"
          element={
            isSuperAdmin ? (
              withSuspense(<StatistikPage />)
            ) : (
              <NotFoundPage forbidden />
            )
          }
        />

        {/* Ajukan Prestasi */}
        <Route
          path="ajukan"
          element={
            role === "student" ? (
              withSuspense(
                <FormTambahPrestasi
                  onSuccess={async (data) => {
                    const saved = await handleNewSubmission(data)
                    navigate(ROUTES.PORTFOLIO, { state: { submissionId: saved.id } })
                    window.scrollTo({ top: 0, behavior: "smooth" })
                  }}
                  onCancel={() => {
                    navigate(ROUTES.HOME)
                    window.scrollTo({ top: 0, behavior: "smooth" })
                  }}
                />
              )
            ) : (
              <Navigate to={role === "admin" ? ROUTES.ADMIN : ROUTES.HOME} replace />
            )
          }
        />

        {/* Portofolio Saya */}
        <Route
          path="portofolio"
          element={
            role === "student" ? (
              withSuspense(<PortfolioPage />)
            ) : (
              <Navigate to={ROUTES.HOME} replace />
            )
          }
        />

        {/* Pengaturan Akun */}
        <Route
          path="pengaturan"
          element={
            role === "student" ? (
              withSuspense(<SettingsPage />)
            ) : (
              <Navigate to={ROUTES.HOME} replace />
            )
          }
        />

        {/* Panel Admin: Verifikasi & Publikasi */}
        <Route
          path="admin"
          element={
            role === "admin" ? (
              withSuspense(
                <AdminPanel
                  items={reviews}
                  updateStatus={updateReviewStatus}
                  competitions={competitionsList}
                  onAddCompetition={onAddCompetition}
                  articles={articlesList}
                  onPublishNews={onPublishNews}
                  initialTab="verification"
                />
              )
            ) : (
              <NotFoundPage forbidden />
            )
          }
        />

        {/* Panel Admin: Statistik & Analitik */}
        <Route
          path="admin/analitik"
          element={
            isSuperAdmin ? (
              withSuspense(
                <AdminPanel
                  items={reviews}
                  updateStatus={updateReviewStatus}
                  competitions={competitionsList}
                  onAddCompetition={onAddCompetition}
                  articles={articlesList}
                  onPublishNews={onPublishNews}
                  initialTab="analytics"
                />
              )
            ) : (
              <NotFoundPage forbidden />
            )
          }
        />

        {/* Panel Super Admin: Kelola Pengguna & Role */}
        <Route
          path="admin/pengguna"
          element={
            isSuperAdmin ? (
              withSuspense(
                <AdminPanel
                  items={reviews}
                  updateStatus={updateReviewStatus}
                  competitions={competitionsList}
                  onAddCompetition={onAddCompetition}
                  articles={articlesList}
                  onPublishNews={onPublishNews}
                  initialTab="users"
                />
              )
            ) : (
              <NotFoundPage forbidden />
            )
          }
        />

        {/* Panel Admin: Pengajuan Lomba */}
        <Route
          path="admin/pengajuan-lomba"
          element={
            role === "admin" ? (
              withSuspense(
                <AdminPanel
                  items={reviews}
                  updateStatus={updateReviewStatus}
                  competitions={competitionsList}
                  onAddCompetition={onAddCompetition}
                  articles={articlesList}
                  onPublishNews={onPublishNews}
                  initialTab="competitionSubmissions"
                />
              )
            ) : (
              <NotFoundPage forbidden />
            )
          }
        />

        <Route path="admin/*" element={<NotFoundPage forbidden={role !== "admin"} />} />

        {/* Halaman 404 Not Found untuk Rute Tidak Dikenal */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default AppRoutes
