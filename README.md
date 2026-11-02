A<div align="center">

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
  <img src="https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
</p>

**Platform web untuk mendokumentasikan, mengajukan, memverifikasi, dan mempublikasikan prestasi mahasiswa FMIPA.**

[🌐 Buka Aplikasi](https://simpres-fmipa.vercel.app/) · [📁 Repository](https://github.com/yokkss/simpres-fmipa) · [🤝 Kontributor](https://github.com/yokkss/simpres-fmipa/graphs/contributors)

</div>

---

## 📖 Tentang Proyek

**SIMPRES FMIPA** merupakan proyek aplikasi web dalam bidang **Rekayasa Perangkat Lunak (RPL)** yang berfokus pada pengelolaan informasi prestasi mahasiswa di lingkungan Fakultas Matematika dan Ilmu Pengetahuan Alam, Universitas Udayana.

Aplikasi ini dirancang untuk memudahkan mahasiswa dalam memperoleh informasi lomba dan mengajukan prestasi, sekaligus menyediakan alur bagi pengelola/admin untuk meninjau pengajuan dan mengelola publikasi informasi prestasi.

### 🎯 Tujuan

- Memusatkan informasi dan dokumentasi prestasi mahasiswa.
- Memudahkan pengajuan dan peninjauan data prestasi.
- Memperluas akses informasi kompetisi serta kegiatan mahasiswa.
- Mendukung publikasi pencapaian mahasiswa FMIPA.
- Menyediakan antarmuka yang mudah digunakan di berbagai ukuran layar.

## ✨ Fitur Utama

| Modul | Deskripsi |
| --- | --- |
| 🏅 **Pengajuan Prestasi** | Mahasiswa mengisi informasi prestasi dan melampirkan informasi dokumen pendukung. |
| ✅ **Review & Verifikasi** | Admin meninjau pengajuan dan mengatur status persetujuan atau penolakan beserta catatannya. |
| 🏆 **Informasi Kompetisi** | Menampilkan daftar lomba, kategori, penyelenggara, serta tenggat waktu. |
| 📮 **Pengajuan Informasi Lomba** | Pengajuan informasi kompetisi untuk ditinjau sebelum dipublikasikan ke daftar lomba. |
| 📰 **Berita & Publikasi** | Menampilkan artikel dan informasi pencapaian mahasiswa. |
| 👥 **Mode Mahasiswa & Admin** | Alur antarmuka yang dibedakan berdasarkan peran pengguna. |
| 💾 **Penyimpanan Lokal** | Menyimpan perubahan data simulasi pada `localStorage` browser. |

> **Catatan:** Proyek saat ini menggunakan data awal (*mock data*) dan state yang disimpan pada browser melalui `localStorage`. Mode autentikasi/peran dan alur persetujuan dalam versi ini tidak boleh dianggap sebagai sistem keamanan atau verifikasi backend produksi. Data tidak otomatis tersinkron antarperangkat maupun antarpengguna.

## 🛠️ Teknologi

| Teknologi | Kegunaan |
| --- | --- |
| **React 19** | Membangun antarmuka berbasis komponen. |
| **TypeScript 5.7** | Menambahkan tipe statis untuk pemeliharaan kode. |
| **Vite 8** | Development server dan proses build. |
| **Tailwind CSS 4** | Styling antarmuka. |
| **React Router 7** | Navigasi halaman pada aplikasi. |
| **Vercel** | Hosting aplikasi pada tautan demo. |

## 🚀 Menjalankan Proyek Secara Lokal

### Prasyarat

- **Node.js** versi yang kompatibel dengan Vite 8 (Node.js 20.19+ atau 22.12+)
- **npm**
- **Git**

### 1. Clone repository

```bash
git clone https://github.com/yokkss/simpres-fmipa.git
cd simpres-fmipa
```

### 2. Instal dependensi

```bash
npm install
```

### 3. Jalankan aplikasi

```bash
npm run dev
```

Buka alamat lokal yang ditampilkan Vite di terminal (umumnya `http://localhost:5173`).

### 4. Build untuk produksi

```bash
npm run build
```

Untuk melihat hasil build secara lokal:

```bash
npm run preview
```

### Perintah yang tersedia

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan development server. |
| `npm run build` | Membuat build produksi. |
| `npm run preview` | Melihat hasil build secara lokal. |
| `npm run format` | Menjalankan `oxfmt` pada folder `src`. |

## 🗂️ Gambaran Struktur Proyek

```text
simpres-fmipa/
├── public/                # Berkas publik
├── src/                   # Source code aplikasi
│   ├── context/           # State dan logika global aplikasi
│   ├── services/          # Data awal / mock data
│   ├── App.tsx            # Komponen utama dan provider aplikasi
│   └── main.tsx           # Entry point React
├── index.html             # HTML utama
├── package.json           # Dependensi dan scripts
├── tsconfig.json          # Konfigurasi TypeScript
├── vite.config.ts         # Konfigurasi Vite
└── vercel.json            # Konfigurasi deployment Vercel
```

## 🔄 Gambaran Alur Penggunaan

1. **Mahasiswa** mengakses aplikasi, melihat informasi lomba dan prestasi, lalu mengisi pengajuan.
2. **Pengajuan** masuk ke daftar review dalam state aplikasi.
3. **Admin** meninjau informasi serta menetapkan status pengajuan.
4. **Informasi yang disetujui** dapat digunakan dalam alur pengelolaan dan publikasi yang tersedia pada aplikasi.

> Pada versi prototipe, alur tersebut disimulasikan di browser. Implementasi backend, autentikasi nyata, penyimpanan dokumen, dan database terpusat diperlukan sebelum digunakan untuk data operasional sungguhan.

## 🌐 Demo

Akses aplikasi melalui:

### **[simpres-fmipa.vercel.app](https://simpres-fmipa.vercel.app/)**

## 🧭 Rencana Pengembangan

Beberapa kemungkinan pengembangan berikut **belum dinyatakan sebagai fitur yang tersedia**:

- [ ] Integrasi backend API dan database terpusat.
- [ ] Autentikasi pengguna dan kontrol akses berbasis peran di server.
- [ ] Penyimpanan dokumen pendukung yang aman.
- [ ] Riwayat audit untuk verifikasi prestasi.
- [ ] Pengujian otomatis dan pipeline CI/CD.

## 🤝 Kontribusi

Kontribusi pengembangan dapat dilakukan melalui branch terpisah dan Pull Request.

1. Fork repository atau minta akses sebagai collaborator.
2. Buat branch baru: `git checkout -b fitur/nama-fitur`.
3. Lakukan perubahan, lalu commit dengan pesan yang jelas.
4. Push branch dan buat Pull Request ke branch `main`.

Lihat daftar kontributor GitHub di [Contributors](https://github.com/yokkss/simpres-fmipa/graphs/contributors).

## 👨‍💻 Pengembang

Dikembangkan sebagai proyek **Rekayasa Perangkat Lunak (RPL)** untuk konteks FMIPA Universitas Udayana.

Pemilik repository: **[@yokkss](https://github.com/yokkss)**

## 📄 Lisensi

Belum ada berkas `LICENSE` yang teridentifikasi pada root repository saat README ini disusun. Hak penggunaan, modifikasi, dan distribusi mengikuti ketentuan pemilik proyek sampai lisensi ditetapkan.

---

<div align="center">
  <strong>SIMPRES FMIPA</strong><br />
  <sub>Mendokumentasikan prestasi, menginspirasi pencapaian.</sub>
</div>
