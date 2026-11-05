-- Run after add_community_resources.sql and add_verified_staff.sql.
BEGIN;
CREATE OR REPLACE FUNCTION public.trusted_traders() RETURNS TABLE(user_id uuid)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
    SELECT contributors.user_id FROM public.trusted_resource_contributors AS contributors;
$$;
REVOKE ALL ON FUNCTION public.trusted_traders() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.trusted_traders() TO authenticated;

CREATE OR REPLACE FUNCTION public.set_trusted_trader(p_user_id uuid, p_trusted boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
    -- Verified staff currently consists of administrator-assigned site owners.
    IF NOT public.is_site_owner() OR NOT public.can_participate() THEN
        RAISE EXCEPTION 'Only verified staff can assign trusted traders.';
    END IF;
    IF p_user_id IS NULL OR p_trusted IS NULL OR NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = p_user_id) THEN
        RAISE EXCEPTION 'Choose an existing trader.';
    END IF;
    IF p_trusted THEN
        INSERT INTO public.trusted_resource_contributors(user_id) VALUES (p_user_id) ON CONFLICT DO NOTHING;
    ELSE
        DELETE FROM public.trusted_resource_contributors WHERE user_id = p_user_id;
    END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.set_trusted_trader(uuid,boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_trusted_trader(uuid,boolean) TO authenticated;
COMMIT;
