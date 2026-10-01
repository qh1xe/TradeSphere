-- Run only in a disposable database after add_username_rules.sql.
BEGIN;
DO $$
DECLARE
    first_id uuid := '11111111-1111-1111-1111-111111111111';
    second_id uuid := '22222222-2222-2222-2222-222222222222';
    changed timestamptz;
BEGIN
    INSERT INTO public.profiles(id, username, display_name)
    VALUES (first_id, 'trader_11111111111111111111111111111111', 'First');
    IF (SELECT username_changed_at FROM public.profiles WHERE id = first_id) IS NOT NULL THEN
        RAISE EXCEPTION 'Starter username must be immediately editable';
    END IF;
    UPDATE public.profiles SET username = ' Test_Trader ' WHERE id = first_id;
    SELECT username_changed_at INTO changed FROM public.profiles WHERE id = first_id;
    IF changed IS NULL OR (SELECT username FROM public.profiles WHERE id = first_id) <> 'test_trader' THEN
        RAISE EXCEPTION 'First choice must normalize and start the cooldown';
    END IF;
    BEGIN
        INSERT INTO public.profiles(id, username, display_name) VALUES (second_id, 'TEST_TRADER', 'Second');
        RAISE EXCEPTION 'Duplicate username was accepted';
    EXCEPTION WHEN unique_violation THEN NULL;
    END;
    BEGIN
        UPDATE public.profiles SET username = 'other_name', username_changed_at = NULL WHERE id = first_id;
        RAISE EXCEPTION 'Cooldown bypass succeeded';
    EXCEPTION WHEN raise_exception THEN
        IF SQLERRM <> 'username_cooldown' THEN RAISE; END IF;
    END;
    UPDATE public.profiles SET display_name = 'Edited', username_changed_at = NULL WHERE id = first_id;
    IF (SELECT username_changed_at FROM public.profiles WHERE id = first_id) IS DISTINCT FROM changed THEN
        RAISE EXCEPTION 'Client reset timestamp';
    END IF;
    UPDATE public.profiles SET username = 'TEST_TRADER' WHERE id = first_id;
    IF (SELECT username_changed_at FROM public.profiles WHERE id = first_id) IS DISTINCT FROM changed THEN
        RAISE EXCEPTION 'Equivalent name restarted cooldown';
    END IF;
END;
$$;
-- Simulate elapsed time as database owner, outside normal application access.
ALTER TABLE public.profiles DISABLE TRIGGER profiles_username_rules;
UPDATE public.profiles SET username_changed_at = statement_timestamp() - interval '336 hours';
ALTER TABLE public.profiles ENABLE TRIGGER profiles_username_rules;
UPDATE public.profiles SET username = 'available_again' WHERE id = '11111111-1111-1111-1111-111111111111';
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE username = 'available_again'
        AND username_changed_at > statement_timestamp() - interval '1 minute') THEN
        RAISE EXCEPTION 'Expired cooldown did not permit change and restart timer';
    END IF;
END;
$$;
ROLLBACK;
