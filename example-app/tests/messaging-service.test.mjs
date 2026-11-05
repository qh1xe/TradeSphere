import test from 'node:test';
import assert from 'node:assert/strict';
import { loadMessages, sendMessage, searchMessageMembers, loadMessageInbox, actOnMessage, validateMessagePicture } from '../resources/js/messaging-service.mjs';

const owner = '11111111-1111-4111-8111-111111111111';
const member = '22222222-2222-4222-8222-222222222222';
function mock({ allowed = true, user = { id: owner }, rows = [], error = null } = {}) {
    const calls = [];
    const client = {
        calls,
        auth: { getUser: async () => ({ data: { user }, error: null }) },
        rpc: async name => { calls.push(['rpc', name]); return { data: allowed, error: null }; },
        from(table) {
            calls.push(['from', table]);
            const query = { then: resolve => Promise.resolve({ data: rows, error }).then(resolve) };
            for (const method of ['select', 'eq', 'neq', 'ilike', 'order', 'limit', 'or', 'in', 'insert']) {
                query[method] = (...args) => { calls.push([method, ...args]); return query; };
            }
            return query;
        },
    };
    return client;
}
test('guests cannot query or send messages', async () => {
    for (const options of [{ user: null }]) {
        for (const operation of [c => loadMessages(c, member), c => sendMessage(c, member, 'Hello'), c => searchMessageMembers(c, 'trader'), c => loadMessageInbox(c)]) {
            const client = mock(options);
            await assert.rejects(operation(client), /Sign in/);
            assert.equal(client.calls.some(call => call[0] === 'from'), false);
        }
    }
});
test('member messages use authenticated sender and trimmed text', async () => {
    const client = mock({ user: { id: member }, allowed: false });
    await sendMessage(client, owner, '  Hello there  ');
    assert.deepEqual(client.calls.find(call => call[0] === 'insert')[1], { sender_id: member, recipient_id: owner, body: 'Hello there' });
});
test('invalid recipients, self messages and empty or oversized messages never insert', async () => {
    for (const [recipient, body] of [['bad-id', 'Hi'], [owner, 'Hi'], [member, '  '], [member, 'a'.repeat(4001)]]) {
        const client = mock();
        await assert.rejects(sendMessage(client, recipient, body));
        assert.equal(client.calls.some(call => call[0] === 'insert'), false);
    }
});
test('conversation query restricts both directions to the owner and selected recipient', async () => {
    const client = mock({ rows: [{ id: 2 }, { id: 1 }] });
    assert.deepEqual(await loadMessages(client, member), [{ id: 1 }, { id: 2 }]);
    assert.equal(client.calls.find(call => call[0] === 'or')[1], `and(sender_id.eq.${owner},recipient_id.eq.${member}),and(sender_id.eq.${member},recipient_id.eq.${owner})`);
    assert.deepEqual(client.calls.find(call => call[0] === 'limit'), ['limit', 100]);
});
test('failed sends are reported instead of acknowledged as sent', async () => {
    await assert.rejects(sendMessage(mock({ error: { code: '42501' } }), member, 'Hello'), /could not be sent/);
});

test('message actions authenticate and reject invalid payloads before RPC', async () => {
    const guest = mock({ user: null });
    await assert.rejects(actOnMessage(guest, 'delete', 1), /Sign in/);
    const client = mock();
    for (const [action, id, text, recipient] of [
        ['unknown', 1], ['delete', 'bad'], ['edit', 1, '  '],
        ['reply', 1, 'hello', 'bad'], ['react', 1, 'unsupported'], ['forward', 1, null, 'bad'],
    ]) await assert.rejects(actOnMessage(client, action, id, text, recipient));
    assert.equal(client.calls.some(call => call[0] === 'rpc'), false);
});
test('reply and forwarding pass only original message ID to checked RPC', async () => {
    const client = mock(); const calls = [];
    client.rpc = async (name, args) => { calls.push([name, args]); return { error: null }; };
    await actOnMessage(client, 'reply', 42, ' Hello ', member);
    await actOnMessage(client, 'forward', 42, null, member);
    assert.deepEqual(calls, [
        ['message_action', { p_action: 'reply', p_message_id: '42', p_body: 'Hello', p_recipient: member }],
        ['message_action', { p_action: 'forward', p_message_id: '42', p_body: null, p_recipient: member }],
    ]);
});
test('failed edits and deletes are reported and reactions can be removed', async () => {
    const client = mock();
    client.rpc = async () => ({ error: { code: '42501' } });
    await assert.rejects(actOnMessage(client, 'edit', 42, 'Edited'), /could not be saved/);
    await assert.rejects(actOnMessage(client, 'delete', 42), /could not be saved/);
    client.rpc = async (_name, args) => { assert.equal(args.p_body, null); return { error: null }; };
    await actOnMessage(client, 'react', 42, null);
});


test('messages still load before the deleted placeholder migration is applied', async () => {
    const client = mock();
    const originalFrom = client.from.bind(client);
    let attempts = 0;
    client.from = table => {
        const query = originalFrom(table);
        query.then = resolve => Promise.resolve(++attempts === 1
            ? { data: null, error: { code: '42703', message: 'column messages.deleted_at does not exist' } }
            : { data: [{ id: 2, body: 'Hello' }, { id: 1, body: 'Earlier' }], error: null }).then(resolve);
        return query;
    };
    assert.deepEqual((await loadMessages(client, member)).map(row => row.id), [1, 2]);
    const columns = client.calls.filter(call => call[0] === 'select').map(call => call[1]);
    assert.equal(columns.length, 3);
    assert.equal(columns[2], 'message_id,data_url');
    assert.ok(columns[0].includes('deleted_at'));
    assert.ok(!columns[1].includes('deleted_at'));
    assert.equal(client.calls.filter(call => call[0] === 'or').length, 2);
});

test('permission and network errors do not trigger a schema fallback', async () => {
    for (const code of ['42501', 'NETWORK']) {
        const client = mock({ error: { code, message: 'Access denied' } });
        await assert.rejects(loadMessages(client, member), /could not be loaded/);
        assert.equal(client.calls.filter(call => call[0] === 'select').length, 1);
    }
});

test('expanded reactions reach the checked RPC without allowing arbitrary text', async () => {
    const client = mock();
    const saved=[];
    client.rpc=async (_name,args)=>{saved.push(args.p_body);return {error:null};};
    for(const emoji of ['🚀','👏','💚','🤔']) await actOnMessage(client,'react',42,emoji);
    assert.deepEqual(saved,['🚀','👏','💚','🤔']);
    await assert.rejects(actOnMessage(client,'react',42,'not an emoji'),/supported reaction/);
});

test('pictures reject unsupported formats and files above 5 MB', () => {
    assert.throws(() => validateMessagePicture({ type: 'image/svg+xml', size: 100 }), /Choose a JPG/);
    assert.throws(() => validateMessagePicture({ type: 'image/png', size: 5242881 }), /5 MB/);
    assert.throws(() => validateMessagePicture({ type: 'image/png', size: 0 }), /5 MB/);
    assert.doesNotThrow(() => validateMessagePicture({ type: 'image/jpeg', size: 5242880 }));
});
