create policy student_profile_photo_admin_read on storage.objects
for select to authenticated
using (
  bucket_id = 'student-profile-photos'
  and (select simpres_private.has_staff_role(array['admin']))
);
