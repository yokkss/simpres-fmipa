import React, { useState, useEffect } from "react"
import Icon from "../../components/ui/Icon"
import { PageHeader } from "../../components/common/PageHeader"
import { CustomDropdown } from "../../components/ui/CustomDropdown"
import { useApp } from "../../context/AppContext"

const PRODI_OPTIONS = [
  "Informatika",
  "Matematika",
  "Kimia",
  "Fisika",
  "Biologi",
  "Farmasi",
]

export const SettingsPage: React.FC = () => {
  const { currentUser } = useApp()
  const [tab, setTab] = useState<"profile" | "notifications" | "security">(
    "profile",
  )
  const [saved, setSaved] = useState(false)
  const [passwordSaved, setPasswordSaved] = useState(false)

  // Profile Form States
  const [nama, setNama] = useState(currentUser?.name || "")
  const [nim, setNim] = useState(currentUser?.nim || "")
  const [prodi, setProdi] = useState(currentUser?.prodi || "")
  const [angkatan, setAngkatan] = useState(
    currentUser?.entryYear ? String(currentUser.entryYear) : "",
  )
  const [email, setEmail] = useState(currentUser?.email || "")
  const [phone, setPhone] = useState("")

  useEffect(() => {
    if (currentUser) {
      if (currentUser.name) setNama(currentUser.name)
      if (currentUser.nim) setNim(currentUser.nim)
      if (currentUser.prodi) setProdi(currentUser.prodi)
      if (currentUser.entryYear) setAngkatan(String(currentUser.entryYear))
      if (currentUser.email) setEmail(currentUser.email)
    }
  }, [currentUser])

  // Notification Preferences
  const [notifVerifikasi, setNotifVerifikasi] = useState(true)
  const [notifLomba, setNotifLomba] = useState(true)
  const [notifDeadline, setNotifDeadline] = useState(false)

  // Password States
  const [oldPassword, setOldPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showOldPass, setShowOldPass] = useState(false)
  const [showNewPass, setShowNewPass] = useState(false)

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      alert("Konfirmasi kata sandi baru tidak sesuai!")
      return
    }
    setPasswordSaved(true)
    setOldPassword("")
    setNewPassword("")
    setConfirmPassword("")
    setTimeout(() => setPasswordSaved(false), 3000)
  }

  return (
    <div className="settings-page-wrapper">
      <PageHeader
        eyebrow="AKUN MAHASISWA"
        title="Pengaturan Profil"
        description="Kelola informasi identitas mahasiswa, preferensi notifikasi, dan keamanan akun SIMPRES FMIPA."
      />

      <div className="settings-grid-layout">
        {/* Kolom Kiri: Sidebar Navigasi & Kartu Ringkasan Mahasiswa */}
        <aside className="settings-sidebar">
          {/* Navigation Card */}
          <div className="form-card-panel settings-nav-panel">
            <div className="settings-nav-list">
              <button
                type="button"
                className={`settings-nav-item ${tab === "profile" ? "active" : ""}`}
                onClick={() => setTab("profile")}
              >
                <Icon name="user" size={18} />
                <span>Profil Mahasiswa</span>
              </button>
              <button
                type="button"
                className={`settings-nav-item ${tab === "notifications" ? "active" : ""}`}
                onClick={() => setTab("notifications")}
              >
                <Icon name="bell" size={18} />
                <span>Notifikasi</span>
              </button>
              <button
                type="button"
                className={`settings-nav-item ${tab === "security" ? "active" : ""}`}
                onClick={() => setTab("security")}
              >
                <Icon name="settings" size={18} />
                <span>Keamanan Akun</span>
              </button>
            </div>
          </div>

        </aside>

        {/* Kolom Kanan: Panel Pengaturan Konten */}
        <main className="settings-content">
          {tab === "profile" && (
            <div className="form-card-panel">
              <div className="form-section-title">
                <span>01</span>
                <div>
                  <h2>Data Profil & Identitas</h2>
                  <p>
                    Informasi ini digunakan dalam pencatatan berkas prestasi dan
                    lembar SKPI mahasiswa.
                  </p>
                </div>
              </div>

              {saved && (
                <div className="settings-save-banner">
                  <Icon name="check" size={18} />
                  <span>Perubahan profil berhasil disimpan dengan sukses!</span>
                </div>
              )}

              {/* Avatar Box */}
              <div className="settings-avatar-edit-box">
                <div className="settings-avatar-edit-preview">
                  {nama
                    .split(" ")
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join("")
                    .toUpperCase() || "AP"}
                </div>
                <div className="settings-avatar-edit-info">
                  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="secondary"
                      style={{ padding: "8px 14px", fontSize: "12.5px" }}
                      onClick={() =>
                        alert(
                          "Pilih file foto profil baru (fitur simulasi foto profil).",
                        )
                      }
                    >
                      <Icon name="upload" size={15} /> Unggah Foto Baru
                    </button>
                    <button
                      type="button"
                      style={{
                        background: "transparent",
                        border: "1px solid #e2e8f0",
                        color: "#64748b",
                        borderRadius: "10px",
                        padding: "8px 14px",
                        fontSize: "12.5px",
                        cursor: "pointer",
                      }}
                      onClick={() => alert("Foto profil dikembalikan ke inisial.")}
                    >
                      Reset Foto
                    </button>
                  </div>
                  <small>
                    Gunakan foto formal atau semi-formal berlatar bersih. Format
                    PNG, JPG, atau WEBP (maks. 2 MB).
                  </small>
                </div>
              </div>

              <form onSubmit={handleProfileSubmit} className="settings-tab-form">
                <div className="form-fields-grid">
                  <label>
                    <span className="form-label-title">
                      Nama Lengkap Mahasiswa <span className="req-star">*</span>
                    </span>
                    <input
                      required
                      value={nama}
                      onChange={(e) => setNama(e.target.value)}
                      placeholder="Masukkan nama lengkap"
                    />
                  </label>

                  <label>
                    <span className="form-label-title">
                      Nomor Induk Mahasiswa (NIM) <span className="req-star">*</span>
                    </span>
                    <input
                      required
                      value={nim}
                      onChange={(e) => setNim(e.target.value)}
                      placeholder="Contoh: 2308561001"
                    />
                  </label>

                  <div className="form-field-group">
                    <span className="form-label-title">
                      Program Studi <span className="req-star">*</span>
                    </span>
                    <CustomDropdown
                      options={PRODI_OPTIONS}
                      value={prodi}
                      onChange={setProdi}
                      placeholder="Pilih program studi"
                      required
                    />
                  </div>

                  <label>
                    <span className="form-label-title">
                      Tahun Angkatan <span className="req-star">*</span>
                    </span>
                    <input
                      required
                      value={angkatan}
                      onChange={(e) => setAngkatan(e.target.value)}
                      placeholder="Contoh: 2023"
                    />
                  </label>

                  <label>
                    <span className="form-label-title">
                      Email Mahasiswa (SSO Unud) <span className="req-star">*</span>
                    </span>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@student.unud.ac.id"
                    />
                  </label>

                  <label>
                    <span className="form-label-title">
                      Nomor WhatsApp / HP Aktif <span className="req-star">*</span>
                    </span>
                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Contoh: 081234567890"
                    />
                  </label>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "12px",
                    marginTop: "auto",
                    paddingTop: "24px",
                    borderTop: "1px solid #f1f5f9",
                  }}
                >
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => {
                      setNama("")
                      setNim("")
                      setProdi("")
                      setAngkatan("")
                      setEmail("")
                      setPhone("")
                    }}
                  >
                    Batal
                  </button>
                  <button type="submit" className="primary">
                    <Icon name="check" size={17} /> Simpan Perubahan Profil
                  </button>
                </div>
              </form>
            </div>
          )}

          {tab === "notifications" && (
            <div className="form-card-panel">
              <div className="form-section-title">
                <span>02</span>
                <div>
                  <h2>Preferensi Notifikasi</h2>
                  <p>
                    Atur saluran pemberitahuan agar selalu mendapatkan kabar terbaru
                    mengenai verifikasi prestasi dan peluang lomba.
                  </p>
                </div>
              </div>

              <div className="settings-toggle-list">
                <div className="settings-toggle-row">
                  <div className="settings-toggle-text">
                    <b>Pemberitahuan Status Verifikasi Prestasi</b>
                    <span>
                      Dapatkan email & notifikasi sistem saat berkas pengajuanmu
                      disetujui, perlu revisi, atau ditolak.
                    </span>
                  </div>
                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      checked={notifVerifikasi}
                      onChange={(e) => setNotifVerifikasi(e.target.checked)}
                    />
                    <span className="settings-slider" />
                  </label>
                </div>

                <div className="settings-toggle-row">
                  <div className="settings-toggle-text">
                    <b>Informasi Kompetisi & Lomba Baru FMIPA</b>
                    <span>
                      Terima rekomendasi informasi lomba dan kompetisi terbaru
                      sesuai minat program studi.
                    </span>
                  </div>
                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      checked={notifLomba}
                      onChange={(e) => setNotifLomba(e.target.checked)}
                    />
                    <span className="settings-slider" />
                  </label>
                </div>

                <div className="settings-toggle-row">
                  <div className="settings-toggle-text">
                    <b>Pengingat Batas Akhir (Deadline) Lomba</b>
                    <span>
                      Kirimkan peringatan 3 hari sebelum penutupan pendaftaran lomba
                      yang telah kamu simpan.
                    </span>
                  </div>
                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      checked={notifDeadline}
                      onChange={(e) => setNotifDeadline(e.target.checked)}
                    />
                    <span className="settings-slider" />
                  </label>
                </div>
              </div>

              <div
                style={{
                  marginTop: "auto",
                  padding: "16px 20px",
                  background: "#f0f5f9",
                  border: "1px solid #B3CDE0",
                  borderRadius: "14px",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <Icon name="bell" size={20} />
                <span style={{ fontSize: "12.5px", color: "#1e40af" }}>
                  Notifikasi email dikirimkan ke alamat resmi mahasiswa:{" "}
                  <b>{email}</b>
                </span>
              </div>
            </div>
          )}

          {tab === "security" && (
            <div className="form-card-panel">
              <div className="form-section-title">
                <span>03</span>
                <div>
                  <h2>Keamanan & Kata Sandi</h2>
                  <p>
                    Perbarui kata sandi akun secara berkala untuk menjaga keamanan
                    data prestasi dan portofolio pribadimu.
                  </p>
                </div>
              </div>

              {passwordSaved && (
                <div className="settings-save-banner">
                  <Icon name="check" size={18} />
                  <span>Kata sandi akunmu berhasil diperbarui dengan aman!</span>
                </div>
              )}

              <form onSubmit={handlePasswordSubmit}>
                <div className="form-fields-grid">
                  <label className="col-span-2">
                    <span className="form-label-title">
                      Kata Sandi Saat Ini <span className="req-star">*</span>
                    </span>
                    <div className="password-input-wrapper">
                      <input
                        required
                        type={showOldPass ? "text" : "password"}
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                        placeholder="Masukkan kata sandi saat ini"
                        className="password-input-field"
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        onClick={() => setShowOldPass(!showOldPass)}
                        tabIndex={-1}
                      >
                        {showOldPass ? "👁️" : "👁️‍🗨️"}
                      </button>
                    </div>
                  </label>

                  <label>
                    <span className="form-label-title">
                      Kata Sandi Baru <span className="req-star">*</span>
                    </span>
                    <div className="password-input-wrapper">
                      <input
                        required
                        type={showNewPass ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Minimal 8 karakter"
                        className="password-input-field"
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        onClick={() => setShowNewPass(!showNewPass)}
                        tabIndex={-1}
                      >
                        {showNewPass ? "👁️" : "👁️‍🗨️"}
                      </button>
                    </div>
                  </label>

                  <label>
                    <span className="form-label-title">
                      Konfirmasi Kata Sandi Baru <span className="req-star">*</span>
                    </span>
                    <input
                      required
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ketik ulang kata sandi baru"
                    />
                  </label>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    marginTop: "20px",
                  }}
                >
                  <button type="submit" className="primary">
                    <Icon name="check" size={17} /> Perbarui Kata Sandi
                  </button>
                </div>
              </form>

              {/* Sesi Login Aktif */}
              <div style={{ marginTop: "auto", paddingTop: "24px", borderTop: "1px solid #f1f5f9" }}>
                <h4 style={{ fontSize: "14px", fontWeight: 700, color: "#0C1446", margin: "0 0 4px" }}>
                  Sesi Login & Perangkat Terhubung
                </h4>
                <p style={{ fontSize: "12px", color: "#64748b", margin: "0 0 12px" }}>
                  Perangkat yang saat ini sedang aktif mengakses akun SIMPRES FMIPA milikmu.
                </p>

                <div className="settings-session-box">
                  <div className="settings-session-icon">
                    <Icon name="settings" size={20} />
                  </div>
                  <div className="settings-session-info">
                    <b>Peramban Web Aktif (Sesi Ini)</b>
                    <span>Windows 11 • Google Chrome • Akses Terakhir: Beberapa detik lalu</span>
                  </div>
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: 700,
                      color: "#16a34a",
                      background: "#f0fdf4",
                      border: "1px solid #bbf7d0",
                      padding: "4px 10px",
                      borderRadius: "9999px",
                    }}
                  >
                    Aktif Sekarang
                  </span>
                </div>

                <div className="settings-security-note">
                  <div className="settings-security-note-icon">
                    <Icon name="check" size={16} />
                  </div>
                  <div className="settings-security-note-text">
                    <b>Keamanan Akun Terproteksi SSO FMIPA Unud</b>
                    <span>
                      Akun SIMPRES terintegrasi dengan kredensial resmi Universitas Udayana.
                      Gunakan kata sandi unik dan perbarui secara berkala untuk menjaga keamanan data dan portofolio Anda.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default SettingsPage
