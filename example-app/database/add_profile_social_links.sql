-- Run after tradesphere.sql. Social links inherit the visibility of member profiles.
BEGIN;
CREATE TABLE IF NOT EXISTS public.profile_social_links (
    user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    links JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT social_links_object CHECK (jsonb_typeof(links) = 'object' AND octet_length(links::text) <= 4000)
);
ALTER TABLE public.profile_social_links ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.profile_social_links TO authenticated;
GRANT ALL ON public.profile_social_links TO service_role;
DROP POLICY IF EXISTS social_links_read ON public.profile_social_links;
CREATE POLICY social_links_read ON public.profile_social_links FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS social_links_insert_own ON public.profile_social_links;
CREATE POLICY social_links_insert_own ON public.profile_social_links FOR INSERT TO authenticated
WITH CHECK (user_id = (select auth.uid()));
DROP POLICY IF EXISTS social_links_update_own ON public.profile_social_links;
CREATE POLICY social_links_update_own ON public.profile_social_links FOR UPDATE TO authenticated
USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
COMMIT;
