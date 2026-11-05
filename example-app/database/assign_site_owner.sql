-- Run after add_owner_moderation.sql in the Supabase SQL Editor.
-- Matches the Supabase Auth email exactly, then stores the stable user UUID.
BEGIN;
DO $$
DECLARE owner_id uuid;
BEGIN
    SELECT id INTO STRICT owner_id FROM auth.users
    WHERE lower(email) = lower('c.w.learnenearn@gmail.com');
    INSERT INTO public.site_owners(user_id) VALUES (owner_id) ON CONFLICT DO NOTHING;
EXCEPTION
    WHEN no_data_found THEN RAISE EXCEPTION 'Owner email not found in Supabase Auth. Check the signed-in account email.';
    WHEN too_many_rows THEN RAISE EXCEPTION 'More than one account matched. Assign the exact UUID manually.';
END;
$$;
COMMIT;
