-- Run in the existing project's Supabase SQL Editor.
BEGIN;
CREATE TABLE IF NOT EXISTS public.course_progress (
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    course_id text NOT NULL CHECK (course_id IN ('trading-basics', 'market-structure')),
    scorm_data jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(scorm_data) = 'object' AND octet_length(scorm_data::text) <= 262144),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, course_id)
);
ALTER TABLE public.course_progress ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.course_progress FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.course_progress TO authenticated;
GRANT ALL ON public.course_progress TO service_role;
DROP POLICY IF EXISTS course_progress_read ON public.course_progress;
CREATE POLICY course_progress_read ON public.course_progress FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS course_progress_insert ON public.course_progress;
CREATE POLICY course_progress_insert ON public.course_progress FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS course_progress_update ON public.course_progress;
CREATE POLICY course_progress_update ON public.course_progress FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
NOTIFY pgrst, 'reload schema';
COMMIT;
