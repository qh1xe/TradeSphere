-- Apply after the owner moderation and messaging migrations.
BEGIN;

CREATE OR REPLACE FUNCTION public.is_site_owner() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
    SELECT coalesce((SELECT auth.jwt()) ->> 'aal' = 'aal2', false)
        AND EXISTS (SELECT 1 FROM public.site_owners WHERE user_id = (SELECT auth.uid()));
$$;

-- Check only the current user's factors. The function never returns factor data.
CREATE OR REPLACE FUNCTION public.account_assurance_satisfied() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
    SELECT coalesce((SELECT auth.jwt()) ->> 'aal' = 'aal2', false)
        OR NOT EXISTS (
            SELECT 1 FROM auth.mfa_factors
            WHERE user_id = (SELECT auth.uid()) AND status = 'verified'
        );
$$;
REVOKE ALL ON FUNCTION public.account_assurance_satisfied() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.account_assurance_satisfied() TO authenticated;

-- Protect direct reads and Realtime in addition to the Data API request check.
DROP POLICY IF EXISTS messages_require_account_assurance ON public.messages;
CREATE POLICY messages_require_account_assurance ON public.messages AS RESTRICTIVE
    FOR ALL TO authenticated USING ((SELECT public.account_assurance_satisfied()))
    WITH CHECK ((SELECT public.account_assurance_satisfied()));

DROP POLICY IF EXISTS uploads_require_account_assurance ON storage.objects;
CREATE POLICY uploads_require_account_assurance ON storage.objects AS RESTRICTIVE
    FOR ALL TO authenticated
    USING (bucket_id NOT IN ('profile-pictures', 'post-photos') OR (SELECT public.account_assurance_satisfied()))
    WITH CHECK (bucket_id NOT IN ('profile-pictures', 'post-photos') OR (SELECT public.account_assurance_satisfied()));

-- SECURITY INVOKER preserves the caller identity and privileges.
CREATE OR REPLACE FUNCTION public.require_account_assurance() RETURNS void
LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path = '' AS $$
BEGIN
    IF current_user = 'authenticated' THEN
        IF NOT public.account_assurance_satisfied() THEN
            RAISE EXCEPTION 'Verify your sign-in with your authenticator app.' USING ERRCODE = '42501';
        END IF;
    END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.require_account_assurance() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.require_account_assurance() TO anon, authenticated, service_role;

-- Preserve existing custom request hooks. Combine them manually if one is configured.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_catalog.pg_db_role_setting AS settings
        CROSS JOIN LATERAL unnest(settings.setconfig) AS config(setting)
        WHERE settings.setrole IN (0, (SELECT oid FROM pg_catalog.pg_roles WHERE rolname = 'authenticator'))
            AND config.setting LIKE 'pgrst.db_pre_request=%'
            AND config.setting <> 'pgrst.db_pre_request=public.require_account_assurance'
    ) THEN
        RAISE EXCEPTION 'Existing Data API request hook found. Integrate the assurance check into that hook before deploying.';
    END IF;
END;
$$;
ALTER ROLE authenticator SET pgrst.db_pre_request = 'public.require_account_assurance';
NOTIFY pgrst, 'reload config';
NOTIFY pgrst, 'reload schema';
COMMIT;
