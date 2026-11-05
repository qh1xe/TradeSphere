BEGIN;
-- Apply after tradesphere.sql and add_owner_moderation.sql.
-- Restrictive policies preserve participant checks, blocks and suspension rules.
DROP POLICY IF EXISTS owner_messaging_read ON public.messages;
CREATE POLICY owner_messaging_read ON public.messages AS RESTRICTIVE
FOR SELECT TO authenticated USING ((SELECT public.is_site_owner()));
DROP POLICY IF EXISTS owner_messaging_send ON public.messages;
CREATE POLICY owner_messaging_send ON public.messages AS RESTRICTIVE
FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_site_owner()) AND length(btrim(body)) BETWEEN 1 AND 4000);
COMMIT;
