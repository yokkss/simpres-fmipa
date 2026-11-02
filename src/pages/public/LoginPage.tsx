import React, { useState } from "react"
import Icon from "../../components/ui/Icon"
import { CustomDropdown } from "../../components/ui/CustomDropdown"

export interface LoginPageProps {
  onSuccess?: (role: "student" | "admin") => void
  onBack?: () => void
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess, onBack }) => {
  const [authMode, setAuthMode] = useState<"login" | "register">("login")
  const [loginRole, setLoginRole] = useState<"student" | "admin">("student")
  const [regNama, setRegNama] = useState("")
  const [regNim, setRegNim] = useState("")
  const [regProdi, setRegProdi] = useState("")
  const [regPassword, setRegPassword] = useState("")
  const [loginNim, setLoginNim] = useState("")
  const [loginPassword, setLoginPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (onSuccess) {
      onSuccess(authMode === "register" ? "student" : loginRole)
    }
  }

  return (
    <div
      style={{
        minHeight: "75vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 20px",
      }}
    >
      <form
        className="login-card auth-card"
        onSubmit={handleSubmit}
        style={{
          boxShadow: "0 20px 50px rgba(15, 39, 74, 0.08)",
          maxWidth: "480px",
          width: "100%",
        }}
      >
        <div className="auth-modal-header" style={{ marginBottom: "16px" }}>
          <div
            className="auth-modal-brand"
            onClick={onBack}
            style={{ cursor: "pointer" }}
          >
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
          <h2>
            {authMode === "register"
              ? "Daftar Akun Mahasiswa"
              : "Masuk ke SIMPRES"}
          </h2>
          <p>
            {authMode === "register"
              ? "Buat akun mahasiswa baru untuk mulai mencatat prestasimu di FMIPA."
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
            : "NIM / ID Akun"}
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
              options={[
                "Informatika",
                "Matematika",
                "Kimia",
                "Fisika",
                "Biologi",
                "Farmasi",
              ]}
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

        <button
          className="primary wide"
          type="submit"
          style={{ width: "100%", marginTop: "12px" }}
        >
          {authMode === "register"
            ? "Buat Akun Mahasiswa"
            : `Masuk sebagai ${
                loginRole === "admin" ? "Administrator" : "Mahasiswa"
              }`}{" "}
          <Icon name="arrow" size={17} />
        </button>

        {onBack && (
          <small
            style={{ marginTop: "12px", display: "block", textAlign: "center" }}
          >
            <button
              type="button"
              onClick={onBack}
              style={{
                background: "none",
                border: "none",
                color: "#2B5C92",
                cursor: "pointer",
                font: "inherit",
              }}
            >
              ← Kembali ke Beranda
            </button>
          </small>
        )}
      </form>
    </div>
  )
}

export default LoginPage
