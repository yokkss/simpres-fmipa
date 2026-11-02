import React, { useEffect, ReactNode } from "react"
import { createPortal } from "react-dom"
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock"

export interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  className?: string
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  className = "",
}) => {
  useBodyScrollLock(isOpen)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose()
      }
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown)
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const modalContent = (
    <div
      className={`detail-modal ${className}`.trim()}
      role="dialog"
      aria-modal="true"
      aria-label={title || "Dialog"}
    >
      <button
        type="button"
        className="modal-backdrop"
        onClick={onClose}
        aria-label="Tutup dialog"
      />
      <div className="detail-panel">{children}</div>
    </div>
  )

  if (typeof document === "undefined") return null
  return createPortal(modalContent, document.body)
}

export default Modal
