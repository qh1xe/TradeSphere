// Run: node tests/message-actions-database.mjs <path-to-pglite/dist/index.js>
// Runs only against disposable, in-memory PostgreSQL.
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const { PGlite } = await import(pathToFileURL(process.argv[2]).href);
const db = new PGlite();
const sql = text => db.exec(text);
const scalar = async text => Object.values((await db.query(text)).rows[0])[0];
const a = '11111111-1111-4111-8111-111111111111';
const b = '22222222-2222-4222-8222-222222222222';
const c = '33333333-3333-4333-8333-333333333333';
const asUser = async id => sql(`RESET ROLE; SELECT set_config('request.jwt.claim.sub','${id}',false); SET ROLE authenticated;`);
try {
    await sql(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
        CREATE SCHEMA auth; CREATE TABLE auth.users(id uuid PRIMARY KEY,email text);
        CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
        GRANT USAGE ON SCHEMA auth TO authenticated,anon;
        CREATE SCHEMA storage; CREATE TABLE storage.objects(id bigint GENERATED ALWAYS AS IDENTITY, bucket_id text,name text);
        ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
        GRANT USAGE ON SCHEMA storage TO authenticated;
        GRANT INSERT,SELECT,UPDATE ON storage.objects TO authenticated;
        GRANT USAGE ON SEQUENCE storage.objects_id_seq TO authenticated;`);
    for (const file of ['tradesphere.sql','add_owner_moderation.sql','add_member_messaging.sql','add_message_actions.sql','add_message_actions.sql']) {
        await sql(await readFile(new URL('../database/' + file, import.meta.url), 'utf8'));
    }
    await sql(`INSERT INTO auth.users VALUES ('${a}','a@example.test'),('${b}','b@example.test'),('${c}','c@example.test');
        INSERT INTO profiles(id,username,display_name) VALUES ('${a}','alice','Alice'),('${b}','bob','Bob'),('${c}','carol','Carol');`);
    await asUser(a);
    await sql(`INSERT INTO messages(sender_id,recipient_id,body) VALUES ('${a}','${b}','Hello');`);
    await sql(`SELECT message_action('edit',1,'Updated');`);
    assert.equal(await scalar('SELECT body FROM messages WHERE id=1'), 'Updated');
    await asUser(b);
    await assert.rejects(sql(`SELECT message_action('edit',1,'Forged')`), /only edit/);
    await assert.rejects(sql(`SELECT message_action('delete',1)`), /only delete/);
    await assert.rejects(sql(`SELECT message_action('reply',1,'Wrong conversation','${c}')`), /same conversation/);
    await sql(`SELECT message_action('reply',1,'Reply','${a}')`);
    assert.equal(String(await scalar(`SELECT reply_to_id FROM messages WHERE body='Reply'`)), '1');
    await sql(`SELECT message_action('react',1,'👍')`);
    assert.equal(await scalar('SELECT emoji FROM message_reactions WHERE message_id=1'), '👍');
    await sql(`SELECT message_action('react',1,NULL)`);
    assert.equal(await scalar('SELECT count(*) FROM message_reactions'), 0);
    await sql(`SELECT message_action('forward',1,NULL,'${c}')`);
    assert.equal(await scalar(`SELECT forwarded FROM messages WHERE recipient_id='${c}'`), true);
    await asUser(c);
    assert.equal(await scalar('SELECT count(*) FROM messages WHERE id=1'), 0);
    await assert.rejects(sql(`SELECT message_action('forward',1,NULL,'${b}')`), /unavailable/);
    await assert.rejects(sql(`SELECT message_action('react',1,'👍')`), /unavailable/);
    await asUser(a);
    await assert.rejects(sql(`INSERT INTO messages(sender_id,recipient_id,body,forwarded) VALUES ('${a}','${b}','Fake',true)`), /permission denied/);
    await sql(`SELECT message_action('reply',1,'Own reply','${b}')`);
    await sql(`SELECT message_action('delete',1)`);
    assert.equal(await scalar('SELECT body FROM messages WHERE id=1'), 'Message deleted');
    assert.equal(await scalar('SELECT deleted_at IS NOT NULL FROM messages WHERE id=1'), true);
    assert.equal(String(await scalar(`SELECT reply_to_id FROM messages WHERE body='Own reply'`)), '1');
    assert.equal(await scalar('SELECT count(*) FROM message_reactions WHERE message_id=1'), 0);
    for (const action of ['edit', 'react', 'reply', 'forward']) {
        await assert.rejects(sql(`SELECT message_action('${action}',1,'Text','${b}')`), /unavailable/);
    }
    console.log('PASS: migration compiles and reruns; edits, deletes, reactions, replies, forwarding and participant permissions verified.');
} finally { await db.close(); }
