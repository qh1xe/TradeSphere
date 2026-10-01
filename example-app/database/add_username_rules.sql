-- Run in the Supabase SQL Editor for existing installations.
BEGIN;

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS username_changed_at TIMESTAMPTZ;

-- If existing names collide ignoring case/outer spaces, this fails atomically.
-- Resolve those names explicitly before rerunning; never rename people silently.
CREATE UNIQUE INDEX IF NOT EXISTS profiles_username_normalized_unique
    ON public.profiles (lower(btrim(username)));

CREATE OR REPLACE FUNCTION public.enforce_profile_username()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        NEW.username := lower(btrim(NEW.username));
        -- Automatically generated starter names may be replaced immediately.
        IF NEW.username = 'trader_' || replace(NEW.id::text, '-', '') THEN
            NEW.username_changed_at := NULL;
        ELSE
            NEW.username_changed_at := statement_timestamp();
        END IF;
    ELSE
        -- Clients cannot clear or backdate the cooldown, even on unrelated edits.
        NEW.username_changed_at := OLD.username_changed_at;
        IF NEW.username IS DISTINCT FROM OLD.username THEN
            NEW.username := lower(btrim(NEW.username));
            IF NEW.username IS DISTINCT FROM lower(btrim(OLD.username)) THEN
                IF OLD.username_changed_at IS NOT NULL
                   AND statement_timestamp() < OLD.username_changed_at + interval '336 hours' THEN
                    RAISE EXCEPTION 'username_cooldown' USING ERRCODE = 'P0001';
                END IF;
                NEW.username_changed_at := statement_timestamp();
            ELSE
                NEW.username := OLD.username;
            END IF;
        ELSE
            RETURN NEW;
        END IF;
    END IF;
    IF NEW.username IS NULL OR NEW.username !~ '^[a-z0-9_]{3,50}$' THEN
        RAISE EXCEPTION 'username_invalid' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_username_rules ON public.profiles;
CREATE TRIGGER profiles_username_rules BEFORE INSERT OR UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.enforce_profile_username();

COMMIT;
