# TradeSphere Supabase database

## Public community browsing

Run `add_public_community_read.sql` in the Supabase SQL Editor after the base schema and photo migrations. Guests can read posts, author profiles, comments, like counts, and community photos. All posting and social actions still require authentication. Messages, blocks, and follows remain private to authenticated access. Apply this to new and existing installations.

## Reposts

Run `add_reposts.sql` in the existing project's Supabase SQL Editor to enable reposts.
The migration adds a `post_reposts` table with one repost per member/original post,
owner-only insert/delete policies, and authenticated read access. Deleting an
original post removes its reposts automatically. Suspended members cannot create
reposts when the moderation migration is installed. Both member pages and My
profile have separate Posts and Reposts tabs. Until this migration is applied,
the existing feed still works and repost buttons are disabled.

`tradesphere.sql` is the community-only PostgreSQL schema for Supabase.

## New Supabase project

1. Open SQL Editor > New query in a project without these application tables.
2. Paste `tradesphere.sql` and run it once as the project database owner.
3. Check Table Editor for seven tables: profiles, posts, comments, post_likes, follows, user_blocks and messages.
4. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `example-app/.env`, as described in the root README.

The import uses a transaction and never drops existing tables. Do not reimport it over an existing installation.

## Post photos

Run `add_post_photos.sql` in the Supabase SQL Editor after the base schema, for both new and existing installations. This adds `posts.photo_path` and a private `post-photos` bucket. It is safe to rerun. Signed-in members can view photos; uploads and deletion are restricted to each user's UUID folder. JPG, PNG, and WebP files are limited to 5 MB. The app uses temporary signed URLs to display images, and attempts to remove an uploaded file if saving the post fails. No service-role key is needed in the browser.

## Already imported the previous schema?

Run `remove_learning.sql` instead. It permanently removes the old courses, modules, lessons, quizzes, progress, educational resources, bookmarks, categories and glossary tables, including their data. Back up that data first if needed. Community tables and Supabase Auth users remain intact. This migration intentionally avoids CASCADE: unexpected external dependencies cause it to fail and roll back rather than deleting them.

## Accounts and access

### Authenticator apps and session revocation

1. In Supabase Auth, enable authenticator app enrollment and verification. Set the maximum enrolled MFA factors per user to 1 (local Supabase setting `auth.mfa.max_enrolled_factors = 1`). This enforces the limit outside the settings page, including concurrent requests. Review existing accounts with multiple factors before rollout. Deploy the updated frontend, then have every site owner enroll an authenticator under **Profile & account settings → Account security**.
2. Apply `add_account_security.sql` after the owner moderation and messaging migrations. This makes owner privileges require an MFA-verified session and requires the second factor for Data API calls, direct message access, and configured upload buckets when a user has enrolled. Apply this migration again if reinstalling `add_owner_moderation.sql`. If this project has a custom PostgREST request hook, integrate the assurance check with that hook before enabling enforcement.
3. In hosted Auth, enable email confirmation, secure email changes and secure password changes. Review rate limits for password sign-in and recovery, enable leaked-password protection when supported by the plan, and keep only the exact redirect URLs the app requires. If enabling CAPTCHA, integrate and test token submission in the affected forms first.
4. Verify with dedicated test accounts. Confirm a guest can browse community content and cannot read DMs, message pictures, or private account data. Check that recipients can open their own messages and an unrelated account cannot. Confirm members can edit only their own profile and upload or delete only their own files. Review readable profile fields for contact details and other private data.
5. Test password and Google sign-in with an enrolled account. Reject an incorrect code, accept a fresh code, and confirm private data is denied before verification. Test that owner actions are denied with a first-factor-only session and succeed once MFA is verified. Also test password recovery and email changes with an enrolled account.
6. Sign in from two browser profiles and run **Sign out of all devices**. Confirm that both sessions can no longer refresh. Already-issued access tokens remain usable until they expire. Keep the token lifetime short enough for your deployment.

Use the [Supabase production security checklist](https://supabase.com/docs/guides/security/production-checklist) to review hosted settings. Use a project with test data to verify the migration and login flows before production.

### Password reset

Login has a Forgot your password link, and My profile has Reset your password under Email & phone. `/forgot-password` sends a Supabase recovery email; `/reset-password` validates the resulting authenticated session and saves a matching new password of at least 8 characters. Invalid/expired links offer a fresh request. The recovery session is signed out locally after a successful update.

In Supabase Authentication > URL Configuration, add each site's exact `/reset-password` URL to Redirect URLs (including your local development origin). Set Site URL to the correct deployed origin, and configure working email delivery/SMTP. Keep the recovery email template's `{{ .ConfirmationURL }}` link so Supabase validates the recovery token before redirecting. No schema migration is needed. Verify with a test account: request an email, follow it, reject mismatched passwords, save a new password, then log in with it. Email delivery and redirect configuration require Supabase administrator access and are not configured by the browser. API reference: https://supabase.com/docs/reference/javascript/auth-resetpasswordforemail.

### Contact changes and verification

The profile page has private email and phone settings. Email changes use Supabase Auth confirmation links; phone changes use `updateUser({ phone })` followed by `verifyOtp({ phone, token, type: 'phone_change' })`. Pending values come from Auth (`new_email` / `new_phone`) so they survive reloads. Existing signup phone metadata is explicitly unverified; verified contact numbers are read from Auth's `phone` and `phone_confirmed_at`, never metadata or public profiles.

Before deploying, configure the hosted Supabase project (these settings cannot be enforced by browser code):

- Enable email confirmations and Secure email change in Auth's email provider settings. Keep email delivery/SMTP configured. Secure email change requires confirmation in both inboxes.
- Enable the phone provider, configure an SMS provider, and require phone confirmations (do not enable SMS autoconfirm). Without SMS delivery, phone changes will report a provider error and cannot be verified.
- Add the application's exact `/profile` URL to Auth's allowed redirect URLs for local and production environments.
- Also allow `/profile?verify=phone`, used after email confirmation. After signup/email confirmation or sign-in, an unverified signup number requests an SMS on this page when a country can be determined. Existing pending requests are restored without resending. SMS failures leave the number unverified and allow a manual retry.
- Test with a dedicated account: request each change, reload and confirm the old value remains active, reject an incorrect/expired SMS code, then complete verification and check the new value. Check resending, duplicate contacts, and delivery rate limits as well.

No schema migration is required. Reference: [updateUser](https://supabase.com/docs/reference/javascript/auth-updateuser), [verifyOtp](https://supabase.com/docs/reference/javascript/auth-verifyotp), [SMS setup](https://supabase.com/docs/guides/auth/phone-login).

Signup and contact changes require a country selection. `libphonenumber-js/max` validates the national numbering rules and the resolved country (including shared calling codes such as +1), rejects extensions, and stores numbers in E.164 format. This is browser input validation, not proof of residence, number assignment or SMS deliverability; only a successful Auth SMS challenge proves access to a number. Never trust editable signup metadata as verified identity. The application checks public Auth settings before sending and reports disabled phone authentication explicitly. Hosted provider credentials and confirmation settings require Supabase dashboard/admin access; the browser publishable key cannot configure them.

SMS setup: in Supabase Dashboard, open Authentication > Sign In / Providers > Phone, enable the provider, choose your SMS provider, enter its credentials in the dashboard, enable phone confirmation, and save. For Twilio, configure its Account SID, Auth Token and Messaging Service SID. Ensure the provider account supports sending to your users' countries; trial accounts may restrict recipients. Test delivery with a phone you control and confirm the code through the profile form. Do not put SMS-provider secrets in Vite environment variables or browser code.

### Username rules

For existing installations, run `add_username_rules.sql` in the Supabase SQL Editor before using the updated profile page. New installations include these rules in `tradesphere.sql`. Usernames are unique ignoring capitalization and surrounding spaces. New choices use 3Ã¢â‚¬â€œ50 ASCII letters, numbers or underscores and are stored in lowercase. The first change from an automatically generated username is available immediately; subsequent changes require 14 days. Existing profiles receive a first change immediately because there is no previous change history. Display names remain separate and non-unique.

The database trigger owns `username_changed_at`, prevents clients from resetting the cooldown, and allows unrelated profile edits during the wait. The unique index prevents concurrent claims of the same name. A released username can be claimed by another account. If existing names conflict ignoring case or outer spaces, the migration rolls back; resolve those collisions before rerunning.

Supabase Auth manages accounts, passwords and password resets. After signup and sign-in, insert a `profiles` row with `id` equal to the authenticated user's UUID, a unique `username`, and `display_name`. No signup trigger or sample accounts are created. A profile must exist before its user creates posts, messages or related records.

All seven tables have row-level security. Anonymous access is disabled. Signed-in users can read profiles and community content, edit their own profiles/posts/comments, and manage their own likes, follows and blocks. Profiles contain community-visible information only. Blocks are private. Messages are readable only by their sender and recipient; either user's block prevents new messages.

The login and registration pages use Supabase Auth. After sign-in, the app creates a missing profile with a UUID-based username and the registered display name. Phone numbers remain in Auth metadata, outside the community-visible profile. Community content pages still need Supabase queries wired up. Importing this file does not alter Laravel's database configuration or connect Laravel authentication to Supabase Auth. Use trusted server code or the SQL Editor for message read receipts and account deletion for now. Supply `updated_at` values when updating rows. Keep service-role credentials on the server and enforce application authorization there.

Threaded replies, reports, general notifications, private-profile settings and Realtime subscriptions are not configured. Storage and owner moderation require the migrations below.

## Course progress

Run `add_course_progress.sql` in the existing project's Supabase SQL Editor to enable account-backed course saving. This separate table stores each account's SCORM resume token, completion measure, status and scores; row-level security restricts reads and writes to the owning account. Guests keep browser-local progress. Signed-in course pages restore account progress before enabling the player, save changes automatically, and retain a browser backup with pending saves for retry. The course library restores saved progress from the account as well. Until the migration is applied, the UI reports that account sync is unavailable and keeps browser saving available. Existing guest progress is not automatically assigned to an account. Simultaneous course sessions use the latest saved snapshot.

## Profile pictures

Run `add_profile_pictures.sql` after the base schema for new and existing installations, before deploying the frontend. This adds `profiles.avatar_path` and a private `profile-pictures` bucket. Signed-in members can view pictures; uploads and deletion are restricted to the account UUID folder. JPG, PNG and WebP are limited to 5 MB. Pictures can be changed on the community or profile page.

## Site owner and moderation

1. Run `add_owner_moderation.sql` in the Supabase SQL Editor as the database administrator, after the base schema. It is safe to rerun.
2. Run `assign_site_owner.sql`. This looks up the exact Auth email c.w.learnenearn@gmail.com and assigns its UUID; it fails if the account does not exist or is ambiguous. It never trusts a display name, profile field, or browser metadata.
3. Refresh Community while signed into that account. The profile card shows Site owner, and Owner tools appears above the feed. No browser service-role key is needed.

Owners can search usernames, delete real posts/comments, issue private warnings, suspend for 1/7/30 days or until restored, restore access, and review a paginated audit history. Every action requires a reason and explicit confirmation. Sample/demo posts are not database content and are excluded. Warnings and suspension notices appear on the affected member's Community page; they are not public badges or emails.

The role, suspensions and audit log cannot be changed directly by browser accounts. The protected RPC checks owner membership on every call and records the actor and target atomically with the action. Owner accounts cannot be warned or suspended through the UI/RPC. Restrictive RLS blocks suspended accounts from creating or changing posts, comments, likes, follows, messages, profiles and community photo uploads, even through direct API requests. Reading and deleting their own content remain possible. Expiration is enforced by database time. Suspensions restrict community participation, not Supabase Auth login.

Deleting posts cascades to comments and likes. Stored photo objects are retained in private storage; existing signed image URLs may remain valid until expiry. Moderation does not expose private messages, change credentials, erase Auth accounts or delegate ownership. Use trusted Supabase administration for those operations.

Validation: `node --test tests/*.test.mjs` covers client request validation. `node tests/moderation-database.mjs <path-to-pglite/dist/index.js>` runs the real schema/RLS in disposable PostgreSQL with test Auth/storage schemas (install @electric-sql/pglite outside the app). `node tests/moderation-ui.mjs <path-to-playwright>` checks the mocked owner workflow in installed Chrome. No test connects to production.

## Searchable communities

After `add_owner_moderation.sql`, run `add_communities.sql` in the Supabase SQL Editor. This creates the searchable registry and seeds Nasdaq, Forex and Beginners; it is safe to rerun. The sidebar and post composer search this registry. Signed-in members who are not suspended can create communities. Names use 3Ã¢â‚¬â€œ50 ASCII letters/numbers with spaces or single hyphens; normalized slugs are unique across capitalization and spaces/hyphens. Concurrent duplicate creation selects the existing community. Browser accounts cannot rename or delete registry entries. Public visitors can search but must sign in to create.

Posts continue using their existing `#community-slug` tags, so old posts and default communities still work. Community creation and posting are separate actions: an empty community remains available even if its first post is cancelled. If registry setup is missing or search fails, the picker offers the three existing communities and explains that search is unavailable; it does not claim that a failed search proves a name is unused.

## Community resources

### Trusted trader tags

After resource setup and verified staff setup, run `add_trusted_traders.sql`. Verified staff (currently administrator-assigned site owners) can search members in Owner tools on Community or My profile and select Add trusted trader or Remove trusted trader. The green tag appears on profiles, posts and comments. This uses the resource contributor role: assigning the tag also enables resource submissions, while removing it revokes that permission (site owners retain their own resource access). Existing approved resource contributors receive the tag too. Staff badges remain blue. Database permissions prevent ordinary members from assigning tags, including via direct API calls. Refresh an already-open profile to see changes.

Run `add_community_resources.sql` after `tradesphere.sql` and `add_owner_moderation.sql` before deploying the Resources feature. Signed-in members can browse Resources from the community sidebar. Site owners and approved resource contributors who are not suspended can submit a title, HTTP(S) link and explanation of why they trust it. Contributor approval is separate from the staff badge and cannot be self-assigned through the browser.

Approve a trader through the Supabase SQL Editor as administrator, using their actual profile UUID:

```sql
INSERT INTO public.trusted_resource_contributors (user_id)
VALUES ('APPROVED-PROFILE-UUID') ON CONFLICT DO NOTHING;
```

Revoke their contributor access with `DELETE FROM public.trusted_resource_contributors WHERE user_id = 'APPROVED-PROFILE-UUID';`. Revocation preserves previously shared links. Membership and submission permissions are enforced by database RLS, including direct API requests. The contributor's explanation represents their recommendation; links are not automatically checked or endorsed by TradeSphere.

## Verified staff badge setup

Run `add_verified_staff.sql` after owner moderation is installed. Signed-in members can read the UUIDs assigned by the administrator to `site_owners`; community posts and comments display a blue Verified staff badge for those accounts. Names, email text and editable profile metadata never grant a badge. The function exposes only those UUIDs, not private account information. Missing setup or failed permission lookups hide the badges safely. The badge currently identifies site owners; separate employee roles are not introduced.

## Warning and suspension durations
Run `add_moderation_durations.sql` after owner moderation setup on existing databases. Fresh setups include these columns in `add_owner_moderation.sql`. Both actions support 1, 7 or 30 days, with no expiry for warnings and until restored for suspensions. Expired warnings stay in audit history and do not restrict participation. Older entries show Duration not recorded; their expiry is not inferred.

## Resource likes
Run `add_resource_likes.sql` after resource and owner moderation setup. Members can like resources once, remove their own likes, and copy the resource link. Resource cards display the contributor display name and link to their profile. If likes setup is unavailable, resources and sharing remain available while like buttons are disabled.

## Resource editing
Run `add_resource_editing.sql` after resource setup to allow authors to update their own resource title, URL and description. Database policies check ownership and participation status; the update grant excludes author, ID and creation time.

## Profile social links
Run `add_profile_social_links.sql` after `tradesphere.sql` to enable social links in My profile. Members can save Instagram, TikTok, Reddit, Discord, YouTube and X links; only the owner can edit them and signed-in members can view them. Existing profile features remain available before migration.

## Post edit limits
Run `add_post_edit_rules.sql` after `tradesphere.sql`, before deploying the frontend changes. A database trigger permits one update strictly within 336 hours of publishing, stamps the edit time using database time, and prevents changing the original publishing time or clearing the edit record. Existing posts with a non-null `updated_at` count as already edited. Profile and community menus disable editing with an explanation once either limit is reached. Deletion remains available. The migration is safe to rerun.

## Public member profiles

Run `add_public_member_profiles.sql` after the other feature migrations to let guests browse member profiles, social links, posts, reposts, and follower counts. It includes the public community read migration. Follow relationships become publicly readable; messages and blocks stay restricted. Following and other writes still require authentication. Guests are prompted to log in or register when they click Follow or a follower/following list.

## Member messaging

Run `add_member_messaging.sql` in the Supabase SQL Editor after `tradesphere.sql` and `add_owner_moderation.sql`, before deploying messaging for all members. This also removes owner-only restrictions if `add_owner_messaging.sql` was previously applied. The old owner migration is superseded; do not run it after the member migration. Participants can read their own conversations; authenticated senders can send up to 4,000 characters, subject to existing block and suspension checks. Other members cannot read a conversation they are not part of.

The JavaScript interface at `/messages` is available to every authenticated member. Guests and failed authentication checks retain the coming-soon page. Members can open Your messages from their profile, search usernames, open a trader's Message link, read the latest 100 messages, send messages, and manually refresh. The inbox covers the latest 200 messages involving the signed-in member. Read receipts, realtime updates and attachments are not implemented.

## Message actions

After `add_member_messaging.sql`, run `add_message_actions.sql` before deploying the message action buttons. It adds reply links, edit timestamps, forwarded markers and per-member emoji reactions. The checked `message_action` RPC restricts every action to a participant, permits only the sender to edit or delete, enforces messaging suspension and block checks on edit/reply/forward, and copies forwarded text on the server. Delete erases the message text and leaves a Message deleted placeholder for both participants. Reactions are removed and replies retain a link to the placeholder. Forwarding creates an independent text copy without disclosing the original sender or conversation. Replies stay in the same conversation; previews show the current original text when it is within the loaded 100 messages. Clicking your selected reaction removes it; choosing another replaces it. Normal browser inserts can only write sender, recipient and body, preventing forged reply or edit metadata. No live database migration has been applied by the code changes.

Run `add_deleted_message_placeholders.sql` in the Supabase SQL Editor after `add_message_actions.sql` for existing installations. Deleted messages retain their timestamp and cannot be edited, reacted to, replied to or forwarded. Previously permanently deleted messages cannot be restored.

For the expanded searchable reaction picker, run `add_expanded_message_reactions.sql` after `add_message_actions.sql`. This widens the allowed emojis without changing participant permissions or the one-reaction-per-member rule. The live database has not been migrated by these source changes.

## Message pictures

Run `add_message_pictures.sql` in Supabase SQL Editor after the message actions and deleted-message-placeholder migrations. This enables one JPG, PNG, WebP or GIF (up to 5 MB) per message, with an optional caption and support for replies. Pictures are stored in a private table with participant-only reads and are erased on message deletion. Sending a picture and its message is atomic. Forwarding currently copies text only. Existing text messaging works before this migration; picture sends require it. The live database has not been migrated by these source changes.
