# TradeSphere Supabase database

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

### Username rules

For existing installations, run `add_username_rules.sql` in the Supabase SQL Editor before using the updated profile page. New installations include these rules in `tradesphere.sql`. Usernames are unique ignoring capitalization and surrounding spaces. New choices use 3–50 ASCII letters, numbers or underscores and are stored in lowercase. The first change from an automatically generated username is available immediately; subsequent changes require 14 days. Existing profiles receive a first change immediately because there is no previous change history. Display names remain separate and non-unique.

The database trigger owns `username_changed_at`, prevents clients from resetting the cooldown, and allows unrelated profile edits during the wait. The unique index prevents concurrent claims of the same name. A released username can be claimed by another account. If existing names conflict ignoring case or outer spaces, the migration rolls back; resolve those collisions before rerunning.

Supabase Auth manages accounts, passwords and password resets. After signup and sign-in, insert a `profiles` row with `id` equal to the authenticated user's UUID, a unique `username`, and `display_name`. No signup trigger or sample accounts are created. A profile must exist before its user creates posts, messages or related records.

All seven tables have row-level security. Anonymous access is disabled. Signed-in users can read profiles and community content, edit their own profiles/posts/comments, and manage their own likes, follows and blocks. Profiles contain community-visible information only. Blocks are private. Messages are readable only by their sender and recipient; either user's block prevents new messages.

The login and registration pages use Supabase Auth. After sign-in, the app creates a missing profile with a UUID-based username and the registered display name. Phone numbers remain in Auth metadata, outside the community-visible profile. Community content pages still need Supabase queries wired up. Importing this file does not alter Laravel's database configuration or connect Laravel authentication to Supabase Auth. Use trusted server code or the SQL Editor for message read receipts and account deletion for now. Supply `updated_at` values when updating rows. Keep service-role credentials on the server and enforce application authorization there.

Threaded replies, shares, reports, notifications, private-profile settings, moderation roles, audit logs, Realtime subscriptions and Storage buckets are not configured.

The restored Learn to Trade pages use static lessons and browser-local progress. They do not need learning tables in Supabase.
