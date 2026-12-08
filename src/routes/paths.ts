import { Page } from "../types"

export const ROUTES = {
  HOME: "/",
  COMPETITIONS: "/lomba",
  SUBMIT_COMPETITION: "/lomba/ajukan",
  NEWS: "/berita",
  STATISTICS: "/statistik",
  SUBMIT: "/ajukan",
  PORTFOLIO: "/portofolio",
  SETTINGS: "/pengaturan",
  ADMIN: "/admin",
  ADMIN_ANALYTICS: "/admin/analitik",
  ADMIN_COMPETITIONS: "/admin/pengajuan-lomba",
  ADMIN_USERS: "/admin/pengguna",
} as const

export const PAGE_TO_ROUTE: Record<Page, string> = {
  dashboard: ROUTES.HOME,
  competitions: ROUTES.COMPETITIONS,
  submitCompetition: ROUTES.SUBMIT_COMPETITION,
  news: ROUTES.NEWS,
  statistics: ROUTES.STATISTICS,
  submit: ROUTES.SUBMIT,
  portfolio: ROUTES.PORTFOLIO,
  settings: ROUTES.SETTINGS,
  admin: ROUTES.ADMIN,
  adminAnalytics: ROUTES.ADMIN_ANALYTICS,
  adminCompetitions: ROUTES.ADMIN_COMPETITIONS,
  adminUsers: ROUTES.ADMIN_USERS,
  notFound: ROUTES.HOME,
}

export const ROUTE_TO_PAGE: Record<string, Page> = {
  [ROUTES.HOME]: "dashboard",
  [ROUTES.COMPETITIONS]: "competitions",
  [ROUTES.SUBMIT_COMPETITION]: "submitCompetition",
  [ROUTES.NEWS]: "news",
  [ROUTES.STATISTICS]: "statistics",
  [ROUTES.SUBMIT]: "submit",
  [ROUTES.PORTFOLIO]: "portfolio",
  [ROUTES.SETTINGS]: "settings",
  [ROUTES.ADMIN]: "admin",
  [ROUTES.ADMIN_ANALYTICS]: "adminAnalytics",
  [ROUTES.ADMIN_COMPETITIONS]: "adminCompetitions",
  [ROUTES.ADMIN_USERS]: "adminUsers",
}
