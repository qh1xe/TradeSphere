// Run with: node tests/moderation-database.mjs <absolute path to @electric-sql/pglite/dist/index.js>
// Uses an isolated in-memory PostgreSQL instance, never the application's database.
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const {PGlite} = await import(pathToFileURL(process.argv[2]).href);
const db = new PGlite();
const owner='11111111-1111-1111-1111-111111111111';
const member='22222222-2222-2222-2222-222222222222';
const other='33333333-3333-3333-3333-333333333333';
const sql = text => db.exec(text);
const scalar = async text => Object.values((await db.query(text)).rows[0])[0];
const asUser = async (id, role='authenticated') => { await sql(`RESET ROLE; SELECT set_config('request.jwt.claim.sub','${id}',false); SET ROLE ${role};`); };
try {
    await sql(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
        CREATE SCHEMA auth; CREATE TABLE auth.users(id uuid PRIMARY KEY,email text);
        CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
        GRANT USAGE ON SCHEMA auth TO authenticated,anon;
        CREATE SCHEMA storage; CREATE TABLE storage.objects(id bigint GENERATED ALWAYS AS IDENTITY, bucket_id text,name text);
        ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
        GRANT USAGE ON SCHEMA storage TO authenticated;
        GRANT INSERT,SELECT,UPDATE ON storage.objects TO authenticated;
        GRANT USAGE ON SEQUENCE storage.objects_id_seq TO authenticated;
        CREATE POLICY test_storage_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (true);
        CREATE POLICY test_storage_read ON storage.objects FOR SELECT TO authenticated USING (true);
        CREATE POLICY test_storage_update ON storage.objects FOR UPDATE TO authenticated USING (true);`);
    await sql(await readFile(new URL('../database/tradesphere.sql',import.meta.url),'utf8'));
    const migration = await readFile(new URL('../database/add_owner_moderation.sql',import.meta.url),'utf8');
    await sql(migration); await sql(migration); // Rerunnable setup.
    const communities = await readFile(new URL('../database/add_communities.sql',import.meta.url),'utf8');
    await sql(communities); await sql(communities);
    await sql(await readFile(new URL('../database/add_verified_staff.sql',import.meta.url),'utf8'));
    await sql(`INSERT INTO auth.users VALUES ('${owner}','c.w.learnenearn@gmail.com'),('${member}','member@example.test'),('${other}','other@example.test');
        INSERT INTO public.profiles(id,username,display_name) VALUES ('${owner}','owner','Owner'),('${member}','member','Member'),('${other}','other','Other');`);
    await sql(await readFile(new URL('../database/assign_site_owner.sql',import.meta.url),'utf8'));
    await asUser(member);
    await sql(`INSERT INTO public.communities(slug,name,created_by) VALUES ('crypto-trading','Crypto Trading','${member}')`);
    await assert.rejects(sql(`INSERT INTO public.communities(slug,name,created_by) VALUES ('crypto-trading','CRYPTO TRADING','${member}')`), /duplicate key/);
    await assert.rejects(sql(`INSERT INTO public.communities(slug,name,created_by) VALUES ('fake','Fake','${other}')`), /row-level security/);
    assert.equal(await scalar('SELECT public.is_site_owner()'),false);
    assert.deepEqual((await db.query('SELECT * FROM public.verified_staff()')).rows, [{user_id:owner}]);
    await assert.rejects(sql(`INSERT INTO public.site_owners(user_id) VALUES ('${member}')`), /permission denied/);
    await assert.rejects(sql(`SELECT public.moderate_community('warn','test','${other}')`), /Only the site owner/);
    await sql(`INSERT INTO public.posts(user_id,body) VALUES ('${member}','First post');
        INSERT INTO public.comments(post_id,user_id,body) VALUES (1,'${member}','Comment');`);
    await asUser(other);
    assert.equal((await db.query('DELETE FROM public.posts WHERE id=1 RETURNING id')).rows.length,0);
    await asUser(owner);
    assert.equal(await scalar('SELECT public.is_site_owner()'),true);
    await assert.rejects(sql(`SELECT public.moderate_community('suspend','test','${owner}')`), /Owner accounts/);
    await assert.rejects(sql(`SELECT public.moderate_community('suspend','test','${member}',NULL,2)`), /Invalid warning or suspension duration/);
    await assert.rejects(sql(`SELECT public.moderate_community('warn',' ','${member}')`), /Enter a reason/);
    await sql(`SELECT public.moderate_community('warn','Be respectful','${member}');
        SELECT public.moderate_community('suspend','Repeated abuse','${member}',NULL,7);`);
    await asUser(member);
    assert.equal(await scalar('SELECT public.can_participate()'),false);
    assert.equal(await scalar('SELECT count(*)::int FROM public.moderation_log'),2);
    for (const statement of [
        `INSERT INTO public.communities(slug,name,created_by) VALUES ('blocked','Blocked','${member}')`,
        `INSERT INTO public.posts(user_id,body) VALUES ('${member}','Blocked')`,
        `INSERT INTO public.comments(post_id,user_id,body) VALUES (1,'${member}','Blocked')`,
        `INSERT INTO public.post_likes(user_id,post_id) VALUES ('${member}',1)`,
        `INSERT INTO public.follows(follower_id,followed_id) VALUES ('${member}','${other}')`,
        `INSERT INTO public.messages(sender_id,recipient_id,body) VALUES ('${member}','${other}','Blocked')`,
        `INSERT INTO storage.objects(bucket_id,name) VALUES ('profile-pictures','${member}/picture.png')`,
        `INSERT INTO storage.objects(bucket_id,name) VALUES ('post-photos','${member}/photo.png')`,
    ]) await assert.rejects(sql(statement), /row-level security/);
    assert.equal((await db.query(`UPDATE public.profiles SET bio='Bypass' WHERE id='${member}' RETURNING id`)).rows.length,0);
    assert.equal((await db.query(`UPDATE public.posts SET body='Bypass' WHERE id=1 RETURNING id`)).rows.length,0);
    await assert.rejects(sql(`DELETE FROM public.account_suspensions WHERE user_id='${member}'`), /permission denied/);
    await assert.rejects(sql(`DELETE FROM public.moderation_log`), /permission denied/);
    await asUser(other);
    assert.equal(await scalar('SELECT count(*)::int FROM public.moderation_log'),0);
    assert.equal(await scalar('SELECT count(*)::int FROM public.account_suspensions'),0);
    assert.equal(await scalar('SELECT count(*)::int FROM public.site_owners'),0);
    await asUser(owner);
    await sql(`SELECT public.moderate_community('delete_comment','Abusive comment',NULL,1);
        SELECT public.moderate_community('restore','Appeal accepted','${member}');`);
    await asUser(member);
    assert.equal(await scalar('SELECT public.can_participate()'),true);
    await sql(`INSERT INTO public.comments(post_id,user_id,body) VALUES (1,'${member}','Allowed again');
        INSERT INTO public.post_likes(user_id,post_id) VALUES ('${member}',1);`);
    await asUser(owner);
    await sql(`SELECT public.moderate_community('delete_post','Off topic',NULL,1)`);
    assert.equal(await scalar('SELECT count(*)::int FROM public.comments'),0);
    assert.equal(await scalar('SELECT count(*)::int FROM public.post_likes'),0);
    assert.equal(await scalar('SELECT count(*)::int FROM public.moderation_log'),5);
    await assert.rejects(sql(`SELECT public.moderate_community('delete_post','Missing',NULL,1)`), /no longer exists/);
    assert.equal(await scalar('SELECT count(*)::int FROM public.moderation_log'),5);
    await sql(`SELECT public.moderate_community('suspend','Indefinite','${member}')`);
    await asUser(member);
    assert.equal(await scalar('SELECT public.can_participate()'),false);
    await sql(`RESET ROLE; UPDATE public.account_suspensions SET until_at = now() - interval '1 day';`);
    await asUser(member);
    assert.equal(await scalar('SELECT public.can_participate()'),true);
    await asUser('', 'anon');
    assert.equal(await scalar('SELECT count(*)::int FROM public.communities'),4);
    await assert.rejects(sql(`INSERT INTO public.communities(slug,name) VALUES ('guest','Guest')`), /permission denied/);
    await assert.rejects(sql(`SELECT public.moderate_community('warn','Attempt','${member}')`), /permission denied/);
    console.log('PASS: PostgreSQL owner assignment, privilege escalation prevention, private notices, immutable audit, suspended writes/storage, restoration, expiry, deletion cascades and anonymous denial.');
} finally { await db.close(); }
