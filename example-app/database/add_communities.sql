BEGIN;
-- Run after tradesphere.sql and add_owner_moderation.sql.
CREATE TABLE IF NOT EXISTS public.communities (
    slug text PRIMARY KEY CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug) BETWEEN 3 AND 50),
    name text NOT NULL CHECK (length(name) BETWEEN 3 AND 50 AND name ~ '^[A-Za-z0-9]+([ -][A-Za-z0-9]+)*$'),
    created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid(),
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (slug = regexp_replace(lower(name), '[ -]+', '-', 'g'))
);
INSERT INTO public.communities(slug,name,created_by) VALUES ('nasdaq','Nasdaq',NULL),('forex','Forex',NULL),('beginners','Beginners',NULL) ON CONFLICT DO NOTHING;
ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.communities FROM anon,authenticated;
GRANT SELECT ON public.communities TO anon,authenticated;
GRANT INSERT ON public.communities TO authenticated;
GRANT ALL ON public.communities TO service_role;
DROP POLICY IF EXISTS communities_read ON public.communities;
CREATE POLICY communities_read ON public.communities FOR SELECT TO anon,authenticated USING (true);
DROP POLICY IF EXISTS communities_create ON public.communities;
CREATE POLICY communities_create ON public.communities FOR INSERT TO authenticated
WITH CHECK (created_by = (SELECT auth.uid()) AND (SELECT public.can_participate()));
COMMIT;
