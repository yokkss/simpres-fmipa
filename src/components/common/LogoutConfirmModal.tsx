import React, { useEffect } from "react"
import { createPortal } from "react-dom"
import Icon from "../ui/Icon"
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock"

interface LogoutConfirmModalProps {
  isOpen: boolean
  onCancel: () => void
  onConfirm: () => void
}

export const LogoutConfirmModal: React.FC<LogoutConfirmModalProps> = ({
  isOpen,
  onCancel,
  onConfirm,
}) => {
  useBodyScrollLock(isOpen)

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, onCancel])

  if (!isOpen || typeof document === "undefined") return null

  return createPortal(
    <div
      className="admin-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-confirm-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel()
      }}
    >
      <div className="admin-modal-box" style={{ maxWidth: "420px" }}>
        <div className="admin-modal-header">
          <div className="modal-header-icon-wrap red">
            <Icon name="logout" size={22} />
          </div>
          <div className="modal-header-text">
            <h3 id="logout-confirm-title">Keluar dari akun?</h3>
            <p>Anda akan diarahkan ke halaman Beranda</p>
          </div>
          <button
            type="button"
            className="admin-modal-close"
            onClick={onCancel}
            aria-label="Tutup"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="admin-modal-footer">
          <button type="button" className="btn-modal-cancel" onClick={onCancel} autoFocus>
            Batal
          </button>
          <button type="button" className="btn-modal-reject" onClick={onConfirm}>
            <Icon name="logout" size={15} />
            Ya, Keluar
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default LogoutConfirmModal
