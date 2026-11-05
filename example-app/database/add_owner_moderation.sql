BEGIN;

-- Ownership is assigned only by the database administrator, never through editable profiles.
CREATE TABLE IF NOT EXISTS public.site_owners (
    user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.account_suspensions (
    user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    until_at timestamptz NOT NULL,
    reason text NOT NULL CHECK (length(btrim(reason)) BETWEEN 1 AND 1000)
);
CREATE TABLE IF NOT EXISTS public.moderation_log (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    target_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    action text NOT NULL CHECK (action IN ('warn', 'suspend', 'restore', 'delete_post', 'delete_comment')),
    content_id bigint,
    reason text NOT NULL CHECK (length(btrim(reason)) BETWEEN 1 AND 1000),
    created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.moderation_log ADD COLUMN IF NOT EXISTS duration_days integer CHECK (duration_days IN (1, 7, 30));
ALTER TABLE public.moderation_log ADD COLUMN IF NOT EXISTS until_at timestamptz;
CREATE INDEX IF NOT EXISTS moderation_log_target_time ON public.moderation_log(target_user_id, created_at DESC);
ALTER TABLE public.site_owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_suspensions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.site_owners, public.account_suspensions, public.moderation_log FROM anon, authenticated;
GRANT SELECT ON public.site_owners, public.account_suspensions, public.moderation_log TO authenticated;
GRANT ALL ON public.site_owners, public.account_suspensions, public.moderation_log TO service_role;

CREATE OR REPLACE FUNCTION public.is_site_owner() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
    SELECT EXISTS (SELECT 1 FROM public.site_owners WHERE user_id = (SELECT auth.uid()));
$$;
CREATE OR REPLACE FUNCTION public.can_participate() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
    SELECT auth.uid() IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM public.account_suspensions WHERE user_id = auth.uid() AND until_at > now()
    );
$$;
REVOKE ALL ON FUNCTION public.is_site_owner(), public.can_participate() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_site_owner(), public.can_participate() TO authenticated;

DROP POLICY IF EXISTS owners_read_self ON public.site_owners;
CREATE POLICY owners_read_self ON public.site_owners FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS suspensions_read ON public.account_suspensions;
CREATE POLICY suspensions_read ON public.account_suspensions FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()) OR (SELECT public.is_site_owner()));
DROP POLICY IF EXISTS moderation_read ON public.moderation_log;
CREATE POLICY moderation_read ON public.moderation_log FOR SELECT TO authenticated
USING ((SELECT public.is_site_owner()) OR (target_user_id = (SELECT auth.uid()) AND action IN ('warn', 'suspend', 'restore')));

-- Restrictive policies combine with the existing ownership policies, never replace them.
DO $$
DECLARE table_name text;
BEGIN
    FOREACH table_name IN ARRAY ARRAY['posts','comments','messages','post_likes','follows','profiles'] LOOP
        EXECUTE format('DROP POLICY IF EXISTS moderation_insert_access ON public.%I', table_name);
        EXECUTE format('CREATE POLICY moderation_insert_access ON public.%I AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((SELECT public.can_participate()))', table_name);
        EXECUTE format('DROP POLICY IF EXISTS moderation_update_access ON public.%I', table_name);
        EXECUTE format('CREATE POLICY moderation_update_access ON public.%I AS RESTRICTIVE FOR UPDATE TO authenticated USING ((SELECT public.can_participate())) WITH CHECK ((SELECT public.can_participate()))', table_name);
    END LOOP;
END;
$$;
DROP POLICY IF EXISTS moderation_upload_access ON storage.objects;
CREATE POLICY moderation_upload_access ON storage.objects AS RESTRICTIVE FOR INSERT TO authenticated
WITH CHECK (bucket_id NOT IN ('post-photos', 'profile-pictures') OR (SELECT public.can_participate()));
DROP POLICY IF EXISTS moderation_storage_update ON storage.objects;
CREATE POLICY moderation_storage_update ON storage.objects AS RESTRICTIVE FOR UPDATE TO authenticated
USING (bucket_id NOT IN ('post-photos', 'profile-pictures') OR (SELECT public.can_participate()))
WITH CHECK (bucket_id NOT IN ('post-photos', 'profile-pictures') OR (SELECT public.can_participate()));

CREATE OR REPLACE FUNCTION public.moderate_community(
    p_action text, p_reason text, p_user_id uuid DEFAULT NULL,
    p_content_id bigint DEFAULT NULL, p_days integer DEFAULT NULL
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE target uuid; action_until timestamptz;
BEGIN
    IF NOT public.is_site_owner() THEN
        RAISE EXCEPTION 'Only the site owner can moderate the community.' USING ERRCODE = '42501';
    END IF;
    IF p_reason IS NULL OR length(btrim(p_reason)) NOT BETWEEN 1 AND 1000 THEN
        RAISE EXCEPTION 'Enter a reason between 1 and 1000 characters.';
    END IF;
    IF p_action IN ('delete_post', 'delete_comment') THEN
        IF p_action = 'delete_post' THEN
            DELETE FROM public.posts WHERE id = p_content_id RETURNING user_id INTO target;
        ELSE
            DELETE FROM public.comments WHERE id = p_content_id RETURNING user_id INTO target;
        END IF;
        IF target IS NULL THEN RAISE EXCEPTION 'This content no longer exists.'; END IF;
    ELSIF p_action IN ('warn', 'suspend', 'restore') THEN
        SELECT id INTO target FROM public.profiles WHERE id = p_user_id FOR UPDATE;
        IF target IS NULL THEN RAISE EXCEPTION 'This account no longer exists.'; END IF;
        IF EXISTS (SELECT 1 FROM public.site_owners WHERE user_id = target) THEN
            RAISE EXCEPTION 'Owner accounts cannot be warned or suspended.';
        END IF;
        IF p_action IN ('warn', 'suspend') THEN
            IF p_days IS NOT NULL AND p_days NOT IN (1, 7, 30) THEN RAISE EXCEPTION 'Invalid warning or suspension duration.'; END IF;
            action_until := CASE WHEN p_days IS NULL THEN 'infinity'::timestamptz ELSE now() + make_interval(days => p_days) END;
        END IF;
        IF p_action = 'suspend' THEN
            IF p_days IS NOT NULL AND p_days NOT IN (1, 7, 30) THEN RAISE EXCEPTION 'Invalid suspension duration.'; END IF;
            INSERT INTO public.account_suspensions(user_id, until_at, reason)
            VALUES (target, action_until, btrim(p_reason))
            ON CONFLICT (user_id) DO UPDATE SET until_at = EXCLUDED.until_at, reason = EXCLUDED.reason;
        ELSIF p_action = 'restore' THEN
            DELETE FROM public.account_suspensions WHERE user_id = target;
        END IF;
    ELSE
        RAISE EXCEPTION 'Unknown moderation action.';
    END IF;
    INSERT INTO public.moderation_log(actor_id, target_user_id, action, content_id, reason, duration_days, until_at)
    VALUES (auth.uid(), target, p_action, CASE WHEN p_action IN ('delete_post', 'delete_comment') THEN p_content_id END, btrim(p_reason), CASE WHEN p_action IN ('warn', 'suspend') THEN p_days END, action_until);
END;
$$;
REVOKE ALL ON FUNCTION public.moderate_community(text,text,uuid,bigint,integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.moderate_community(text,text,uuid,bigint,integer) TO authenticated;
COMMIT;
