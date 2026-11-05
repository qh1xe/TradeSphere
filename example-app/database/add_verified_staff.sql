-- Run after add_owner_moderation.sql. The staff badge reflects trusted owner assignments.
BEGIN;
CREATE OR REPLACE FUNCTION public.verified_staff() RETURNS TABLE(user_id uuid)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
    SELECT owners.user_id FROM public.site_owners AS owners;
$$;
REVOKE ALL ON FUNCTION public.verified_staff() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.verified_staff() TO authenticated;
COMMIT;
