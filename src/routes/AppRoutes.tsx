import React from "react"
import { Routes, Route, Navigate, useNavigate } from "react-router-dom"
import { useApp } from "../context/AppContext"
import { RootLayout } from "./RootLayout"
import { ROUTES, PAGE_TO_ROUTE } from "./paths"
import {
  LandingPage,
  CompetitionsPage,
  NewsPage,
  AjukanLombaPage,
  StatistikPage,
  NotFoundPage,
} from "../pages/public"
import {
  FormTambahPrestasi,
  PortfolioPage,
  SettingsPage,
} from "../pages/mahasiswa"
import { AdminPanel } from "../pages/admin"
import { Page } from "../types"

export const AppRoutes: React.FC = () => {
  const navigate = useNavigate()
  const {
    role,
    loggedIn,
    newSubmission,
    competitionsList,
    articlesList,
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
              articles={articlesList}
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
        <Route path="lomba/ajukan" element={<AjukanLombaPage />} />

        {/* Berita Prestasi */}
        <Route path="berita" element={<NewsPage items={articlesList} />} />

        {/* Statistik SIMPRES (Khusus Admin) */}
        <Route
          path="statistik"
          element={
            role === "admin" ? (
              <StatistikPage />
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
              <FormTambahPrestasi
                onSuccess={(data) => {
                  handleNewSubmission(data)
                  navigate(ROUTES.PORTFOLIO)
                  window.scrollTo({ top: 0, behavior: "smooth" })
                }}
                onCancel={() => {
                  navigate(ROUTES.HOME)
                  window.scrollTo({ top: 0, behavior: "smooth" })
                }}
              />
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
              <PortfolioPage />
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
              <SettingsPage />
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
              <AdminPanel
                items={reviews}
                updateStatus={updateReviewStatus}
                competitions={competitionsList}
                onAddCompetition={onAddCompetition}
                articles={articlesList}
                onPublishNews={onPublishNews}
                initialTab="verification"
              />
            ) : (
              <NotFoundPage forbidden />
            )
          }
        />

        {/* Panel Admin: Statistik & Analitik */}
        <Route
          path="admin/analitik"
          element={
            role === "admin" ? (
              <AdminPanel
                items={reviews}
                updateStatus={updateReviewStatus}
                competitions={competitionsList}
                onAddCompetition={onAddCompetition}
                articles={articlesList}
                onPublishNews={onPublishNews}
                initialTab="analytics"
              />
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
              <AdminPanel
                items={reviews}
                updateStatus={updateReviewStatus}
                competitions={competitionsList}
                onAddCompetition={onAddCompetition}
                articles={articlesList}
                onPublishNews={onPublishNews}
                initialTab="competitionSubmissions"
              />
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
