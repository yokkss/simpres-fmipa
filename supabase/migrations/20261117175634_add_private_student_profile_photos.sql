insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('student-profile-photos', 'student-profile-photos', false, 2097152,
        array['image/jpeg', 'image/png', 'image/webp']);

-- Students can read, replace, and remove their own single profile photo.
create policy student_profile_photo_owner on storage.objects
for all to authenticated
using (
  bucket_id = 'student-profile-photos'
  and name = (select auth.uid())::text || '/avatar'
  and (select simpres_private.is_student())
)
with check (
  bucket_id = 'student-profile-photos'
  and name = (select auth.uid())::text || '/avatar'
  and (select simpres_private.is_student())
);
