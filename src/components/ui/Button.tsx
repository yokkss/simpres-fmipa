import React, { ButtonHTMLAttributes, ReactNode } from "react"

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "text" | "danger"
  isWide?: boolean
  children: ReactNode
}

export const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  isWide = false,
  className = "",
  children,
  ...props
}) => {
  let baseClass = "primary"
  if (variant === "secondary") baseClass = "secondary"
  if (variant === "text") baseClass = "text-button"
  if (variant === "danger") baseClass = "danger"

  const wideClass = isWide ? "wide" : ""

  return (
    <button
      className={`${baseClass} ${wideClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  )
}

export default Button
