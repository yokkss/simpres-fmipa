import { useEffect, useState } from "react"
import { supabase } from "../../services/supabase"

export function AchievementPhotoConsent({ achievementId }: { achievementId: string }) {
  const [consent, setConsent] = useState<boolean>()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!supabase) return
    let active = true
    void supabase.from("achievement_photo_consents").select("consent")
      .eq("achievement_id", achievementId).maybeSingle().then(({ data, error }) => {
        if (!active) return
        if (error) setError("Izin publikasi belum bisa dimuat.")
        else setConsent(Boolean(data?.consent))
      })
    return () => { active = false }
  }, [achievementId])

  const withdraw = async () => {
    if (!supabase || saving) return
    setSaving(true)
    setSaved(false)
    setError("")
    try {
      const { error } = await supabase.rpc("set_achievement_photo_consent", {
        p_achievement_id: achievementId, p_consent: false,
      })
      if (error) throw error
      setConsent(false)
      setSaved(true)
    } catch {
      setError("Izin publikasi belum tersimpan. Coba lagi.")
    } finally {
      setSaving(false)
    }
  }

  if (consent === undefined && !error) return null

  return (
    <div className="mt-3 space-y-1 rounded-xl border border-slate-200 p-3">
      {consent && (
        <>
          <p className="text-xs text-slate-600">Foto ini dapat digunakan sebagai sampul berita publik.</p>
          <button type="button" className="secondary" disabled={saving} onClick={() => void withdraw()}>
            {saving ? "Memperbarui…" : "Hentikan penggunaan foto di berita"}
          </button>
        </>
      )}
      {consent === false && <p className="text-xs text-slate-600">Foto ini tersedia untuk verifikasi.</p>}
      {saved && <p role="status" className="text-xs">Penggunaan foto untuk berita sudah dinonaktifkan.</p>}
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
    </div>
  )
}
