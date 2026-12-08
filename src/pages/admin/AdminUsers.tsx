import React, { useCallback, useEffect, useState } from "react"
import Icon from "../../components/ui/Icon"
import { useApp } from "../../context/AppContext"
import {
  ACCOUNT_ROLE_LABEL,
  accountRole,
  demoteStaff,
  listAccounts,
  setAccountBlocked,
  type ManagedAccount,
} from "../../services/staffManagement"

type PendingAction =
  | { kind: "block"; account: ManagedAccount }
  | { kind: "unblock"; account: ManagedAccount }
  | { kind: "toStaff"; account: ManagedAccount }

const ROLE_STYLE: Record<ReturnType<typeof accountRole>, React.CSSProperties> = {
  superAdmin: { background: "#eef2ff", color: "#3730a3", borderColor: "#c7d2fe" },
  staff: { background: "#ecfdf5", color: "#047857", borderColor: "#a7f3d0" },
  inactiveStaff: { background: "#f8fafc", color: "#64748b", borderColor: "#e2e8f0" },
  student: { background: "#f0f9ff", color: "#0369a1", borderColor: "#bae6fd" },
  other: { background: "#f8fafc", color: "#64748b", borderColor: "#e2e8f0" },
}

const BLOCKED_STYLE: React.CSSProperties = { background: "#fef2f2", color: "#b91c1c", borderColor: "#fecaca" }

const MODAL_TEXT: Record<PendingAction["kind"], { title: string; body: string; confirm: string; tone: string }> = {
  block: {
    title: "Nonaktifkan akun ini?",
    body: "Akun tidak bisa login dan langsung kehilangan akses, termasuk sesi yang sedang terbuka. Data prestasi dan riwayatnya tetap tersimpan. Akun bisa diaktifkan kembali kapan saja.",
    confirm: "Ya, Nonaktifkan",
    tone: "red",
  },
  unblock: {
    title: "Aktifkan kembali akun ini?",
    body: "Akun bisa login lagi dengan kata sandi yang sama dan mendapatkan kembali akses sesuai rolenya.",
    confirm: "Ya, Aktifkan",
    tone: "green",
  },
  toStaff: {
    title: "Turunkan menjadi Staf?",
    body: "Akun ini tidak lagi bisa membuka Statistik, Analitik, dan halaman Kelola Pengguna. Akses verifikasi dan publikasi tetap ada.",
    confirm: "Ya, Turunkan",
    tone: "red",
  },
}

/** Super Admin only: search accounts, block or unblock them, and demote Super Admins. */
export const AdminUsers: React.FC = () => {
  const { currentUser } = useApp()
  const [query, setQuery] = useState("")
  const [accounts, setAccounts] = useState<ManagedAccount[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [pending, setPending] = useState<PendingAction | null>(null)
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState("")
  const [notice, setNotice] = useState("")

  const load = useCallback(async (search: string) => {
    setLoading(true)
    setLoadError("")
    try {
      setAccounts(await listAccounts(search))
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Daftar akun belum dapat dimuat.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => void load(query), 300)
    return () => window.clearTimeout(timer)
  }, [query, load])

  useEffect(() => {
    if (!pending) return
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !saving) setPending(null) }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [pending, saving])

  const open = (action: PendingAction) => {
    setActionError("")
    setPending(action)
  }

  const confirm = async () => {
    if (!pending || saving) return
    setSaving(true)
    setActionError("")
    const name = pending.account.full_name || pending.account.email
    try {
      if (pending.kind === "block") {
        await setAccountBlocked(pending.account.user_id, true)
        setNotice(`Akun ${name} telah dinonaktifkan.`)
      } else if (pending.kind === "unblock") {
        await setAccountBlocked(pending.account.user_id, false)
        setNotice(`Akun ${name} telah diaktifkan kembali.`)
      } else {
        await demoteStaff(pending.account.user_id)
        setNotice(`${name} diturunkan dari Super Admin menjadi Staf.`)
      }
      setPending(null)
      await load(query)
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Perubahan belum tersimpan.")
    } finally {
      setSaving(false)
    }
  }

  const total = accounts[0]?.total_count ?? 0
  const modalText = pending ? MODAL_TEXT[pending.kind] : null

  return (
    <section className="card admin-verification-section">
      <div className="verification-card-header">
        <div className="verification-title-area">
          <h2>Kelola Pengguna & Role</h2>
          <p>
            Cari akun berdasarkan email, nama, atau NIM, lalu nonaktifkan atau aktifkan kembali aksesnya.
            Akun mahasiswa dan akun staf selalu terpisah.
          </p>
        </div>
        <div className="admin-search-box">
          <Icon name="search" size={16} />
          <input
            type="text"
            placeholder="Cari email, nama, atau NIM..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Cari akun"
          />
          {query && (
            <button className="search-clear-btn" onClick={() => setQuery("")} aria-label="Hapus pencarian">
              ×
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div className="admin-toast-banner" role="status">
          <Icon name="check" size={18} />
          <span>{notice}</span>
          <button onClick={() => setNotice("")} aria-label="Tutup notifikasi">×</button>
        </div>
      )}
      {loadError && <p role="alert" className="form-message" style={{ margin: "16px 24px", color: "#b91c1c" }}>{loadError}</p>}
      {total > accounts.length && (
        <p role="status" style={{ margin: "12px 24px 0", fontSize: "13px", color: "#64748b" }}>
          Menampilkan {accounts.length} dari {total} akun. Persempit pencarian untuk menemukan akun lain.
        </p>
      )}

      <div className="table-wrap">
        <table className="verification-modern-table">
          <thead>
            <tr>
              <th>Akun</th>
              <th style={{ width: "140px" }}>NIM</th>
              <th style={{ width: "190px" }}>Role</th>
              <th style={{ width: "150px" }}>ID Login</th>
              <th style={{ width: "240px", textAlign: "right" }}>Tindakan</th>
            </tr>
          </thead>
          <tbody>
            {loading && accounts.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: "center", padding: "28px", color: "#64748b" }}>Memuat akun…</td></tr>
            ) : accounts.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: "center", padding: "28px", color: "#64748b" }}>Tidak ada akun yang cocok.</td></tr>
            ) : accounts.map((account) => {
              const role = accountRole(account)
              const isSelf = account.user_id === currentUser?.id
              return (
                <tr key={account.user_id} className="verification-item-row">
                  <td>
                    <strong style={{ display: "block", color: "#0f172a" }}>{account.full_name || "Tanpa nama"}</strong>
                    <small style={{ color: "#64748b" }}>{account.email}</small>
                  </td>
                  <td>{account.nim || "—"}</td>
                  <td>
                    <span style={{ display: "inline-flex", gap: "6px", flexWrap: "wrap" }}>
                      <span className="modal-meta-pill" style={{ ...ROLE_STYLE[role], border: "1px solid", fontWeight: 700 }}>
                        {ACCOUNT_ROLE_LABEL[role]}
                      </span>
                      {account.blocked && (
                        <span className="modal-meta-pill" style={{ ...BLOCKED_STYLE, border: "1px solid", fontWeight: 700 }}>
                          Nonaktif
                        </span>
                      )}
                    </span>
                  </td>
                  <td>{account.administrator_id ? <code>{account.administrator_id}</code> : "—"}</td>
                  <td style={{ textAlign: "right" }}>
                    {isSelf ? (
                      <small style={{ color: "#64748b" }}>Akun Anda</small>
                    ) : account.blocked ? (
                      <button type="button" className="btn-modal-approve" onClick={() => open({ kind: "unblock", account })}>
                        <Icon name="check" size={14} />
                        <span>Aktifkan Kembali</span>
                      </button>
                    ) : (
                      <div style={{ display: "inline-flex", gap: "8px", flexWrap: "wrap", justifyContent: "flex-end" }}>
                        {role === "superAdmin" && (
                          <button type="button" className="btn-modal-cancel" onClick={() => open({ kind: "toStaff", account })}>
                            Turunkan jadi Staf
                          </button>
                        )}
                        <button type="button" className="btn-modal-reject" onClick={() => open({ kind: "block", account })}>
                          Nonaktifkan
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {pending && modalText && (
        <div
          className="admin-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="role-modal-title"
          onClick={(e) => { if (e.target === e.currentTarget && !saving) setPending(null) }}
        >
          <div className="admin-modal-box" style={{ maxWidth: "460px" }}>
            <div className="admin-modal-header">
              <div className={`modal-header-icon-wrap ${modalText.tone}`}>
                <Icon name={pending.kind === "unblock" ? "check" : "alert"} size={22} />
              </div>
              <div className="modal-header-text">
                <h3 id="role-modal-title">{modalText.title}</h3>
                <p>{pending.account.full_name || pending.account.email}</p>
              </div>
              <button type="button" className="admin-modal-close" onClick={() => setPending(null)} disabled={saving} aria-label="Tutup">
                <Icon name="close" size={18} />
              </button>
            </div>
            <div className="admin-modal-body" style={{ padding: "20px 24px" }}>
              <p style={{ fontSize: "14px", color: "#334155", lineHeight: 1.6, margin: 0 }}>{modalText.body}</p>
              {actionError && <p role="alert" style={{ color: "#b91c1c", marginTop: "12px" }}>{actionError}</p>}
            </div>
            <div className="admin-modal-footer">
              <button type="button" className="btn-modal-cancel" onClick={() => setPending(null)} disabled={saving}>
                Batal
              </button>
              <button
                type="button"
                className={pending.kind === "unblock" ? "btn-modal-approve" : "btn-modal-reject"}
                onClick={confirm}
                disabled={saving}
              >
                {saving ? "Menyimpan…" : modalText.confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default AdminUsers
