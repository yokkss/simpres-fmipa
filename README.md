<div align="center">

# 🏆 SIMPRES FMIPA

### Sistem Informasi Manajemen Prestasi Mahasiswa

**Fakultas Matematika dan Ilmu Pengetahuan Alam — Universitas Udayana**

<p>
  <a href="https://simpres-fmipa.vercel.app/"><img src="https://img.shields.io/badge/Live%20Demo-Kunjungi%20Website-2563EB?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" /></a>
  <a href="https://github.com/yokkss/simpres-fmipa"><img src="https://img.shields.io/badge/Source%20Code-GitHub-181717?style=for-the-badge&logo=github" alt="GitHub" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Supabase-Database%20%26%20Auth-3FCF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
</p>

**Platform web untuk mendokumentasikan, mengajukan, memverifikasi, dan mempublikasikan prestasi mahasiswa FMIPA.**

[🌐 Buka Aplikasi](https://simpres-fmipa.vercel.app/) · [📁 Repository](https://github.com/yokkss/simpres-fmipa) · [🤝 Kontributor](https://github.com/yokkss/simpres-fmipa/graphs/contributors)

</div>

---

## 📖 Tentang Proyek

**SIMPRES FMIPA** adalah proyek **Rekayasa Perangkat Lunak (RPL)** untuk mengelola informasi prestasi mahasiswa di lingkungan FMIPA Universitas Udayana. Mahasiswa mengajukan prestasi beserta berkas pendukung, staf fakultas memverifikasinya, lalu prestasi yang disetujui dapat diterbitkan sebagai berita.

## ✨ Fitur Utama

| Modul | Deskripsi |
| --- | --- |
| 🏅 **Pengajuan Prestasi** | Mahasiswa mengisi data prestasi, mengunggah sertifikat, foto, dan surat tugas (PDDIKTI). |
| 📁 **Portofolio** | Mahasiswa melihat status pengajuan dan mengunduh portofolio PDF. |
| ✅ **Verifikasi** | Staf menyetujui atau menolak pengajuan, memberi catatan, dan menetapkan hasil SKPI. |
| 🏆 **Informasi Lomba** | Daftar lomba aktif beserta kategori, penyelenggara, dan tenggat. |
| 📮 **Pengajuan Lomba** | Publik mengajukan informasi lomba dengan verifikasi OTP email, lalu ditinjau staf. |
| 📰 **Berita Prestasi** | Prestasi yang disetujui dapat diterbitkan sebagai berita dengan foto sampul. |
| 📊 **Statistik & Analitik** | Ringkasan prestasi per kategori, tingkat, dan program studi (khusus Super Admin). |
| 👥 **Kelola Pengguna** | Super Admin menonaktifkan atau mengaktifkan kembali akun dan menurunkan Super Admin menjadi Staf. |

### Peran pengguna

| Peran | Cara masuk | Akses |
| --- | --- | --- |
| **Mahasiswa** | NIM + kata sandi | Ajukan prestasi, portofolio, pengaturan akun |
| **Staf** (`petugas`) | ID administrator + kata sandi | Semua fitur admin kecuali Statistik, Analitik, dan Kelola Pengguna |
| **Super Admin** (`admin`) | ID administrator + kata sandi | Semua fitur |

Pendaftaran mahasiswa wajib memakai email `@student.unud.ac.id` yang memuat NIM, lalu dikonfirmasi lewat tautan email. Akun mahasiswa dan akun staf selalu terpisah.

## 🛠️ Teknologi

| Teknologi | Kegunaan |
| --- | --- |
| **React 19 + TypeScript** | Antarmuka berbasis komponen |
| **Vite 8 + Tailwind CSS 4** | Development server, build, dan styling |
| **React Router 7** | Navigasi halaman |
| **Supabase** | PostgreSQL dengan RLS, Auth, Storage, dan Edge Functions |
| **Vercel** | Hosting dan Vercel Functions (`api/`) sebagai proxy login dan OTP |
| **Brevo** | Pengiriman email OTP dan email konfirmasi pendaftaran (SMTP) |
| **jsPDF** | Ekspor portofolio PDF |

## 🚀 Menjalankan Proyek Secara Lokal

### Prasyarat

- **Node.js** 20.19+ atau 22.12+
- **npm** dan **Git**
- Akses ke project Supabase SIMPRES

### 1. Instal dependensi

```bash
git clone https://github.com/yokkss/simpres-fmipa.git
cd simpres-fmipa
npm install
```

### 2. Siapkan `.env.local`

```bash
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<publishable key>
# Dipakai proxy login lokal (server/studentLoginProxy.ts), minimal 32 karakter
STUDENT_LOGIN_PROXY_SECRET=<secret yang sama dengan di Supabase>
```

File `.env*` tidak di-commit dan tidak ikut terunggah ke Vercel.

### 3. Jalankan aplikasi

```bash
npm run dev
```

Buka `http://localhost:8443`. Login mahasiswa dan staf berjalan lewat proxy lokal. OTP pengajuan lomba hanya berjalan di Vercel (`api/competition-otp.ts`).

### Perintah yang tersedia

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Development server di port 8443 |
| `npm run build` | Build produksi ke `dist/` |
| `npm run preview` | Melihat hasil build secara lokal |
| `npm run typecheck` | Memeriksa tipe TypeScript (`src/` dan `tests/`) |
| `npm test` | Menjalankan tes di `tests/` dengan test runner bawaan Node (butuh Node 22.18+, yang bisa menjalankan file `.ts` langsung) |
| `npm run format` | Menjalankan `oxfmt` pada folder `src` |

## ☁️ Deploy

| Bagian | Cara deploy |
| --- | --- |
| Website + `api/` | Vercel CLI: `npx vercel@latest deploy --prod`. Repo GitHub belum tersambung ke Vercel, jadi push tidak memicu deploy. |
| Database | Migrasi di `supabase/migrations/`, diterapkan ke project Supabase |
| Edge Functions | `supabase/functions/*`, di-deploy dengan `verify_jwt = false` karena diamankan oleh secret proxy |

Variabel lingkungan Vercel: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `STUDENT_LOGIN_PROXY_SECRET`, `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`.
Secret Supabase Edge Functions: `STUDENT_LOGIN_PROXY_SECRET`, `STUDENT_LOGIN_HMAC_SECRET`.

## 🗂️ Struktur Proyek

```text
simpres-fmipa/
├── api/                   # Vercel Functions: proxy login mahasiswa, login staf, OTP lomba
├── server/                # Proxy login untuk development lokal
├── public/                # Logo, latar, dan font
├── scripts/               # Skrip bantu (pengaturan Supabase Auth)
├── src/
│   ├── components/        # Komponen UI (header, modal, dropdown, dll.)
│   ├── context/           # AppContext: sesi, role, dan aksi data Supabase
│   ├── hooks/             # Hook bersama
│   ├── pages/             # Halaman publik, mahasiswa, dan admin
│   ├── routes/            # Routing dan penjaga role
│   ├── services/          # Akses Supabase dan logika pendukung
│   └── types/             # Tipe aplikasi dan tipe database
├── supabase/
│   ├── functions/         # Edge Functions: student-login, staff-login, competition-otp, news-photo
│   └── migrations/        # Skema database, RLS, dan fungsi
├── index.html
├── vite.config.ts
└── vercel.json
```

## 🔄 Alur Penggunaan

1. **Mahasiswa** mendaftar dengan email kampus, mengonfirmasi email, lalu mengajukan prestasi beserta berkasnya.
2. **Staf** memeriksa berkas di Panel Admin, lalu menyetujui atau menolak dengan catatan dan hasil SKPI.
3. **Prestasi yang disetujui** masuk ke portofolio mahasiswa dan dapat diterbitkan sebagai berita.
4. **Publik** dapat mengajukan informasi lomba (dengan OTP email), yang kemudian ditinjau dan diterbitkan staf.

## 🧭 Rencana Pengembangan

- [ ] Perluas pengujian otomatis (tes RLS) dan tambahkan pipeline CI.
- [ ] Pagination antrean prestasi untuk data besar.
- [ ] Email pengirim dengan domain sendiri.

## 🤝 Kontribusi

1. Fork repository atau minta akses sebagai collaborator.
2. Buat branch baru: `git checkout -b fitur/nama-fitur`.
3. Lakukan perubahan, lalu commit dengan pesan yang jelas.
4. Push branch dan buat Pull Request ke branch `main`.

Lihat daftar kontributor di [Contributors](https://github.com/yokkss/simpres-fmipa/graphs/contributors).

## 👨‍💻 Pengembang

Dikembangkan sebagai proyek **Rekayasa Perangkat Lunak (RPL)** untuk FMIPA Universitas Udayana.

Pemilik repository: **[@yokkss](https://github.com/yokkss)**

## 📄 Lisensi

Belum ada berkas `LICENSE` di root repository. Hak penggunaan, modifikasi, dan distribusi mengikuti ketentuan pemilik proyek sampai lisensi ditetapkan.

---

<div align="center">
  <strong>SIMPRES FMIPA</strong><br />
  <sub>Mendokumentasikan prestasi, menginspirasi pencapaian.</sub>
</div>
