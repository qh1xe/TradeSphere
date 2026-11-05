BEGIN;
-- Apply after add_message_actions.sql and add_deleted_message_placeholders.sql.
CREATE TABLE IF NOT EXISTS public.message_pictures (
 message_id bigint PRIMARY KEY REFERENCES public.messages(id) ON DELETE CASCADE,
 data_url text NOT NULL CHECK (length(data_url) <= 6990530 AND data_url ~ '^data:image/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$')
);
ALTER TABLE public.message_pictures ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.message_pictures FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.message_pictures TO authenticated;
DROP POLICY IF EXISTS message_picture_read ON public.message_pictures;
CREATE POLICY message_picture_read ON public.message_pictures FOR SELECT TO authenticated USING (
 EXISTS (SELECT 1 FROM public.messages m WHERE m.id = message_id AND m.deleted_at IS NULL AND (SELECT auth.uid()) IN (m.sender_id, m.recipient_id))
);
CREATE OR REPLACE FUNCTION public.send_picture_message(p_recipient uuid, p_body text, p_picture text, p_reply bigint DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE actor uuid := auth.uid(); new_id bigint;
BEGIN
 IF actor IS NULL OR actor = p_recipient OR NOT public.can_participate() OR NOT public.can_message(p_recipient) THEN
  RAISE EXCEPTION 'Cannot message this trader.' USING ERRCODE = '42501';
 END IF;
 IF p_body IS NULL OR length(btrim(p_body)) > 4000 OR p_picture IS NULL THEN RAISE EXCEPTION 'Invalid picture message.'; END IF;
 IF p_reply IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM public.messages m WHERE m.id = p_reply AND m.deleted_at IS NULL
  AND ((m.sender_id = actor AND m.recipient_id = p_recipient) OR (m.sender_id = p_recipient AND m.recipient_id = actor))
 ) THEN RAISE EXCEPTION 'Reply unavailable.' USING ERRCODE = '42501'; END IF;
 INSERT INTO public.messages(sender_id, recipient_id, body, reply_to_id)
 VALUES (actor, p_recipient, coalesce(nullif(btrim(p_body), ''), '📷 Picture'), p_reply) RETURNING id INTO new_id;
 INSERT INTO public.message_pictures(message_id, data_url) VALUES (new_id, p_picture);
END;
$$;
REVOKE ALL ON FUNCTION public.send_picture_message(uuid,text,text,bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.send_picture_message(uuid,text,text,bigint) TO authenticated;
-- Remove picture content when a sender deletes its message.
CREATE OR REPLACE FUNCTION public.erase_deleted_message_picture() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
 IF NEW.deleted_at IS NOT NULL THEN DELETE FROM public.message_pictures WHERE message_id = NEW.id; END IF;
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.erase_deleted_message_picture() FROM PUBLIC;
DROP TRIGGER IF EXISTS erase_deleted_message_picture ON public.messages;
CREATE TRIGGER erase_deleted_message_picture AFTER UPDATE OF deleted_at ON public.messages FOR EACH ROW EXECUTE FUNCTION public.erase_deleted_message_picture();
COMMIT;
