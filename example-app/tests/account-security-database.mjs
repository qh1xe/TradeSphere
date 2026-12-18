// Run with: node tests/account-security-database.mjs <path-to-pglite/dist/index.js>
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const { PGlite } = await import(pathToFileURL(process.argv[2]).href);
const db = new PGlite();
const owner = '11111111-1111-4111-8111-111111111111';
const member = '22222222-2222-4222-8222-222222222222';
const other = '33333333-3333-4333-8333-333333333333';
const scalar = async query => Object.values((await db.query(query)).rows[0])[0];

async function asUser(user, level, role = 'authenticated') {
    await db.exec(`RESET ROLE; SET request.jwt.claims = '${JSON.stringify({ sub: user, aal: level })}'; SET ROLE ${role};`);
}

try {
    await db.exec(`
        CREATE ROLE anon;
        CREATE ROLE authenticated;
        CREATE ROLE authenticator;
        CREATE ROLE service_role;
        CREATE SCHEMA auth;
        CREATE TABLE auth.users(id uuid PRIMARY KEY, email text);
        CREATE TABLE auth.mfa_factors(user_id uuid REFERENCES auth.users, status text);
        CREATE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql STABLE
            AS $$ SELECT current_setting('request.jwt.claims', true)::jsonb $$;
        CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE
            AS $$ SELECT (auth.jwt()->>'sub')::uuid $$;
        GRANT USAGE ON SCHEMA auth TO authenticated, anon;
        CREATE SCHEMA storage;
        CREATE TABLE storage.objects(id bigint GENERATED ALWAYS AS IDENTITY, bucket_id text, name text);
        ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
        GRANT USAGE ON SCHEMA storage TO authenticated;
        GRANT SELECT, INSERT, UPDATE ON storage.objects TO authenticated;
        CREATE POLICY storage_read ON storage.objects FOR SELECT TO authenticated USING (true);
    `);
    const migrate = async file => db.exec(await readFile(new URL('../database/' + file, import.meta.url), 'utf8'));
    for (const file of ['tradesphere.sql', 'add_owner_moderation.sql', 'add_member_messaging.sql']) {
        await migrate(file);
    }
    await db.exec(`ALTER ROLE authenticator SET pgrst.db_pre_request = 'public.existing_hook';`);
    await assert.rejects(migrate('add_account_security.sql'), /Existing Data API request hook/);
    await db.exec(`ROLLBACK; ALTER ROLE authenticator RESET pgrst.db_pre_request;`);
    await migrate('add_account_security.sql');
    await migrate('add_account_security.sql');
    await db.exec(`
        INSERT INTO auth.users(id) VALUES ('${owner}'), ('${member}'), ('${other}');
        INSERT INTO public.profiles(id, username, display_name) VALUES
            ('${owner}', 'owner', 'Owner'), ('${member}', 'member', 'Member'), ('${other}', 'other', 'Other');
        INSERT INTO public.site_owners(user_id) VALUES ('${owner}');
        INSERT INTO auth.mfa_factors VALUES ('${owner}', 'verified'), ('${member}', 'unverified');
        INSERT INTO public.messages(sender_id, recipient_id, body) VALUES ('${owner}', '${member}', 'Private');
        INSERT INTO storage.objects(bucket_id, name) VALUES ('profile-pictures', 'avatar.png'), ('unrelated', 'sample.png');
    `);

    await asUser(owner, 'aal1');
    assert.equal(await scalar('SELECT public.is_site_owner()'), false);
    await assert.rejects(db.exec('SELECT public.require_account_assurance()'), /Verify your sign-in/);
    await assert.rejects(db.exec(`SELECT public.moderate_community('warn', 'Test', '${other}')`), /Only the site owner/);
    assert.equal(await scalar('SELECT count(*) FROM public.messages'), 0);
    assert.equal(await scalar('SELECT count(*) FROM storage.objects'), 1);

    await asUser(owner, 'aal2');
    assert.equal(await scalar('SELECT public.is_site_owner()'), true);
    await db.exec('SELECT public.require_account_assurance()');
    await db.exec(`SELECT public.moderate_community('warn', 'Test', '${other}')`);
    assert.equal(await scalar('SELECT count(*) FROM public.messages'), 1);
    assert.equal(await scalar('SELECT count(*) FROM storage.objects'), 2);

    await asUser(member, 'aal1');
    await db.exec('SELECT public.require_account_assurance()');
    assert.equal(await scalar('SELECT count(*) FROM public.messages'), 1);

    await asUser(other, 'aal2');
    assert.equal(await scalar('SELECT public.is_site_owner()'), false);
    assert.equal(await scalar('SELECT count(*) FROM public.messages'), 0);
    assert.equal(await scalar(`WITH edited AS (UPDATE public.profiles SET bio = 'Changed' WHERE id = '${member}' RETURNING id) SELECT count(*) FROM edited`), 0);

    await asUser(null, null, 'anon');
    await db.exec('SELECT public.require_account_assurance()');
    await assert.rejects(db.exec('SELECT * FROM public.messages'), /permission denied/);
    console.log('Account assurance, message privacy, and owner permissions passed.');
} finally {
    await db.close();
}
