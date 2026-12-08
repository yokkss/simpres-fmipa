import React, { useState } from "react"
import Icon from "../ui/Icon"
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock"
import { passwordRecovery, supabase } from "../../services/supabase"

/** Opens after the user follows a "Lupa kata sandi" email link and lets them set a new password. */
export const ResetPasswordModal: React.FC = () => {
  const [state, setState] = useState(passwordRecovery)
  const [password, setPassword] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [notice, setNotice] = useState("")
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)
  useBodyScrollLock(state !== null)

  if (!state) return null
  const close = () => {
    window.history.replaceState(null, "", window.location.pathname)
    setState(null)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setNotice("")
    if (password.length < 8) return setNotice("Kata sandi baru minimal 8 karakter.")
    if (password !== confirmation) return setNotice("Konfirmasi kata sandi tidak sesuai.")
    if (!supabase) return setNotice("Koneksi Supabase belum dikonfigurasi.")
    setLoading(true)
    const { error } = await supabase.auth.updateUser({ password })
    setLoading(false)
    if (!error) return setDone(true)
    setNotice(error.code === "same_password"
      ? "Gunakan kata sandi yang berbeda dari sebelumnya."
      : error.code === "weak_password"
        ? "Kata sandi terlalu lemah. Gunakan kombinasi yang lebih kuat."
        : "Kata sandi belum dapat diperbarui. Tautan mungkin sudah kedaluwarsa, minta tautan baru.")
  }

  return (
    <div className="detail-modal login-modal" role="dialog" aria-modal="true" aria-labelledby="reset-title">
      <button className="modal-backdrop" onClick={close} aria-label="Tutup" />
      <form className="login-card auth-card" onSubmit={submit}>
        <div className="auth-modal-header">
          <div className="auth-modal-brand">
            <img src="/logo.png" alt="Logo SIMPRES FMIPA" className="auth-brand-img" />
            <div className="auth-brand-info">
              <strong>SIMPRES FMIPA</strong>
              <small>Universitas Udayana</small>
            </div>
          </div>
          <button type="button" className="auth-modal-close-btn" onClick={close} aria-label="Tutup">
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="auth-modal-intro">
          <span className="eyebrow">LUPA KATA SANDI</span>
          <h2 id="reset-title">{state === "invalid" ? "Tautan tidak berlaku" : done ? "Kata sandi diperbarui" : "Buat Kata Sandi Baru"}</h2>
          <p>
            {state === "invalid"
              ? "Tautan reset sudah kedaluwarsa atau sudah dipakai. Buka Masuk → Lupa kata sandi? untuk meminta tautan baru."
              : done
                ? "Kata sandi barumu sudah aktif. Gunakan kata sandi ini saat masuk berikutnya."
                : "Masukkan kata sandi baru untuk akunmu (minimal 8 karakter)."}
          </p>
        </div>
        {state === "ready" && !done && (
          <>
            <label>
              Kata Sandi Baru
              <input required type="password" minLength={8} autoComplete="new-password"
                placeholder="Minimal 8 karakter" value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <label>
              Ulangi Kata Sandi Baru
              <input required type="password" minLength={8} autoComplete="new-password"
                placeholder="Ketik ulang kata sandi baru" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} />
            </label>
            {notice && <p role="status">{notice}</p>}
            <button className="primary wide" type="submit" style={{ width: "100%", marginTop: "12px" }} disabled={loading}>
              {loading ? "Menyimpan..." : "Simpan Kata Sandi Baru"} <Icon name="arrow" size={17} />
            </button>
          </>
        )}
        {(state === "invalid" || done) && (
          <button className="primary wide" type="button" style={{ width: "100%", marginTop: "12px" }} onClick={close}>
            Tutup
          </button>
        )}
      </form>
    </div>
  )
}

export default ResetPasswordModal
