import React, { useState, useEffect } from "react"
import Icon from "../ui/Icon"
import { CustomDropdown } from "../ui/CustomDropdown"
import { Role } from "../../types"
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock"
import { supabase } from "../../services/supabase"

const PRODI_OPTIONS = [
  "Informatika",
  "Matematika",
  "Kimia",
  "Fisika",
  "Biologi",
  "Farmasi",
]

export interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  authMode: "login" | "register"
  setAuthMode: (mode: "login" | "register") => void
  loginRole: "student" | "admin"
  setLoginRole: (role: "student" | "admin") => void
  onSuccess: (role: Role) => void
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  authMode,
  setAuthMode,
  loginRole,
  setLoginRole,
  onSuccess,
}) => {
  const [regNama, setRegNama] = useState("")
  const [regNim, setRegNim] = useState("")
  const [regProdi, setRegProdi] = useState("")
  const [regPassword, setRegPassword] = useState("")

  const [loginNim, setLoginNim] = useState("")
  const [loginPassword, setLoginPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [authNotice, setAuthNotice] = useState("")
  const [loading, setLoading] = useState(false)

  // Prevent background page scrolling when modal is open
  useBodyScrollLock(isOpen)

  // Reset form inputs to clean empty defaults whenever modal opens or mode/role changes
  useEffect(() => {
    if (isOpen) {
      setRegNama("")
      setRegNim("")
      setRegProdi("")
      setRegPassword("")
      setLoginNim("")
      setLoginPassword("")
      setShowPassword(false)
      setAuthNotice("")
      setLoading(false)
    }
  }, [isOpen, authMode, loginRole])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthNotice("")
    setLoading(true)

    try {
      if (authMode === "register") {
        if (!supabase) {
          setAuthNotice("Backend Supabase belum aktif atau URL konfigurasi belum tersedia.")
          setLoading(false)
          return
        }

        const email = regNim.includes("@")
          ? regNim.trim()
          : `${regNim.trim()}@student.unud.ac.id`

        // Logout dari sesi lama terlebih dahulu jika ada
        await supabase.auth.signOut().catch(() => {})

        const { data, error } = await supabase.auth.signUp({
          email,
          password: regPassword,
          options: {
            data: {
              full_name: regNama.trim(),
              nim: regNim.trim(),
              prodi: regProdi,
              role: "student",
            },
          },
        })

        if (error) {
          setAuthNotice(`Pendaftaran gagal: ${error.message}`)
          setLoading(false)
          return
        }

        // Langsung lakukan login otomatis dengan akun baru yang baru didaftarkan
        const { data: loginData, error: loginErr } = await supabase.auth.signInWithPassword({
          email,
          password: regPassword,
        })

        if (!loginErr && loginData.session) {
          setAuthNotice("Pendaftaran berhasil! Mengalihkan ke akun barumu...")
          setTimeout(() => {
            onSuccess("student")
            onClose()
          }, 350)
          return
        } else {
          setAuthNotice("Pendaftaran berhasil! Silakan masuk dengan akun barumu.")
          setAuthMode("login")
          setLoginNim(regNim.trim())
          setLoginPassword(regPassword)
          setLoading(false)
          return
        }
      } else {
        // Mode Login
        const identifier = loginNim.trim()
        const email = identifier.includes("@")
          ? identifier
          : loginRole === "student"
            ? `${identifier}@student.unud.ac.id`
            : `${identifier}@unud.ac.id`

        if (supabase) {
          const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password: loginPassword,
          })

          if (!error && data.session) {
            onSuccess(loginRole)
            onClose()
            return
          } else if (error) {
            setAuthNotice(`Autentikasi gagal: ${error.message}`)
            setLoading(false)
            return
          }
        }

        setAuthNotice("Kredensial tidak valid di database Supabase.")
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan koneksi autentikasi."
      setAuthNotice(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="detail-modal login-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-title"
    >
      <button
        className="modal-backdrop"
        onClick={onClose}
        aria-label="Tutup modal"
      />
      <form className="login-card auth-card" onSubmit={handleSubmit}>
        {/* Clean Header Bar: Logo on left, X close button on right */}
        <div className="auth-modal-header">
          <div className="auth-modal-brand">
            <img
              src="/logo.png"
              alt="Logo SIMPRES FMIPA"
              className="auth-brand-img"
            />
            <div className="auth-brand-info">
              <strong>SIMPRES FMIPA</strong>
              <small>Universitas Udayana</small>
            </div>
          </div>
          <button
            type="button"
            className="auth-modal-close-btn"
            onClick={onClose}
            aria-label="Tutup modal"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        {/* Segmented Auth Tabs */}
        <div className="auth-tabs">
          <button
            type="button"
            className={authMode === "login" ? "active" : ""}
            onClick={() => setAuthMode("login")}
          >
            Masuk
          </button>
          <button
            type="button"
            className={authMode === "register" ? "active" : ""}
            onClick={() => {
              setAuthMode("register")
              setLoginRole("student")
            }}
          >
            Daftar Mahasiswa
          </button>
        </div>

        <div className="auth-modal-intro">
          <span className="eyebrow">
            {authMode === "register"
              ? "REGISTRASI MAHASISWA"
              : loginRole === "admin"
                ? "AKSES ADMINISTRATOR"
                : "AKSES MAHASISWA"}
          </span>
          <h2 id="login-title">
            {authMode === "register"
              ? "Daftar Akun Mahasiswa"
              : "Masuk ke SIMPRES"}
          </h2>
          <p>
            {authMode === "register"
              ? "Buat akun mahasiswa baru untuk mulai mencatat prestasimu."
              : "Pilih peran akun dan masukkan kredensial untuk melanjutkan."}
          </p>
        </div>

        {authMode === "login" && (
          <div className="role-selector">
            <button
              type="button"
              className={loginRole === "student" ? "active" : ""}
              onClick={() => setLoginRole("student")}
            >
              <Icon name="user" size={17} /> Mahasiswa
            </button>
            <button
              type="button"
              className={loginRole === "admin" ? "active" : ""}
              onClick={() => setLoginRole("admin")}
            >
              <Icon name="settings" size={17} /> Administrator
            </button>
          </div>
        )}

        {authMode === "register" && (
          <label>
            Nama Lengkap Mahasiswa
            <input
              required
              placeholder="Masukkan nama lengkap mahasiswa"
              value={regNama}
              onChange={(e) => setRegNama(e.target.value)}
            />
          </label>
        )}
        <label>
          {authMode === "login" && loginRole === "admin"
            ? "ID Administrator"
            : "NIM"}
          <input
            required
            placeholder={
              authMode === "login" && loginRole === "admin"
                ? "Masukkan ID administrator"
                : "Masukkan NIM mahasiswa"
            }
            value={authMode === "register" ? regNim : loginNim}
            onChange={(e) =>
              authMode === "register"
                ? setRegNim(e.target.value)
                : setLoginNim(e.target.value)
            }
          />
        </label>
        {authMode === "register" && (
          <label>
            Program Studi
            <CustomDropdown
              options={PRODI_OPTIONS}
              value={regProdi}
              onChange={setRegProdi}
              placeholder="Pilih program studi"
              required
            />
          </label>
        )}
        <label>
          Kata Sandi
          <div className="password-input-wrapper">
            <input
              required
              type={showPassword ? "text" : "password"}
              placeholder="Masukkan kata sandi"
              value={authMode === "register" ? regPassword : loginPassword}
              onChange={(e) =>
                authMode === "register"
                  ? setRegPassword(e.target.value)
                  : setLoginPassword(e.target.value)
              }
              className="password-input-field"
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
              }
              tabIndex={-1}
            >
              {showPassword ? (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                  <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                  <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                  <line x1="2" y1="2" x2="22" y2="22" />
                </svg>
              ) : (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
        </label>
        {authNotice && <p role="status">{authNotice}</p>}
        <button
          className="primary wide"
          type="submit"
          style={{ width: "100%", marginTop: "12px" }}
          disabled={loading}
        >
          {loading
            ? "Memproses Autentikasi..."
            : authMode === "register"
              ? "Buat Akun Mahasiswa"
              : `Masuk sebagai ${
                  loginRole === "admin" ? "Administrator" : "Mahasiswa"
                }`}{" "}
          <Icon name="arrow" size={17} />
        </button>
        <small style={{ display: "block", marginTop: "10px", textAlign: "center" }}>
          {authMode === "register"
            ? "Dengan mendaftar, akun akan dibuat di Supabase Auth Universitas Udayana."
            : "Menggunakan autentikasi resmi SIMPRES FMIPA."}
        </small>
      </form>
    </div>
  )
}

export default AuthModal
