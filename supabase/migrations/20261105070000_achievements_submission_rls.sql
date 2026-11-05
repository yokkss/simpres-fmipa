-- Migration: 20261105070000_achievements_submission_rls.sql
-- Description: Allow students to directly submit achievements for review and allow staff to update/verify them.

ALTER TABLE public.achievements 
  ADD COLUMN IF NOT EXISTS document_name text,
  ADD COLUMN IF NOT EXISTS document_url text,
  ADD COLUMN IF NOT EXISTS photo_url text;

DROP POLICY IF EXISTS achievements_insert ON public.achievements;
CREATE POLICY achievements_insert ON public.achievements
  FOR INSERT TO authenticated
  WITH CHECK (
    simpres_private.is_student() 
    AND student_id = auth.uid() 
    AND status IN ('draft', 'submitted')
  );

DROP POLICY IF EXISTS achievements_update ON public.achievements;
CREATE POLICY achievements_update ON public.achievements
  FOR UPDATE TO authenticated
  USING (
    (simpres_private.is_student() AND student_id = auth.uid() AND status IN ('draft', 'revision_requested'))
    OR simpres_private.has_staff_role(ARRAY['admin', 'petugas'])
  )
  WITH CHECK (
    (simpres_private.is_student() AND student_id = auth.uid() AND status IN ('draft', 'revision_requested', 'submitted'))
    OR simpres_private.has_staff_role(ARRAY['admin', 'petugas'])
  );

-- Create a view for admin verification with student profile details
CREATE OR REPLACE VIEW public.admin_achievement_verifications AS
SELECT 
  a.id,
  a.student_id,
  coalesce(p.full_name, 'Mahasiswa FMIPA') as student_name,
  coalesce(sp.nim, '—') as student_nim,
  coalesce(sp.program_study, '—') as student_prodi,
  a.title,
  a.event_name,
  a.category,
  a.level,
  a.organizer,
  a.achievement_date,
  a.location,
  a.rank_description,
  a.result_category,
  a.description,
  a.quote,
  a.status,
  a.skpi_points,
  a.skpi_rule_version,
  a.document_name,
  a.document_url,
  a.photo_url,
  a.submitted_at,
  a.created_at,
  a.updated_at
FROM public.achievements a
LEFT JOIN public.profiles p ON p.user_id = a.student_id
LEFT JOIN public.student_profiles sp ON sp.user_id = a.student_id;

-- Grant select on view to authenticated users
GRANT SELECT ON public.admin_achievement_verifications TO authenticated;

