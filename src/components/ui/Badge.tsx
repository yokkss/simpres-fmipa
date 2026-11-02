import React, { HTMLAttributes } from "react"

export type BadgeStatus = "Menunggu" | "Disetujui" | "Perlu Perbaikan" | "Ditolak" | string

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  status: BadgeStatus
}

export const Badge: React.FC<BadgeProps> = ({
  status,
  className = "",
  ...props
}) => {
  let badgeTone = "pending"
  let label = status

  switch (status) {
    case "Disetujui":
      badgeTone = "approved"
      break
    case "Perlu Perbaikan":
      badgeTone = "revision"
      break
    case "Ditolak":
      badgeTone = "rejected"
      break
    case "Menunggu":
    default:
      badgeTone = "pending"
      label = "Menunggu Verifikasi"
      break
  }

  return (
    <span className={`badge ${badgeTone} ${className}`.trim()} {...props}>
      {label}
    </span>
  )
}

export default Badge
