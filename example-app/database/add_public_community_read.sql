-- Run in Supabase SQL Editor for existing installations. Safe to rerun.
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
COMMIT;
