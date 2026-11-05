BEGIN;
-- Run after tradesphere.sql and add_owner_moderation.sql.
-- Also upgrades installations that already applied add_owner_messaging.sql.
DROP POLICY IF EXISTS owner_messaging_read ON public.messages;
DROP POLICY IF EXISTS owner_messaging_send ON public.messages;
DROP POLICY IF EXISTS member_messaging_read ON public.messages;
CREATE POLICY member_messaging_read ON public.messages AS RESTRICTIVE
FOR SELECT TO authenticated USING ((SELECT auth.uid()) IN (sender_id, recipient_id));
DROP POLICY IF EXISTS member_messaging_send ON public.messages;
CREATE POLICY member_messaging_send ON public.messages AS RESTRICTIVE
FOR INSERT TO authenticated WITH CHECK (
    sender_id = (SELECT auth.uid())
    AND read_at IS NULL
    AND public.can_message(recipient_id)
    AND public.can_participate()
    AND length(btrim(body)) BETWEEN 1 AND 4000
);
COMMIT;
