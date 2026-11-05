-- Public member profiles, including community posts. Run in Supabase SQL Editor.
BEGIN;
GRANT SELECT ON public.profiles TO anon;
DROP POLICY IF EXISTS profiles_read ON public.profiles;
CREATE POLICY profiles_read ON public.profiles FOR SELECT TO anon, authenticated USING (true);
GRANT SELECT ON public.posts TO anon;
DROP POLICY IF EXISTS posts_read ON public.posts;
CREATE POLICY posts_read ON public.posts FOR SELECT TO anon, authenticated USING (true);
GRANT SELECT ON public.comments TO anon;
DROP POLICY IF EXISTS comments_read ON public.comments;
CREATE POLICY comments_read ON public.comments FOR SELECT TO anon, authenticated USING (true);
GRANT SELECT ON public.post_likes TO anon;
DROP POLICY IF EXISTS post_likes_read ON public.post_likes;
CREATE POLICY post_likes_read ON public.post_likes FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS community_photos_guest_read ON storage.objects;
CREATE POLICY community_photos_guest_read ON storage.objects FOR SELECT TO anon
USING (bucket_id IN ('post-photos', 'profile-pictures'));
GRANT SELECT ON public.follows TO anon;
DROP POLICY IF EXISTS follows_read ON public.follows;
CREATE POLICY follows_read ON public.follows FOR SELECT TO anon, authenticated USING (true);
DO $migration$
BEGIN
    IF to_regclass('public.post_reposts') IS NOT NULL THEN
        GRANT SELECT ON public.post_reposts TO anon;
        DROP POLICY IF EXISTS reposts_read ON public.post_reposts;
        CREATE POLICY reposts_read ON public.post_reposts FOR SELECT TO anon, authenticated USING (true);
    END IF;
    IF to_regclass('public.profile_social_links') IS NOT NULL THEN
        GRANT SELECT ON public.profile_social_links TO anon;
        DROP POLICY IF EXISTS social_links_read ON public.profile_social_links;
        CREATE POLICY social_links_read ON public.profile_social_links FOR SELECT TO anon, authenticated USING (true);
    END IF;
END;
$migration$;
NOTIFY pgrst, 'reload schema';
COMMIT;
