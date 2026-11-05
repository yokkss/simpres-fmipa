# Rencana uji konkurensi OTP dan peran staf

Skenario ini **belum dijalankan**. Jalankan hanya setelah migrasi diterapkan pada database PostgreSQL/Supabase uji yang terisolasi. Gunakan dua koneksi database terpisah, isolasi `READ COMMITTED`, data dan akun dummy, serta transaksi singkat. Jangan pakai proyek produksi, OTP asli, email orang sungguhan, atau secret dalam catatan hasil. Pemeriksaan statis `node supabase/tests/check-migration.mjs` tidak menggantikan uji ini.

## OTP

Siapkan draf, challenge, dan HMAC dummy melalui fungsi yang diizinkan menggunakan layanan uji tepercaya. Pastikan kedua sesi selesai dengan `COMMIT` atau `ROLLBACK`; untuk respons `invalid`, lakukan **COMMIT** agar penghitung salah tidak dibatalkan.

1. **Dua verifikasi benar bersamaan:** mulai verifikasi challenge yang sama di kedua sesi sebelum transaksi pertama commit. Setelah sesi pertama commit, pastikan sesi kedua mengembalikan `invalid`, hanya satu submission tercipta, dan satu challenge serta draf ditandai terpakai.
2. **Percobaan salah bersamaan:** panggil verifikasi salah dari beberapa sesi untuk satu challenge, commit setiap respons, lalu periksa jumlah salah tepat maksimal tiga. Kode yang benar setelah tiga kegagalan harus mengembalikan `invalid`; tidak boleh ada submission. Uji juga kombinasi satu kode benar yang bersaing dengan kegagalan ketiga: hasil mengikuti urutan lock/commit, bukan lebih dari tiga kegagalan.
3. **Kedaluwarsa saat menunggu challenge:** tahan lock baris challenge di sesi A. Mulai verifikasi yang benar di B sebelum kedaluwarsa, biarkan B menunggu melewati kedaluwarsa, lalu commit A. B harus mengembalikan `invalid` tanpa membuat submission. Untuk mempercepat pada fixture dummy, operator dapat menyiapkan waktu penerbitan dan kedaluwarsa yang konsisten dengan constraint lima menit sebelum pengujian dimulai.
4. **Kedaluwarsa saat menunggu draf:** tahan lock baris draf di A, mulai verifikasi di B sebelum kedaluwarsa, tunggu hingga kedaluwarsa, dan lepaskan A. B harus mengembalikan `invalid`. Ini menguji bahwa waktu dibaca setelah *kedua* lock.
5. **Kirim ulang bersamaan:** dua sesi mengirim challenge baru untuk email dummy yang sama. Pastikan hanya satu berhasil dalam jendela 60 detik dan challenge lama menjadi tidak valid. Uji juga penerbitan yang menunggu verifikasi challenge lama: `issued_at` dan `expires_at` challenge baru harus mencerminkan waktu setelah penantian, selisih tepat lima menit.
6. **Rollback:** batalkan transaksi verifikasi sukses; pastikan submission maupun penanda penggunaan tidak tersimpan. Setelah itu verifikasi yang masih berlaku boleh diulangi dan hanya satu transaksi yang di-commit boleh membuat submission. Batalkan juga satu respons salah untuk memastikan tim memahami bahwa rollback membatalkan kenaikan penghitung; test client produksi wajib commit `invalid`.
7. **Hak dan isolasi:** `anon`/`authenticated` tidak dapat memanggil fungsi server-only; `service_role` tidak dapat menulis langsung challenge/draf atau submission, tetapi dapat memanggil wrapper yang ditujukan untuknya. Uji juga `REPEATABLE READ` dan `SERIALIZABLE`: ketiga fungsi terkait harus menolak isolasi selain `READ COMMITTED`, bukan memakai snapshot lama. Batasi percobaan lintas kode/email/IP di server; tiga percobaan SQL hanya berlaku per challenge.

## Admin terakhir

Siapkan dua admin dummy A dan B dengan profil, peran aktif dan email Auth terverifikasi. Gunakan sesi terautentikasi masing-masing dan claim `auth.uid()` yang sesuai; jangan gunakan `service_role` atau pemilik database untuk menyimulasikan identitas pengguna.

1. Di transaksi A, panggil `set_staff_role(B, 'petugas', true)` dan tahan commit. Bersamaan, di transaksi B panggil `set_staff_role(A, 'petugas', true)`; B harus menunggu lock bersama.
2. Commit A. B harus memeriksa ulang perannya setelah mendapat lock dan menolak aksinya karena B bukan admin lagi. Pastikan A masih admin aktif, B petugas, dan riwayat hanya mencatat perubahan yang di-commit. Ulangi dengan urutan sesi dibalik.
3. Ulangi menggunakan `p_active = false`, dan kombinasi demosi/nonaktif. Pastikan selalu ada setidaknya satu admin aktif terverifikasi pada seluruh transaksi yang berhasil.
4. Coba mengubah peran diri sendiri, mengubah tabel `staff_roles` langsung sebagai `authenticated` dan sebagai `service_role`, serta menggunakan isolasi selain `READ COMMITTED`. Semuanya harus ditolak. Pastikan jalur bootstrap operator pemilik database benar-benar terpisah, dilindungi dan diaudit.
5. Uji rollback transaksi pertama: transaksi kedua yang menunggu boleh melanjutkan bila aktornya masih admin dan aturan lain terpenuhi. Verifikasi hasil dan audit sesudah commit, bukan hanya pesan fungsi.

Perlindungan ini mengoordinasikan perubahan melalui `set_staff_role`. Pemilik database/superuser dapat melewati hak tabel, dan perubahan akun melalui Supabase Auth (misalnya operator menonaktifkan seluruh akun) tidak diproteksi oleh lock ini. Uji dan siapkan prosedur pemulihan Auth dan bootstrap secara terpisah.
