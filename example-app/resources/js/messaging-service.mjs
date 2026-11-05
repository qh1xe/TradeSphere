import { reactionEmojis } from './reaction-picker.mjs';


const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
async function authorize(client) {
    const { data, error } = await client.auth.getUser();
    if (error || !data.user) throw new Error('Sign in to use messaging.');
    return data.user.id;
}
async function read(query) {
    const { data, error } = await query;
    if (error) throw new Error('Messages could not be loaded. Please try again.');
    return data;
}
export async function searchMessageMembers(client, term) {
    const userId = await authorize(client);
    const search = term.trim();
    if (!search) return [];
    return read(client.from('profiles').select('id,display_name,username').neq('id', userId)
        .ilike('username', '%' + search.replace(/[\\%_]/g, '\\$&') + '%').order('username').limit(20));
}
export async function messageMember(client, id) {
    await authorize(client);
    if (!uuid.test(id)) throw new Error('Choose a valid member.');
    return read(client.from('profiles').select('id,display_name,username').eq('id', id).single());
}
export async function loadMessages(client, recipient) {
    const userId = await authorize(client);
    if (!uuid.test(recipient) || recipient === userId) throw new Error('Choose another trader to message.');
    const fields = 'id,sender_id,recipient_id,body,created_at,edited_at,reply_to_id,forwarded,message_reactions(user_id,emoji)';
    const query = columns => client.from('messages').select(columns)
        .or(`and(sender_id.eq.${userId},recipient_id.eq.${recipient}),and(sender_id.eq.${recipient},recipient_id.eq.${userId})`)
        .order('created_at', { ascending: false }).order('id', { ascending: false }).limit(100);
    let result = await query('deleted_at,' + fields);
    // Existing installations may not have applied the placeholder migration yet.
    const missingDeletedColumn = ['42703', 'PGRST204'].includes(result.error?.code)
        && /deleted_at/i.test(result.error.message || '');
    if (missingDeletedColumn) result = await query(fields);
    if (result.error) throw new Error('Messages could not be loaded. Please try again.');
    const messages = result.data.reverse();
    const ids = messages.filter(row => !row.deleted_at).map(row => row.id);
    if (ids.length) {
        const pictures = await client.from('message_pictures').select('message_id,data_url').in('message_id', ids);
        if (pictures.error && !['42P01', 'PGRST205'].includes(pictures.error.code)) throw new Error('Message pictures could not be loaded.');
        for (const row of messages) {
            const picture = pictures.data?.find(p => String(p.message_id) === String(row.id));
            if (picture) row.picture = picture.data_url;
        }
    }
    return messages;
}
export async function loadMessageInbox(client) {
    const userId = await authorize(client);
    const rows = await read(client.from('messages').select('id,sender_id,recipient_id,body,created_at')
        .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`).order('created_at', { ascending: false }).order('id', { ascending: false }).limit(200));
    const conversations = new Map();
    for (const row of rows) {
        const id = row.sender_id === userId ? row.recipient_id : row.sender_id;
        if (!conversations.has(id)) conversations.set(id, row);
    }
    if (!conversations.size) return [];
    const profiles = await read(client.from('profiles').select('id,display_name,username').in('id', [...conversations.keys()]));
    return [...conversations].map(([id, latest]) => ({ profile: profiles.find(profile => profile.id === id), latest })).filter(item => item.profile);
}
export async function sendMessage(client, recipient, body) {
    const userId = await authorize(client);
    if (!uuid.test(recipient) || recipient === userId) throw new Error('Choose another trader to message.');
    const text = body.trim();
    if (!text || text.length > 4000) throw new Error('Enter a message between 1 and 4,000 characters.');
    const { error } = await client.from('messages').insert({ sender_id: userId, recipient_id: recipient, body: text });
    if (error) throw new Error('Your message could not be sent. Please try again.');
}

export async function actOnMessage(client, action, messageId, body = null, recipient = null) {
    await authorize(client);
    if (!['edit', 'delete', 'react', 'forward', 'reply'].includes(action)) throw new Error('Choose a valid message action.');
    if (!/^[1-9]\d*$/.test(String(messageId))) throw new Error('Choose a valid message.');
    if (['reply', 'forward'].includes(action) && !uuid.test(recipient)) throw new Error('Choose a valid recipient.');
    if (['edit', 'reply'].includes(action)) {
        body = body?.trim();
        if (!body || body.length > 4000) throw new Error('Enter a message between 1 and 4,000 characters.');
    }
    if (action === 'react' && body !== null && !reactionEmojis.has(body)) throw new Error('Choose a supported reaction.');
    const { error } = await client.rpc('message_action', { p_action: action, p_message_id: String(messageId), p_body: body, p_recipient: recipient });
    if (error) throw new Error('This message action could not be saved. Refresh and try again.');
}


export function validateMessagePicture(file) {
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) throw new Error('Choose a JPG, PNG, WebP or GIF picture.');
    if (!file.size || file.size > 5 * 1024 * 1024) throw new Error('Choose a picture up to 5 MB.');
}
export async function sendPictureMessage(client, recipient, body, file, replyId = null) {
    const sender = await authorize(client);
    if (!uuid.test(recipient) || recipient === sender) throw new Error('Choose another trader to message.');
    if (body.trim().length > 4000) throw new Error('Use at most 4,000 characters.');
    validateMessagePicture(file);
    const data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Picture could not be read.'));
        reader.readAsDataURL(file);
    });
    const { error } = await client.rpc('send_picture_message', { p_recipient: recipient, p_body: body.trim(), p_picture: data, p_reply: replyId });
    if (error) throw new Error('Picture could not be sent. Check that picture messaging is enabled and try again.');
}
