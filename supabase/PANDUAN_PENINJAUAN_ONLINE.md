# Panduan peninjauan dan pengujian Supabase online SIMPRES

Panduan ini tidak menjalankan perintah apa pun secara otomatis dan tidak memerlukan Docker. Proyek online SIMPRES boleh digunakan untuk **pengembangan dan uji awal** apabila sudah dipastikan kosong, tidak berisi data resmi, dan tidak digunakan publik. Penerapan migrasi dan pembuatan akun/berkas uji mengubah proyek tersebut. Sebelum menerima data resmi, siapkan proyek produksi terpisah. Nama proyek saja tidak cukup untuk memastikan identitasnya. Jangan membagikan password, access token, database URL, atau secret/service-role key melalui chat.

## 0. Hasil peninjauan: jangan jalankan migrasi untuk layanan nyata dulu

Migrasi `migrations/20261105035149_initial_simpres.sql` telah diterapkan pada proyek pengembangan SIMPRES dan melewati uji SQL dasar dengan data sementara; pengujian RLS, Storage, dan konkurensi belum lengkap. `node supabase/tests/check-migration.mjs` hanya membandingkan teks dan **tidak membuktikan keamanan**. Panduan penerapan di bawah berlaku untuk proyek uji baru, bukan untuk menjalankan ulang migrasi pada proyek yang sudah berisi skema tersebut.

Peninjauan menemukan masalah waktu sebelum lock pada penerbitan dan verifikasi OTP serta kemungkinan admin saling menonaktifkan. Migrasi telah diubah untuk mengunci dan memeriksa ulang setelah menunggu, tetapi **belum diuji di PostgreSQL**, termasuk pengujian dua transaksi. Lihat `tests/CONCURRENCY.md` untuk skenario yang harus lulus.

Hal yang masih perlu ditangani sebelum layanan nyata:

1. Pendaftaran/login NIM, pengiriman OTP, validasi input/rate limit server, provisioning staf, serta endpoint foto publik yang memeriksa persetujuan belum ada. Jangan mengoperasikan OTP sebelum implementasi dan uji server selesai.
2. Perubahan metadata lampiran dan pengiriman prestasi berjalan melalui operasi terpisah. Perlombaan transaksi antara perubahan lampiran dan `submit_achievement` perlu diuji dan, bila perlu, diserialisasi agar snapshot/bukti yang diperiksa konsisten.
3. Prosedur bootstrap/pemulihan admin, penonaktifan akun Auth, serta akses operator berprivilege tinggi perlu dijaga di luar fungsi perubahan peran. Perlindungan SQL tidak menghalangi operator pemilik database mengubah tabel atau menonaktifkan seluruh akun di Supabase Auth.

Langkah berikut hanya untuk proyek uji setelah peninjauan; jangan menganggap proyek `simpres` siap produksi hanya karena baru dibuat.

## 1. Pastikan proyek dan lingkungan

1. Di Dashboard Supabase pilih organisasi yang benar, lalu buka proyek bernama `simpres`. Cocokkan **project reference** di pengaturan proyek dengan reference pada URL Dashboard dan URL API proyek. Catat secara privat bahwa reference itu milik lingkungan uji; nama `simpres` dapat dipakai lebih dari satu organisasi. Jangan kirim key, token atau connection string ke chat.
2. Pastikan proyek bukan produksi dan Anda memiliki izin mengubah database. Di Table Editor/SQL Editor pastikan tidak ada tabel aplikasi atau data resmi yang perlu dilindungi. Jangan hapus isi database untuk membuatnya kosong.
3. Di SQL Editor, jalankan pemeriksaan **baca saja** berikut. Hasil kolom `existing_object` seharusnya `NULL` untuk seluruh nama yang akan dibuat. Baris hasil bucket seharusnya kosong. Jika ada benturan, berhenti dan tinjau; jangan menimpa objek.

```sql
select name, to_regclass('public.' || name) as existing_object
from unnest(array[
  'profiles','student_profiles','staff_roles','achievements',
  'achievement_attachments','achievement_photo_consents','achievement_reviews',
  'achievement_revisions','competition_submissions','competition_submission_reviews',
  'competitions','competition_publication_events','news_articles',
  'published_competitions','published_news'
]) as names(name);

select id, name, public from storage.buckets
where id in ('achievement-certificates', 'achievement-photos');

select n.nspname as schema_name, p.proname,
       pg_get_function_identity_arguments(p.oid) as arguments
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname in ('public', 'simpres_private')
  and (n.nspname = 'simpres_private' or p.proname in (
    'submit_achievement','review_achievement','review_competition_submission',
    'publish_news','withdraw_news','set_competition_deadline','publish_competition',
    'withdraw_competition','set_staff_role','wita_end_of_day','admin_statistics',
    'server_issue_competition_challenge','server_verify_competition_challenge'
  ));
```

Baris fungsi yang relevan atau schema `simpres_private` yang sudah berisi objek juga memerlukan peninjauan. Ini adalah pemeriksaan awal, bukan bukti bahwa proyek aman atau benar-benar kosong. Periksa kebijakan Storage yang sudah ada karena beberapa policy permisif dapat bergabung:

```sql
select policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'storage' and tablename = 'objects';
```

## 2. Meninjau dan menjalankan migrasi pada proyek pengembangan

Langkah ini untuk tahap implementasi/pengujian yang telah diotorisasi, bukan perintah yang dijalankan oleh panduan ini. Penghalang pada bagian 0 tetap harus diselesaikan sebelum layanan dipakai untuk data nyata; pengujian skema boleh dilakukan di lingkungan pengembangan untuk membantu menyelesaikannya.

1. Buka file migrasi di repositori, baca semua perintah termasuk pembuatan fungsi `SECURITY DEFINER`, grants, view, dan policy `storage.objects`. Pastikan tidak ada kebijakan lain yang memberi akses lebih luas.
2. Di SQL Editor proyek uji, gunakan **satu eksekusi lengkap** untuk dry run: tempatkan `BEGIN;` sebelum seluruh isi migrasi dan `ROLLBACK;` sesudahnya. Baca kesalahan yang muncul; jangan mengeksekusi potongan sisanya secara terpisah. Setelahnya ulangi pemeriksaan objek/bucket pada bagian 1 untuk memastikan rollback tidak meninggalkan objek.
3. Jika dry run gagal, berhenti, simpan pesan kesalahan tanpa secret, dan perbaiki file migrasi di repositori sebelum mencoba lagi. Jangan menghapus objek yang tidak diketahui kepemilikannya.
4. Bila dry run dan peninjauan berhasil dan Anda siap membuat skema pada proyek uji yang sama, jalankan lagi **seluruh isi file hasil review** dalam satu transaksi `BEGIN; ... COMMIT;`. Pastikan `COMMIT` hanya ada sekali di akhir dan tidak ada `ROLLBACK` dari dry run. Ini mengubah proyek online; lakukan sendiri hanya setelah memastikan reference proyek.
5. Jangan menjalankan file dua kali. Perintah `CREATE` dan pembuatan bucket tidak dirancang untuk diulang. Jika eksekusi gagal atau hasil meragukan, periksa keadaan proyek sebelum tindakan lain; jangan menyalin ulang secara membabi buta.
6. Mencopy SQL ke SQL Editor tidak dengan sendirinya menjamin riwayat migrasi Supabase tersinkron. Catat secara privat nama file, versi, waktu, dan project reference; rencanakan rekonsiliasi riwayat sebelum memakai CLI/migration tooling. Jangan memasukkan atau memperbaiki catatan riwayat secara manual tanpa prosedur yang dipahami. [Supabase: ketidaksesuaian migration history](https://supabase.com/kb/troubleshooting/branch-in-migrations-failed-status).

## 3. Pemeriksaan objek setelah commit

Jalankan kueri berikut sebagai operator di SQL Editor. Hasilnya inventaris, **bukan pengujian hak akses**.

```sql
-- Seluruh 13 tabel publik berikut harus ada dan rls_enabled = true.
select c.relname, c.relrowsecurity as rls_enabled
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
  and c.relname = any(array[
    'profiles','student_profiles','staff_roles','achievements',
    'achievement_attachments','achievement_photo_consents','achievement_reviews',
    'achievement_revisions','competition_submissions','competition_submission_reviews',
    'competitions','competition_publication_events','news_articles'
  ]) order by c.relname;

-- Dua bucket harus ada dan public = false.
select id, public, file_size_limit, allowed_mime_types
from storage.buckets where id in ('achievement-certificates','achievement-photos');

-- View publik dan fungsinya.
select table_name from information_schema.views
where table_schema = 'public' and table_name in ('published_news','published_competitions');

select n.nspname as schema_name, p.proname,
       pg_get_function_identity_arguments(p.oid) as arguments,
       p.prosecdef as security_definer, p.proconfig
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'simpres_private' or
  (n.nspname = 'public' and p.proname in (
    'submit_achievement','review_achievement','review_competition_submission',
    'publish_news','withdraw_news','set_competition_deadline','publish_competition',
    'withdraw_competition','set_staff_role','wita_end_of_day','admin_statistics',
    'server_issue_competition_challenge','server_verify_competition_challenge'
  )) order by 1, 2;

-- Lihat kebijakan SIMPRES dan seluruh policy Storage yang dapat ikut memberi akses.
select schemaname, tablename, policyname, roles, cmd, qual, with_check
from pg_policies where schemaname in ('public','simpres_private')
   or (schemaname = 'storage' and tablename = 'objects')
order by schemaname, tablename, policyname;

-- Cek hak kolom dan fungsi sensitif. Semuanya harus false kecuali baris pertama.
select 'anon dapat baca view berita' as pemeriksaan, has_table_privilege('anon','public.published_news','SELECT') as hasil
union all select 'anon dapat baca pengajuan', has_table_privilege('anon','public.achievements','SELECT')
union all select 'mahasiswa dapat update status langsung', has_column_privilege('authenticated','public.achievements','status','UPDATE')
union all select 'mahasiswa dapat update poin langsung', has_column_privilege('authenticated','public.achievements','skpi_points','UPDATE')
union all select 'authenticated dapat menulis peran langsung', has_table_privilege('authenticated','public.staff_roles','INSERT')
union all select 'anon dapat menjalankan OTP server', has_function_privilege('anon','public.server_verify_competition_challenge(uuid,bytea)','EXECUTE');

-- Harus 2026-11-05 23:59:59 bila ditampilkan dalam WITA.
select public.wita_end_of_day(date '2026-11-05') at time zone 'Asia/Makassar' as waktu_wita;

-- Seluruh baris harus sesuai = true; fungsi ini sengaja bukan RPC publik.
select level, hasil, poin, simpres_private.skpi_points_v1(level, hasil) as actual,
       simpres_private.skpi_points_v1(level, hasil) = poin as sesuai
from (values
 ('Internasional','Juara 1',50),('Internasional','Juara 2',45),('Internasional','Juara 3',40),('Internasional','Finalis/Harapan',30),('Internasional','Peserta',15),
 ('Nasional','Juara 1',40),('Nasional','Juara 2',35),('Nasional','Juara 3',30),('Nasional','Finalis/Harapan',20),('Nasional','Peserta',10),
 ('Regional','Juara 1',30),('Regional','Juara 2',25),('Regional','Juara 3',20),('Regional','Finalis/Harapan',15),('Regional','Peserta',8),
 ('Universitas','Juara 1',20),('Universitas','Juara 2',15),('Universitas','Juara 3',10),('Universitas','Finalis/Harapan',8),('Universitas','Peserta',5)
) as expected(level,hasil,poin);
```

Jika tabel/view/fungsi tidak muncul, RLS `false`, bucket publik, atau grant/policy lebih luas dari rancangan, hentikan pengujian dan investigasi. Pastikan juga schema `simpres_private` tidak ditambahkan ke exposed schemas Data API. `service_role` memang memiliki hak istimewa; bukan identitas untuk uji akses pengguna.

## 4. Uji RLS secara terisolasi dalam SQL Editor

**SQL Editor biasa berjalan sebagai pemilik database dan dapat melewati RLS.** Menjalankan `SELECT` biasa sebagai operator bukan uji mahasiswa atau pengunjung. Contoh berikut membuat empat identitas *palsu untuk tes SQL saja* dalam satu transaksi, meniru role/JWT, dan `ROLLBACK` di akhir. Identitas itu bukan akun yang bisa login. Gunakan hanya pada proyek uji, setelah migrasi berhasil, dan jalankan seluruh blok sebagai satu kueri. Jika gagal, pastikan transaksi dibatalkan; tidak ada hasil `PASS` berarti jangan dianggap lolos. Teknik ini mengikuti pola uji role/claim dalam [dokumentasi Supabase](https://supabase.com/docs/guides/database/postgres/testing-row-level-security).

```sql
begin;
-- UUID dan email contoh ini hanya digunakan dalam transaksi yang akan di-rollback.
insert into auth.users (id, email, email_confirmed_at) values
 ('00000000-0000-4000-8000-000000000001','simpres-test-a@example.invalid',now()),
 ('00000000-0000-4000-8000-000000000002','simpres-test-b@example.invalid',now()),
 ('00000000-0000-4000-8000-000000000003','simpres-test-staff@example.invalid',now()),
 ('00000000-0000-4000-8000-000000000004','simpres-test-admin@example.invalid',now());
insert into public.profiles(user_id, full_name) values
 ('00000000-0000-4000-8000-000000000001','Uji A'),
 ('00000000-0000-4000-8000-000000000002','Uji B'),
 ('00000000-0000-4000-8000-000000000003','Uji Petugas'),
 ('00000000-0000-4000-8000-000000000004','Uji Admin');
insert into public.student_profiles(user_id,nim,program_study,entry_year) values
 ('00000000-0000-4000-8000-000000000001','900001','Informatika',2023),
 ('00000000-0000-4000-8000-000000000002','900002','Matematika',2023);
insert into public.staff_roles(user_id,role) values
 ('00000000-0000-4000-8000-000000000003','petugas'),
 ('00000000-0000-4000-8000-000000000004','admin');
insert into public.achievements
 (id,student_id,title,event_name,category,level,organizer,achievement_date,location,rank_description,result_category,description,status,skpi_points,skpi_rule_version)
values
 ('10000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000001','Uji A','Uji','Olahraga','Nasional','Uji',current_date,'Uji','Juara 1','Juara 1','Uji','submitted',null,null),
 ('10000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000002','Uji B','Uji','Olahraga','Nasional','Uji',current_date,'Uji','Juara 2','Juara 2','Uji','approved',35,'v1');

-- Pengunjung: view boleh dibaca, data pengajuan langsung harus ditolak.
set local role anon;
do $$ begin
  perform count(*) from public.published_news;
  begin perform count(*) from public.achievements;
    raise exception 'GAGAL: anon membaca pengajuan';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

-- Mahasiswa A: hanya melihat A; perubahan status/peran langsung ditolak.
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
do $$ begin
  if (select count(*) from public.achievements where id in ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000002')) <> 1 then raise exception 'GAGAL: isolasi A'; end if;
  if exists (select 1 from public.achievements where id = '10000000-0000-4000-8000-000000000002') then raise exception 'GAGAL: A melihat B'; end if;
  begin update public.achievements set status='approved' where id='10000000-0000-4000-8000-000000000001'; raise exception 'GAGAL: update status diizinkan';
  exception when insufficient_privilege then null; end;
  begin insert into public.staff_roles(user_id,role) values ('00000000-0000-4000-8000-000000000001','admin'); raise exception 'GAGAL: peran dapat dinaikkan';
  exception when insufficient_privilege then null; end;
end $$;

-- Mahasiswa B: hanya melihat B.
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',true);
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000002","role":"authenticated"}',true);
do $$ begin
  if exists (select 1 from public.achievements where id = '10000000-0000-4000-8000-000000000001') then raise exception 'GAGAL: B melihat A'; end if;
  if not exists (select 1 from public.achievements where id = '10000000-0000-4000-8000-000000000002') then raise exception 'GAGAL: B tidak melihat miliknya'; end if;
end $$;

-- Petugas dapat meminta perbaikan; bukan admin untuk statistik.
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000003',true);
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000003","role":"authenticated"}',true);
select public.review_achievement('10000000-0000-4000-8000-000000000001','revision_requested','Perbaiki dokumen',null);
do $$ declare denied boolean := false; begin
  begin perform public.admin_statistics(); exception when raise_exception then
    if sqlerrm = 'Akses ditolak' then denied := true; else raise; end if;
  end;
  if not denied then raise exception 'GAGAL: petugas dapat membaca statistik admin'; end if;
end $$;

-- Admin dapat membaca statistik; satu prestasi tidak dapat punya dua berita.
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000004',true);
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000004","role":"authenticated"}',true);
select public.admin_statistics();
insert into public.news_articles(achievement_id,title,category,body,public_student_name,public_program_study,award,event_name,level)
values ('10000000-0000-4000-8000-000000000002','Uji berita','Olahraga','Uji','Uji B','Matematika','Juara 2','Uji','Nasional');
do $$ begin
  begin
    insert into public.news_articles(achievement_id,title,category,body,public_student_name,public_program_study,award,event_name,level)
    values ('10000000-0000-4000-8000-000000000002','Duplikat','Olahraga','Uji','Uji B','Matematika','Juara 2','Uji','Nasional');
    raise exception 'GAGAL: berita duplikat diterima';
  exception when unique_violation then null; end;
end $$;
reset role;
select 'PASS: pemeriksaan SQL dasar selesai; transaksi akan di-rollback' as hasil;
rollback;
```

Contoh tersebut adalah **smoke test yang belum dijalankan dalam proyek ini**, bukan pengganti rangkaian uji RLS penuh. Jika perubahan struktur Auth Supabase atau konflik data membuat fixture gagal, berhenti dan sesuaikan dengan dokumentasi resmi; jangan mengubah Auth produksi. Tambahkan pengujian `skpi_points`, catatan, resubmit, status `rejected`, akun belum terverifikasi, pengarsipan/perpanjangan, dan semua policy positif/negatif. Uji juga bahwa status yang ditolak tidak mengubah baris: RLS dapat menolak dengan error **atau** memfilter menjadi nol baris.

## 5. Uji sertifikat menggunakan Storage API sungguhan

Test SQL di atas **tidak menguji upload/download Storage**. Dashboard Storage dan SQL Editor memakai akses operator sehingga tidak membuktikan pembatasan mahasiswa. Jangan memasukkan baris palsu langsung ke `storage.objects`; metadata tidak membuat file fisik. [Dokumentasi Storage](https://supabase.com/docs/guides/storage/schema/design).

Setelah backend/test client tersedia, gunakan proyek uji yang sama dan empat akun **tes nyata** yang dikonfirmasi: mahasiswa A, mahasiswa B, petugas, dan admin. Buat profil/peran tes melalui proses provisioning tepercaya; frontend saat ini belum bisa melakukannya. Gunakan file PDF dummy, bukan sertifikat asli. Jangan memasukkan token atau password ke chat, query yang dibagikan, atau log.

1. Login setiap akun tes dengan email/password sementara lewat Supabase Auth pada test client; simpan JWT hanya di memori. Gunakan publishable/anon key bersama JWT pengguna, **bukan** service-role key.
2. Sebagai A buat prestasi `draft`, lalu upload PDF melalui Storage API ke bucket `achievement-certificates` dengan path `<uuid-A>/<uuid-prestasi-A>/<nama-acak>.pdf`. Simpan metadata lampiran dan pastikan upload dan unduhan A berhasil. `submit_achievement` harus memeriksa bahwa objek benar-benar ada.
3. Coba download file A sebagai pengunjung tanpa JWT dan sebagai B: keduanya harus ditolak dan tidak menerima isi file. Upload B ke folder A juga harus ditolak. Lalu coba unduhan sebagai petugas dan admin: keduanya harus berhasil. Ulangi setelah menonaktifkan peran staf; akses berikutnya harus ditolak.
4. Buat foto dummy di bucket privat. Publikasi berita dengan foto tanpa persetujuan harus gagal; setelah persetujuan, fungsi penerbitan boleh berhasil dan `published_news.photo_available` harus `true`. Cabut persetujuan: berita tetap muncul, `photo_available` menjadi `false`, dan anon tetap tidak bisa membaca bucket langsung. Berikan persetujuan lagi dan pastikan indikator mengikuti keadaan terkini. Setelah berita ditarik, view tidak boleh menampilkannya. **Akses foto publik dan efek pencabutan persetujuan belum dapat diuji menyeluruh** sebelum endpoint foto publik dan kebijakan cache dibuat: uji kembali setiap permintaan setelah pencabutan, juga saat permintaan sedang berjalan dan cache/URL lama dipakai.
5. Untuk hasil penolakan, periksa bahwa tidak ada file atau data yang diterima; Storage dapat mengembalikan kode penolakan berbeda tergantung endpoint. Jangan menganggap sekadar tidak melihat tombol sebagai bukti akses ditolak.

Endpoint baca file terautentikasi adalah `GET /storage/v1/object/authenticated/<bucket>/<path>` dengan header `Authorization: Bearer <JWT pengguna>` dan `apikey: <publishable key>`. Gunakan SDK/API client yang menyimpan nilai ini secara privat, bukan menaruh token dalam URL atau tangkapan layar. [Cara membaca bucket privat](https://supabase.com/docs/guides/storage/serving/downloads).

## 6. Yang belum bisa dinyatakan lulus saat ini

- Login NIM, pendaftaran dan pemulihan akun: frontend dan server masih simulasi/belum ada pemetaan aman.
- Pengiriman OTP sungguhan, CAPTCHA, batas IP/email, email provider dan perlindungan penyalahgunaan: server belum ada; perubahan waktu-lock belum diuji di PostgreSQL.
- Provisioning akun staf, pengangkatan awal admin, pemulihan akses dan perlindungan admin terakhir: prosedur/layanan belum dibuat.
- Pengujian Storage menggunakan sesi pengguna, endpoint foto publik dan pencabutan persetujuan: membutuhkan test client dan endpoint nyata.
- Pengujian RLS menyeluruh, transaksi bersamaan, kesesuaian grants default dan interaksi dengan policy Storage yang sudah ada: belum dijalankan.

Catat versi migrasi, identitas proyek uji secara privat, waktu, kasus, hasil yang diharapkan dan hasil sebenarnya. Jangan menggunakan data resmi atau mengarahkan frontend produksi ke proyek uji sebelum seluruh penghalang dan pengujian selesai.

## 7. Kasus tambahan untuk keputusan terbaru

Jalankan setelah skema tersedia dan akun uji disiapkan, dengan JWT pengguna yang bersangkutan; jangan gunakan pemilik database atau `service_role` untuk menyimpulkan hak pengguna. Catat hasil yang sebenarnya, bukan hanya respons UI.

1. **Edit lomba terbit:** admin mengubah judul, deskripsi, penyelenggara dan tautan pada lomba `published`; pastikan view publik menampilkan perubahan dan status, `deadline_at`, serta `published_until` tidak berubah. Uji juga draf dan lomba ditarik. Admin tidak boleh memperbarui status atau tenggat langsung dengan grant kolom ini; gunakan fungsi terpisah.
2. **Validasi:** untuk masing-masing kolom wajib coba string kosong dan hanya spasi serta panjang melampaui batas di README; semuanya harus ditolak. Tautan selain HTTP(S), yang mengandung whitespace atau terlalu panjang harus ditolak. Uji juga tautan HTTP(S) valid dan `NULL` opsional. Regex dasar bukan pemeriksaan keamanan atau keterjangkauan URL.
3. **Hak edit:** mahasiswa A/B dan petugas mencoba mengedit lomba; pastikan tidak ada baris berubah, baik respons berupa error maupun nol baris. Anon tidak memiliki akses langsung ke tabel. Admin yang dinonaktifkan tidak dapat mengedit.
4. **Pemisahan akun:** setelah migrasi `separate_student_staff_accounts` diterapkan, ikuti skenario di `tests/ACCOUNT_SEPARATION.md`. Akun dengan profil mahasiswa tidak boleh mendapat peran staf, termasuk peran nonaktif, dan sebaliknya; petugas dan admin tetap dapat memverifikasi pengajuan.
5. **Konkurensi:** jalankan semua skenario `tests/CONCURRENCY.md` melalui dua koneksi PostgreSQL terpisah ke proyek pengembangan yang sama. SQL Editor tunggal bukan pengganti uji dua sesi. Jangan menganggap OTP atau perlindungan admin terakhir terbukti sebelum pengujian itu lulus.

Layanan server untuk registrasi/login NIM, OTP sungguhan, email, undangan staf dan endpoint foto belum tersedia. Frontend masih perlu integrasi, form edit lomba, persetujuan/pencabutan foto, dan tampilan tanpa foto; hasil uji skema tidak membuktikan fitur-fitur tersebut sudah bekerja.
