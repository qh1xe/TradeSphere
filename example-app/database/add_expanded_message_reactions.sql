BEGIN;

-- Expanded emoji whitelist shared with the reaction picker.
ALTER TABLE public.message_reactions DROP CONSTRAINT IF EXISTS message_reactions_emoji_check;
ALTER TABLE public.message_reactions ADD CONSTRAINT message_reactions_emoji_check CHECK (emoji IN ('😀','😃','😄','😁','😅','😂','🤣','😊','🙂','🙃','😉','😍','🥰','🤩','😎','🤔','🫡','🤗','🤭','😮','😲','😢','😭','😬','😴','😡','🥳','🤯','👍','👎','👏','🙌','🤝','🙏','💪','👋','👌','✌️','🤞','🤟','🫶','👀','❤️','🧡','💛','💚','💙','💜','🖤','🤍','💔','💕','🎉','🎊','🔥','✨','⭐','💯','✅','❌','🚀','🏆','🥇','💡','📈','📉','💰','☕','🍀','🌟'));
COMMIT;
