# Login staf (Super Admin dan Staf)

Status per 1 Desember 2026: **aktif di production**.

## Alur

1. Form **Admin / Staf** di `src/components/common/AuthModal.tsx` mengirim `{ id, password }` ke `/api/staff-login`.
2. `api/staff-login.ts` (Vercel) atau `server/studentLoginProxy.ts` (dev lokal) membuang header dari klien, lalu meneruskan permintaan ke edge function `staff-login` dengan header `x-simpres-proxy-secret` dan `x-simpres-client-ip` (IP dari Vercel atau koneksi lokal).
3. `supabase/functions/staff-login/index.ts`:
   - mencocokkan secret proxy secara constant-time (HMAC),
   - membatasi percobaan per ID dan per IP lewat `server_take_staff_login_attempt` (5 percobaan per 15 menit per kunci),
   - mencari akun dari ID administrator (`server_find_staff_by_administrator_id`),
   - mensyaratkan email terkonfirmasi, kata sandi benar, dan role `admin`/`petugas` yang aktif,
   - mengembalikan token sesi. Semua kegagalan dibalas 401 dengan pesan yang sama (anti-enumerasi).
4. Frontend memanggil `supabase.auth.setSession`, lalu `AppContext` membaca role dari database. Pengalihan ke Panel Admin terjadi setelah role terbaca, bukan dari tab yang dipilih.

## Konfigurasi

| Tempat | Nilai |
| --- | --- |
| Supabase Edge Function secrets | `STUDENT_LOGIN_PROXY_SECRET`, `STUDENT_LOGIN_HMAC_SECRET` (dipakai bersama `student-login` dan `competition-otp`) |
| Vercel env | `VITE_SUPABASE_URL`, `STUDENT_LOGIN_PROXY_SECRET` |
| Deploy function | `verify_jwt = false`; keamanan berasal dari secret proxy |

## Peran

| Role di `staff_roles` | Nama di UI | Akses |
| --- | --- | --- |
| `admin` | Super Admin | Semua fitur, termasuk Statistik, Analitik, dan Kelola Pengguna |
| `petugas` | Staf | Semua fitur admin kecuali Statistik, Analitik, dan Kelola Pengguna |

- Akun mahasiswa dan akun staf **selalu terpisah** (trigger `separate_staff_account` / `separate_student_account`), sehingga seseorang tidak bisa memverifikasi prestasinya sendiri.
- Membuat akun staf: buat user di Supabase Auth (email terkonfirmasi), lalu panggil `create_staff_with_administrator_id(user_id, 'petugas', '<id-login>')` sebagai Super Admin.
- Super Admin dapat menonaktifkan atau mengaktifkan kembali akun mana pun dan menurunkan Super Admin menjadi Staf dari halaman **Kelola Pengguna** (`admin_set_account_blocked`, `admin_demote_staff`). Super Admin aktif terakhir tidak dapat diturunkan atau dinonaktifkan, dan setiap perubahan role tercatat di `simpres_private.staff_role_events`.

## Belum dikerjakan

- Rotasi secret proxy dan HMAC.
- Pembersihan berkala tabel `simpres_private.staff_login_limits`.
- Tes otomatis untuk limiter dan alur login.
