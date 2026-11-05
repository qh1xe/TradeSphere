-- Apply after tradesphere.sql, before deploying the post edit restriction.
BEGIN;

CREATE OR REPLACE FUNCTION public.enforce_post_edit_rules()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        NEW.created_at := statement_timestamp();
        NEW.updated_at := NULL;
        RETURN NEW;
    END IF;

    IF OLD.updated_at IS NOT NULL THEN
        RAISE EXCEPTION 'Posts can only be edited once.';
    END IF;
    IF statement_timestamp() >= OLD.created_at + interval '336 hours' THEN
        RAISE EXCEPTION 'Posts can only be edited within 14 days of publishing.';
    END IF;
    IF NEW.id IS DISTINCT FROM OLD.id
       OR NEW.user_id IS DISTINCT FROM OLD.user_id
       OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
        RAISE EXCEPTION 'Post identity and publishing time cannot be changed.';
    END IF;
    NEW.updated_at := statement_timestamp();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS posts_edit_rules ON public.posts;
CREATE TRIGGER posts_edit_rules BEFORE INSERT OR UPDATE ON public.posts
    FOR EACH ROW EXECUTE FUNCTION public.enforce_post_edit_rules();

COMMIT;
