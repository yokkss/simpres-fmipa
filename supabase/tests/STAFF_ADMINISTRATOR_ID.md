# Rencana uji ID Administrator

Migrasi `20261105044723_staff_administrator_ids.sql` sudah diterapkan di proyek pengembangan dengan versi yang sama. Uji SQL satu transaksi dengan data dummy dan rollback lulus; uji dua koneksi belum dilakukan. Gunakan hanya proyek uji dengan izin, akun dummy terverifikasi, dan `READ COMMITTED`; jangan gunakan data resmi. Pengujian statis bukan bukti RLS, trigger, atau konkurensi.

## Persiapan dan bootstrap

- Sebelum penerapan, periksa semua baris `staff_roles`, termasuk nonaktif. Migrasi sengaja gagal jika ada staf: hentikan dan susun migrasi/backfill terpisah yang ditinjau, bukan membuat ID tebakan atau menghapus akun. Lock tabel mencegah staf baru masuk antara pemeriksaan dan pemasangan constraint. Migrasi ini harus dijalankan sebagai satu transaksi.
- Bootstrap admin pertama oleh operator database berwenang: akun Auth sudah ada, email sudah benar-benar terverifikasi, memiliki profil dan tidak memiliki profil mahasiswa. Dalam satu transaksi, operator membuat `staff_roles` admin aktif dan pemetaan ID yang sudah dinormalisasi; constraint tertunda memeriksa kelengkapan pada commit. Periksa event dengan aktor null dan `bootstrap_operator`; pencatatan identitas operator secara eksternal diperlukan karena label ini tidak membuktikan siapa operatornya. Jangan menaruh password atau secret dalam SQL, log, atau chat.
- Coba commit staf tanpa ID dan hapus ID tanpa menghapus staf dalam transaksi uji: keduanya harus gagal. Pastikan rollback membatalkan role, ID, dan event. `set_staff_role` lama untuk akun staf baru tanpa ID gagal pada commit; provisioning baru harus memakai `create_staff_with_administrator_id` atau bootstrap atomik tepercaya.

## Validasi dan akses

1. Admin aktif membuat petugas/admin terverifikasi melalui `create_staff_with_administrator_id`. Pastikan satu ID dan event terbentuk; akun mahasiswa, email belum terverifikasi, aktor nonadmin, ID null/kosong/terlalu pendek/panjang, karakter selain ASCII yang diizinkan, dan duplikat ditolak tanpa menyisakan role.
2. Uji `  Admin-01  ` dan `admin-01`: keduanya dinormalisasi menjadi `admin-01`, dan penggunaan pada dua akun harus ditolak. Uji huruf besar, spasi dalam ID, tab, Unicode, batas 3 dan 32 karakter, serta titik/garis bawah/tanda hubung pada karakter awal sesuai format yang disetujui.
3. Admin mengubah ID dengan `set_staff_administrator_id`; pastikan event lama/baru dan aktor benar. Uji ID yang sama, konflik, target tidak ada, petugas, mahasiswa, anon, admin nonaktif dan email belum terverifikasi. Staf nonaktif tetap mempunyai dan mereservasi ID; lookup login harus mengembalikan null sampai diaktifkan kembali. Perubahan ID tidak mengubah peran atau password.
4. `anon` dan `authenticated` tidak bisa SELECT/INSERT/UPDATE/DELETE pemetaan ataupun memanggil RPC lookup. `service_role` tidak bisa langsung membaca atau menulis tabel; boleh memanggil lookup server-only. Gunakan kunci/JWT hanya dalam test client tepercaya, jangan tampilkan dalam log. Verifikasi lookup hanya mengembalikan UUID staf aktif dan terverifikasi dan tidak mengembalikan email/password.
5. Uji perlindungan akun mahasiswa/staf dan admin terakhir tetap bekerja; secara khusus dua admin saling menonaktifkan saat ID diubah atau staf dibuat. Pastikan hanya aktor admin yang masih aktif setelah lock dapat melanjutkan.

## Konkurensi

Gunakan dua koneksi database terpisah. Siapkan fixture dummy secara terkontrol dan catat data yang tersisa; jangan menguji dengan data produksi.

1. Dua admin membuat staf berbeda memakai variasi ID yang ternormalisasi sama. Tahan transaksi pertama sebelum commit; transaksi kedua harus menunggu, lalu hanya satu yang berhasil. Jika transaksi pertama rollback, transaksi kedua dapat berhasil. Pastikan tidak ada role tanpa ID atau event untuk transaksi yang gagal.
2. Dua admin mengubah ID target berbeda ke ID yang sama; hanya satu transaksi boleh commit. Coba juga perubahan ID pada target yang sama, pembuatan staf bersamaan dengan demosi aktor, dan staf dinonaktifkan saat lookup login. Periksa hasil pada commit, bukan hanya respons fungsi.
3. Uji `REPEATABLE READ`/`SERIALIZABLE` untuk RPC mutasi: harus ditolak. Uji `SET CONSTRAINTS ... IMMEDIATE` dan rollback, pastikan peran tanpa ID tidak dapat tersimpan.

Login ID, pencarian email Auth dari UUID, sesi, pembatasan percobaan, pengiriman/verifikasi email, pembuatan akun staf, dan kontrol operator bootstrap belum dibuat. Server login harus mengembalikan respons umum dan membatasi percobaan per ID/IP, menjaga secret di server, dan memeriksa ulang peran ketika sesi dibuat. Menonaktifkan staf tidak otomatis mencabut token Auth yang sudah terbit; akses sensitif harus memeriksa peran terkini dan prosedur pencabutan sesi perlu disiapkan.
