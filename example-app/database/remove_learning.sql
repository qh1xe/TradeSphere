-- Optional migration for projects that already imported the old schema.
-- WARNING: permanently removes all educational content and learning progress.
-- Back up that data first if needed. Community tables and Auth users are kept.
-- Run manually in Supabase SQL Editor; do not reimport tradesphere.sql.
BEGIN;
DROP TABLE IF EXISTS public.lesson_progress;
DROP TABLE IF EXISTS public.lesson_quizzes;
DROP TABLE IF EXISTS public.lessons;
DROP TABLE IF EXISTS public.course_modules;
DROP TABLE IF EXISTS public.courses;
DROP TABLE IF EXISTS public.saved_resources;
DROP TABLE IF EXISTS public.resources;
DROP TABLE IF EXISTS public.glossary_terms;
DROP TABLE IF EXISTS public.categories;
COMMIT;
