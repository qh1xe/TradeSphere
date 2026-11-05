BEGIN;
ALTER TABLE public.moderation_log ADD COLUMN IF NOT EXISTS duration_days integer CHECK (duration_days IN (1, 7, 30));
ALTER TABLE public.moderation_log ADD COLUMN IF NOT EXISTS until_at timestamptz;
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
