-- Run after tradesphere.sql, for both existing and new installations.
BEGIN;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS photo_path TEXT;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('post-photos', 'post-photos', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET public = false,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS post_photos_read ON storage.objects;
CREATE POLICY post_photos_read ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'post-photos');

DROP POLICY IF EXISTS post_photos_upload ON storage.objects;
CREATE POLICY post_photos_upload ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'post-photos' AND (storage.foldername(name))[1] = (select auth.uid())::text);

DROP POLICY IF EXISTS post_photos_delete ON storage.objects;
CREATE POLICY post_photos_delete ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'post-photos' AND (storage.foldername(name))[1] = (select auth.uid())::text);
COMMIT;
