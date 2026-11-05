BEGIN;
-- Apply after add_member_messaging.sql. Browser mutations use checked RPCs.
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS reply_to_id bigint REFERENCES public.messages(id) ON DELETE SET NULL;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS edited_at timestamptz;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS forwarded boolean NOT NULL DEFAULT false;
CREATE TABLE IF NOT EXISTS public.message_reactions (
    message_id bigint REFERENCES public.messages(id) ON DELETE CASCADE,
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
    emoji text NOT NULL CHECK (emoji IN ('👍','❤️','😂','😮','😢','🎉')),
    PRIMARY KEY (message_id, user_id)
);
ALTER TABLE public.message_reactions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.message_reactions FROM anon, authenticated;
GRANT SELECT ON public.message_reactions TO authenticated;
DROP POLICY IF EXISTS message_reactions_read ON public.message_reactions;
CREATE POLICY message_reactions_read ON public.message_reactions FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.messages m WHERE m.id = message_id AND (SELECT auth.uid()) IN (m.sender_id,m.recipient_id)));

CREATE OR REPLACE FUNCTION public.message_action(p_action text, p_message_id bigint, p_body text DEFAULT NULL, p_recipient uuid DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE original public.messages; actor uuid := auth.uid();
BEGIN
    SELECT * INTO original FROM public.messages WHERE id = p_message_id FOR UPDATE;
    IF actor IS NULL OR original.id IS NULL OR actor NOT IN (original.sender_id, original.recipient_id) THEN
        RAISE EXCEPTION 'Message unavailable.' USING ERRCODE = '42501';
    END IF;
    IF p_action = 'delete' THEN
        IF actor <> original.sender_id THEN RAISE EXCEPTION 'You can only delete your own messages.' USING ERRCODE = '42501'; END IF;
        UPDATE public.messages SET body = 'Message deleted', deleted_at = coalesce(deleted_at, now()), edited_at = NULL, forwarded = false, reply_to_id = NULL WHERE id = original.id;
        DELETE FROM public.message_reactions WHERE message_id = original.id;
        RETURN;
    END IF;
    IF original.deleted_at IS NOT NULL THEN RAISE EXCEPTION 'Message unavailable.' USING ERRCODE = '42501'; END IF;
    IF NOT public.can_participate() THEN RAISE EXCEPTION 'Messaging is unavailable for this account.' USING ERRCODE = '42501'; END IF;
    IF p_action = 'edit' THEN
        IF actor <> original.sender_id OR NOT public.can_message(original.recipient_id) THEN RAISE EXCEPTION 'You can only edit your own available messages.' USING ERRCODE = '42501'; END IF;
        IF p_body IS NULL OR length(btrim(p_body)) NOT BETWEEN 1 AND 4000 THEN RAISE EXCEPTION 'Enter 1 to 4000 characters.'; END IF;
        UPDATE public.messages SET body = btrim(p_body), edited_at = now() WHERE id = original.id;
    ELSIF p_action = 'react' THEN
        IF p_body IS NULL THEN
            DELETE FROM public.message_reactions WHERE message_id = original.id AND user_id = actor;
        ELSE
            INSERT INTO public.message_reactions(message_id,user_id,emoji) VALUES (original.id,actor,p_body)
            ON CONFLICT (message_id,user_id) DO UPDATE SET emoji = EXCLUDED.emoji;
        END IF;
    ELSIF p_action IN ('reply','forward') THEN
        IF p_recipient IS NULL OR NOT public.can_message(p_recipient) THEN RAISE EXCEPTION 'Cannot message this trader.' USING ERRCODE = '42501'; END IF;
        IF p_action = 'reply' THEN
            IF p_recipient <> (CASE WHEN actor = original.sender_id THEN original.recipient_id ELSE original.sender_id END) THEN
                RAISE EXCEPTION 'Reply must stay in the same conversation.' USING ERRCODE = '42501';
            END IF;
            IF p_body IS NULL OR length(btrim(p_body)) NOT BETWEEN 1 AND 4000 THEN RAISE EXCEPTION 'Enter 1 to 4000 characters.'; END IF;
            INSERT INTO public.messages(sender_id,recipient_id,body,reply_to_id) VALUES (actor,p_recipient,btrim(p_body),original.id);
        ELSE
            INSERT INTO public.messages(sender_id,recipient_id,body,forwarded) VALUES (actor,p_recipient,original.body,true);
        END IF;
    ELSE RAISE EXCEPTION 'Unknown message action.';
    END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.message_action(text,bigint,text,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.message_action(text,bigint,text,uuid) TO authenticated;
-- Normal sends cannot forge reply links, edit timestamps or forwarded metadata.
REVOKE INSERT ON public.messages FROM authenticated;
GRANT INSERT(sender_id,recipient_id,body) ON public.messages TO authenticated;

-- Expanded emoji whitelist shared with the reaction picker.
ALTER TABLE public.message_reactions DROP CONSTRAINT IF EXISTS message_reactions_emoji_check;
ALTER TABLE public.message_reactions ADD CONSTRAINT message_reactions_emoji_check CHECK (emoji IN ('😀','😃','😄','😁','😅','😂','🤣','😊','🙂','🙃','😉','😍','🥰','🤩','😎','🤔','🫡','🤗','🤭','😮','😲','😢','😭','😬','😴','😡','🥳','🤯','👍','👎','👏','🙌','🤝','🙏','💪','👋','👌','✌️','🤞','🤟','🫶','👀','❤️','🧡','💛','💚','💙','💜','🖤','🤍','💔','💕','🎉','🎊','🔥','✨','⭐','💯','✅','❌','🚀','🏆','🥇','💡','📈','📉','💰','☕','🍀','🌟'));
COMMIT;
