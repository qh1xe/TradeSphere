-- Run after add_community_resources.sql and add_owner_moderation.sql.
BEGIN;
CREATE TABLE IF NOT EXISTS public.resource_likes (
    user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    resource_id bigint NOT NULL REFERENCES public.community_resources(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, resource_id)
);
CREATE INDEX IF NOT EXISTS resource_likes_resource_index ON public.resource_likes(resource_id);
ALTER TABLE public.resource_likes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.resource_likes FROM anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.resource_likes TO authenticated;
GRANT ALL ON public.resource_likes TO service_role;
DROP POLICY IF EXISTS resource_likes_read ON public.resource_likes;
CREATE POLICY resource_likes_read ON public.resource_likes FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS resource_likes_insert_own ON public.resource_likes;
CREATE POLICY resource_likes_insert_own ON public.resource_likes FOR INSERT TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()) AND (SELECT public.can_participate()));
DROP POLICY IF EXISTS resource_likes_delete_own ON public.resource_likes;
CREATE POLICY resource_likes_delete_own ON public.resource_likes FOR DELETE TO authenticated
USING (user_id = (SELECT auth.uid()));
NOTIFY pgrst, 'reload schema';
COMMIT;
