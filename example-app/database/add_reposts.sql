-- Run in the same Supabase project as the community tables.
BEGIN;
CREATE TABLE IF NOT EXISTS public.post_reposts (
    user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    post_id bigint NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, post_id)
);
CREATE INDEX IF NOT EXISTS post_reposts_profile_index ON public.post_reposts (user_id, created_at DESC, post_id DESC);
ALTER TABLE public.post_reposts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.post_reposts FROM anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.post_reposts TO authenticated;
GRANT ALL ON public.post_reposts TO service_role;
DROP POLICY IF EXISTS reposts_read ON public.post_reposts;
CREATE POLICY reposts_read ON public.post_reposts FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS reposts_insert_own ON public.post_reposts;
CREATE POLICY reposts_insert_own ON public.post_reposts FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS reposts_delete_own ON public.post_reposts;
CREATE POLICY reposts_delete_own ON public.post_reposts FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));
DO $$ BEGIN
    IF to_regprocedure('public.can_participate()') IS NOT NULL THEN
        EXECUTE 'DROP POLICY IF EXISTS moderation_insert_access ON public.post_reposts';
        EXECUTE 'CREATE POLICY moderation_insert_access ON public.post_reposts AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((SELECT public.can_participate()))';
    END IF;
END $$;
NOTIFY pgrst, 'reload schema';
COMMIT;
