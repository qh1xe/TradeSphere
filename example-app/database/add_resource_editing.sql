-- Run after add_community_resources.sql.
BEGIN;
GRANT UPDATE (title, url, description) ON public.community_resources TO authenticated;
DROP POLICY IF EXISTS resources_update_own ON public.community_resources;
CREATE POLICY resources_update_own ON public.community_resources FOR UPDATE TO authenticated
USING (user_id = (SELECT auth.uid()) AND (SELECT public.can_participate()))
WITH CHECK (user_id = (SELECT auth.uid()) AND (SELECT public.can_participate()));
NOTIFY pgrst, 'reload schema';
COMMIT;
