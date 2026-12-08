import React, { useState, useEffect, useRef } from "react"
import Icon from "../../components/ui/Icon"
import { PageHeader } from "../../components/common/PageHeader"
import { CustomDropdown } from "../../components/ui/CustomDropdown"
import { useApp } from "../../context/AppContext"

import {
  STUDENT_PROGRAMS as PRODI_OPTIONS, getStudentAccount, saveStudentProfile, changeStudentPassword,
  saveStudentAvatar, setStudentNotification, type NotificationKey, type StudentAccount,
} from "../../services/accountSettings"

export const SettingsPage: React.FC = () => {
  const { currentUser, setCurrentUser, avatarUrl, setAvatarUrl } = useApp()
  const [tab, setTab] = useState<"profile" | "notifications" | "security">(
    "profile",
  )
  const [saved, setSaved] = useState(false)
  const [passwordSaved, setPasswordSaved] = useState(false)

  const [account, setAccount] = useState<StudentAccount | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [reload, setReload] = useState(0)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [profileError, setProfileError] = useState("")
  const [passwordError, setPasswordError] = useState("")
  const activeId = useRef(currentUser?.id)
  activeId.current = currentUser?.id
  const mounted = useRef(false)
  useEffect(() => { mounted.current = true; return () => { mounted.current = false } }, [])

  const [nama, setNama] = useState("")
  const [nim, setNim] = useState("")
  const [prodi, setProdi] = useState("")
  const [angkatan, setAngkatan] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")

  const fillProfile = (value: StudentAccount) => {
    setNama(value.name); setNim(value.nim); setProdi(value.prodi)
    setAngkatan(String(value.entryYear)); setEmail(value.email); setPhone(value.phone)
  }

  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError("")
    setAccount(null)
    setSaved(false)
    setPasswordSaved(false)
    setProfileError("")
    setPasswordError("")
    setNama(""); setNim(""); setProdi(""); setAngkatan(""); setEmail(""); setPhone("")
    setOldPassword(""); setNewPassword(""); setConfirmPassword("")
    const id = currentUser?.id
    if (!id) { setLoading(false); return }
    getStudentAccount(id).then((value) => {
      if (!active || activeId.current !== id) return
      setAccount(value)
      fillProfile(value)
      setCurrentUser((previous) => previous?.id === value.id ? { ...previous, ...value } : previous)
    }).catch((error) => {
      if (active) setLoadError(error instanceof Error ? error.message : "Data akun gagal dimuat.")
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [currentUser?.id, reload, setCurrentUser])

  const [savingPreference, setSavingPreference] = useState(false)
  const [preferenceError, setPreferenceError] = useState("")
  const [savingAvatar, setSavingAvatar] = useState(false)
  const [avatarError, setAvatarError] = useState("")
  const preferences = currentUser?.notifications

  const changePreference = async (key: NotificationKey, enabled: boolean) => {
    if (!account || !preferences || savingPreference) return
    const id = account.id
    setSavingPreference(true)
    setPreferenceError("")
    try {
      await setStudentNotification(id, key, enabled)
      setCurrentUser((user) => user?.id === id && user.notifications
        ? { ...user, notifications: { ...user.notifications, [key]: enabled } }
        : user)
    } catch (error) {
      setPreferenceError((error as Error).message)
    } finally {
      setSavingPreference(false)
    }
  }

  const changeAvatar = async (file?: File) => {
    if (!account || savingAvatar) return
    const id = account.id
    setSavingAvatar(true)
    setAvatarError("")
    try {
      await saveStudentAvatar(id, file)
      if (mounted.current && activeId.current === id) setAvatarUrl(file ? URL.createObjectURL(file) : "")
    } catch (error) {
      setAvatarError((error as Error).message)
    } finally {
      setSavingAvatar(false)
    }
  }

  // Password States
  const [oldPassword, setOldPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showOldPass, setShowOldPass] = useState(false)
  const [showNewPass, setShowNewPass] = useState(false)

  const busy = loading || savingProfile || savingPassword || !account

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy || !account) return
    const id = account.id
    setSaved(false)
    setProfileError("")
    setSavingProfile(true)
    try {
      const updated = await saveStudentProfile(id, { name: nama, prodi, entryYear: Number(angkatan), phone })
      if (!mounted.current || activeId.current !== id) return
      setAccount(updated)
      fillProfile(updated)
      setCurrentUser((previous) => previous?.id === id ? { ...previous, ...updated } : previous)
      setSaved(true)
    } catch (error) {
      if (mounted.current && activeId.current === id) setProfileError(error instanceof Error ? error.message : "Profil gagal disimpan.")
    } finally {
      if (mounted.current) setSavingProfile(false)
    }
  }

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy || !account) return
    const id = account.id
    setPasswordSaved(false)
    setPasswordError("")
    setSavingPassword(true)
    try {
      await changeStudentPassword(id, oldPassword, newPassword, confirmPassword)
      if (!mounted.current || activeId.current !== id) return
      setPasswordSaved(true)
      setOldPassword("")
      setNewPassword("")
      setConfirmPassword("")
      setShowOldPass(false)
      setShowNewPass(false)
    } catch (error) {
      if (mounted.current && activeId.current === id) setPasswordError(error instanceof Error ? error.message : "Kata sandi gagal diperbarui.")
    } finally {
      if (mounted.current) setSavingPassword(false)
    }
  }

  return (
    <div className="settings-page-wrapper">
      <PageHeader
        eyebrow="AKUN MAHASISWA"
        title="Pengaturan Profil"
        description="Kelola informasi identitas mahasiswa, preferensi notifikasi, dan keamanan akun SIMPRES FMIPA."
      />

      {loading && <p role="status">Memuat identitas akun...</p>}
      {loadError && <div role="alert" className="form-message">
        <span>{loadError}</span>{" "}
        <button type="button" className="secondary" onClick={() => setReload((value) => value + 1)}>Coba lagi</button>
      </div>}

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
                <div className="settings-save-banner" role="status">
                  <Icon name="check" size={18} />
                  <span>Perubahan profil berhasil disimpan dengan sukses!</span>
                </div>
              )}

              {profileError && <p role="alert" className="form-message">{profileError}</p>}

              {/* Avatar Box */}
              <div className="settings-avatar-edit-box">
                <div className="settings-avatar-edit-preview">
                  {avatarUrl ? <img src={avatarUrl} alt="Foto profil" className="settings-avatar-edit-image" /> : (                    nama
                    .split(" ")
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join("")
                    .toUpperCase() || "AP"
                  )}
                </div>
                <div className="settings-avatar-edit-info">
                  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                    <label className="secondary cursor-pointer">
                      <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp"
                        disabled={busy || savingAvatar}
                        onChange={(event) => {
                          const file = event.currentTarget.files?.[0]
                          event.currentTarget.value = ""
                          if (file) void changeAvatar(file)
                        }}
                      />
                      <Icon name="upload" size={15} /> {savingAvatar ? "Menyimpan foto…" : "Unggah Foto Baru"}
                    </label>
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
                      disabled={busy || savingAvatar || !avatarUrl}
                      onClick={() => void changeAvatar()}
                    >
                      Reset Foto
                    </button>
                  </div>
                  {avatarError && <p role="alert">{avatarError}</p>}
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
                      disabled={busy}
                      maxLength={200}
                      autoComplete="name"
                      value={nama}
                      onChange={(e) => { setNama(e.target.value); setSaved(false) }}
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
                      readOnly
                      aria-describedby="settings-nim-note"
                      placeholder="NIM akun"
                    />
                    <small id="settings-nim-note">NIM digunakan untuk login dan tidak diubah dari halaman ini.</small>
                  </label>

                  <div className="form-field-group">
                    <span className="form-label-title">
                      Program Studi <span className="req-star">*</span>
                    </span>
                    <CustomDropdown
                      disabled={busy}
                      options={PRODI_OPTIONS}
                      value={prodi}
                      onChange={(value) => { setProdi(value); setSaved(false) }}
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
                      disabled={busy}
                      type="number"
                      min={1900}
                      max={2200}
                      step={1}
                      value={angkatan}
                      onChange={(e) => { setAngkatan(e.target.value); setSaved(false) }}
                      placeholder="Contoh: 2023"
                    />
                  </label>

                  <label>
                    <span className="form-label-title">
                      Email Akun <span className="req-star">*</span>
                    </span>
                    <input
                      required
                      type="email"
                      value={email}
                      readOnly
                      aria-describedby="settings-email-note"
                      placeholder="Email akun terdaftar"
                    />
                    <small id="settings-email-note">Email terdaftar pada akun dan tidak diubah bersama profil.</small>
                  </label>

                  <label>
                    <span className="form-label-title">
                      Nomor WhatsApp / HP Aktif <span className="req-star">*</span>
                    </span>
                    <input
                      required
                      type="tel"
                      disabled={busy}
                      maxLength={32}
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => { setPhone(e.target.value); setSaved(false) }}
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
                    disabled={busy}
                    onClick={() => {
                      if (account) fillProfile(account)
                      setSaved(false)
                      setProfileError("")
                    }}
                  >
                    Batal
                  </button>
                  <button type="submit" className="primary" disabled={busy} aria-busy={savingProfile}>
                    <Icon name="check" size={17} /> {savingProfile ? "Menyimpan profil..." : "Simpan Perubahan Profil"}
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

              {preferenceError && <p role="alert">{preferenceError}</p>}
              {savingPreference && <p role="status">Menyimpan preferensi…</p>}
              <div className="settings-toggle-list">
                <div className="settings-toggle-row">
                  <div className="settings-toggle-text">
                    <b>Pemberitahuan Status Verifikasi Prestasi</b>
                    <span>
                      Lihat hasil verifikasi dan catatan admin melalui ikon lonceng.
                    </span>
                  </div>
                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      disabled={busy || savingPreference || !preferences}
                      checked={preferences?.notify_reviews ?? false}
                      onChange={(e) => void changePreference("notify_reviews", e.target.checked)}
                    />
                    <span className="settings-slider" />
                  </label>
                </div>

                <div className="settings-toggle-row">
                  <div className="settings-toggle-text">
                    <b>Informasi Kompetisi & Lomba Baru FMIPA</b>
                    <span>
                      Lihat lomba aktif yang diterbitkan dalam tujuh hari terakhir.
                    </span>
                  </div>
                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      disabled={busy || savingPreference || !preferences}
                      checked={preferences?.notify_competitions ?? false}
                      onChange={(e) => void changePreference("notify_competitions", e.target.checked)}
                    />
                    <span className="settings-slider" />
                  </label>
                </div>

                <div className="settings-toggle-row">
                  <div className="settings-toggle-text">
                    <b>Pengingat Batas Akhir (Deadline) Lomba</b>
                    <span>
                      Lihat lomba aktif dengan batas pendaftaran dalam tiga hari ke depan.
                    </span>
                  </div>
                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      disabled={busy || savingPreference || !preferences}
                      checked={preferences?.notify_deadlines ?? false}
                      onChange={(e) => void changePreference("notify_deadlines", e.target.checked)}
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
                  Pemberitahuan tersedia di ikon lonceng saat kamu masuk.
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

              {passwordError && <p role="alert" className="form-message">{passwordError}</p>}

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
                        disabled={busy}
                        autoComplete="current-password"
                        value={oldPassword}
                        onChange={(e) => { setOldPassword(e.target.value); setPasswordSaved(false) }}
                        placeholder="Masukkan kata sandi saat ini"
                        className="password-input-field"
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        aria-label={showOldPass ? "Sembunyikan kata sandi saat ini" : "Tampilkan kata sandi saat ini"}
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
                        disabled={busy}
                        minLength={8}
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(e) => { setNewPassword(e.target.value); setPasswordSaved(false) }}
                        placeholder="Minimal 8 karakter"
                        className="password-input-field"
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        aria-label={showNewPass ? "Sembunyikan kata sandi baru" : "Tampilkan kata sandi baru"}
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
                      disabled={busy}
                      minLength={8}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => { setConfirmPassword(e.target.value); setPasswordSaved(false) }}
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
                  <button type="submit" className="primary" disabled={busy} aria-busy={savingPassword}>
                    <Icon name="check" size={17} /> {savingPassword ? "Memperbarui kata sandi..." : "Perbarui Kata Sandi"}
                  </button>
                </div>
              </form>

              {/* Sesi Login Aktif */}
              <div style={{ marginTop: "auto", paddingTop: "24px", borderTop: "1px solid #f1f5f9" }}>
                <h4 style={{ fontSize: "14px", fontWeight: 700, color: "#0C1446", margin: "0 0 4px" }}>
                  Sesi Login Saat Ini
                </h4>
                <p style={{ fontSize: "12px", color: "#64748b", margin: "0 0 12px" }}>
                  Akun yang sedang digunakan untuk mengakses SIMPRES FMIPA.
                </p>

                <div className="settings-session-box">
                  <div className="settings-session-icon">
                    <Icon name="settings" size={20} />
                  </div>
                  <div className="settings-session-info">
                    <b>Peramban Web Aktif (Sesi Ini)</b>
                    <span>Sesi akun yang sedang digunakan pada aplikasi ini.</span>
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
                    <b>Keamanan Akun SIMPRES</b>
                    <span>
                      Perubahan kata sandi memerlukan kata sandi saat ini dan diproses melalui Supabase Auth.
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
