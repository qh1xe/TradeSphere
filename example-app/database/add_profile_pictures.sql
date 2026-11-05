-- Run after tradesphere.sql, for both existing and new installations.
BEGIN;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_path TEXT;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('profile-pictures', 'profile-pictures', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET public = false,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS profile_pictures_read ON storage.objects;
CREATE POLICY profile_pictures_read ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'profile-pictures');

DROP POLICY IF EXISTS profile_pictures_upload ON storage.objects;
CREATE POLICY profile_pictures_upload ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'profile-pictures' AND (storage.foldername(name))[1] = (select auth.uid())::text);

DROP POLICY IF EXISTS profile_pictures_delete ON storage.objects;
CREATE POLICY profile_pictures_delete ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'profile-pictures' AND (storage.foldername(name))[1] = (select auth.uid())::text);
COMMIT;
