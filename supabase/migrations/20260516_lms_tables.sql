-- ============================================================
-- LMS Core Tables: courses, course_sections, lessons,
--                  lesson_progress, course_favorites
-- Run in Supabase SQL Editor
-- ============================================================

-- ─────────────────────────────────────────
-- COURSES (full LMS table, sourced from courses_cache)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS courses (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug          TEXT UNIQUE NOT NULL,
  title         TEXT NOT NULL,
  excerpt       TEXT,
  content       TEXT,
  category      TEXT DEFAULT 'business',
  thumbnail_url TEXT,
  wp_id         INTEGER,
  sort_order    INTEGER DEFAULT 0,
  is_published  BOOLEAN DEFAULT TRUE,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read published courses" ON courses FOR SELECT USING (is_published = TRUE);
CREATE POLICY "Service role manages courses"      ON courses FOR ALL USING (auth.role() = 'service_role');

-- Seed courses from courses_cache (one-time import)
INSERT INTO courses (slug, title, excerpt, content, category, thumbnail_url, wp_id, is_published, sort_order)
SELECT
  slug,
  title,
  excerpt,
  content,
  COALESCE(category, 'business'),
  image_url,
  id,
  TRUE,
  id  -- use WP id as initial sort_order
FROM courses_cache
ON CONFLICT (slug) DO UPDATE SET
  title         = EXCLUDED.title,
  excerpt       = EXCLUDED.excerpt,
  thumbnail_url = EXCLUDED.thumbnail_url,
  updated_at    = NOW();

CREATE INDEX IF NOT EXISTS courses_slug_idx      ON courses(slug);
CREATE INDEX IF NOT EXISTS courses_category_idx  ON courses(category);
CREATE INDEX IF NOT EXISTS courses_published_idx ON courses(is_published);

-- ─────────────────────────────────────────
-- COURSE SECTIONS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS course_sections (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id   UUID REFERENCES courses(id) ON DELETE CASCADE NOT NULL,
  title       TEXT NOT NULL,
  description TEXT,
  sort_order  INTEGER DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE course_sections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read sections of published courses" ON course_sections
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM courses c WHERE c.id = course_id AND c.is_published = TRUE)
  );
CREATE POLICY "Service role manages sections" ON course_sections FOR ALL USING (auth.role() = 'service_role');

CREATE INDEX IF NOT EXISTS sections_course_idx ON course_sections(course_id, sort_order);

-- ─────────────────────────────────────────
-- LESSONS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS lessons (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  section_id   UUID REFERENCES course_sections(id) ON DELETE CASCADE NOT NULL,
  course_id    UUID REFERENCES courses(id) ON DELETE CASCADE NOT NULL,
  title        TEXT NOT NULL,
  content      TEXT,           -- full lesson body (5000–6000 chars)
  sort_order   INTEGER DEFAULT 0,
  is_preview   BOOLEAN DEFAULT FALSE,
  lesson_type  TEXT DEFAULT 'lesson' CHECK (lesson_type IN ('lesson', 'quiz', 'video')),
  duration_min INTEGER,        -- estimated read/watch time in minutes
  wp_id        INTEGER,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Preview lessons are public" ON lessons
  FOR SELECT USING (is_preview = TRUE);
CREATE POLICY "Enrolled users can read all lessons" ON lessons
  FOR SELECT USING (
    is_preview = TRUE OR
    auth.role() = 'service_role' OR
    EXISTS (
      SELECT 1 FROM courses c
      JOIN enrollments e ON e.course_slug = c.slug
      WHERE c.id = course_id AND e.user_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.plan IN ('monthly', 'lifetime')
    )
  );
CREATE POLICY "Service role manages lessons" ON lessons FOR ALL USING (auth.role() = 'service_role');

CREATE INDEX IF NOT EXISTS lessons_section_idx ON lessons(section_id, sort_order);
CREATE INDEX IF NOT EXISTS lessons_course_idx  ON lessons(course_id);

-- ─────────────────────────────────────────
-- LESSON PROGRESS (granular, per lesson)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS lesson_progress (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  lesson_id    UUID REFERENCES lessons(id)  ON DELETE CASCADE NOT NULL,
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, lesson_id)
);

ALTER TABLE lesson_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own lesson progress" ON lesson_progress
  FOR ALL USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS lesson_progress_user_idx ON lesson_progress(user_id);

-- Trigger: auto-update course_progress when a lesson is completed
CREATE OR REPLACE FUNCTION sync_course_progress()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_course_id   UUID;
  v_course_slug TEXT;
  v_total       INTEGER;
  v_done        INTEGER;
  v_pct         INTEGER;
BEGIN
  -- Get the course for this lesson
  SELECT l.course_id, c.slug
    INTO v_course_id, v_course_slug
    FROM lessons l
    JOIN courses c ON c.id = l.course_id
   WHERE l.id = NEW.lesson_id;

  -- Count totals
  SELECT COUNT(*)                                                         INTO v_total
    FROM lessons WHERE course_id = v_course_id;
  SELECT COUNT(*)                                                         INTO v_done
    FROM lesson_progress lp
    JOIN lessons l ON l.id = lp.lesson_id
   WHERE lp.user_id = NEW.user_id AND l.course_id = v_course_id;

  v_pct := CASE WHEN v_total > 0 THEN ROUND((v_done::NUMERIC / v_total) * 100) ELSE 0 END;

  INSERT INTO course_progress (user_id, course_slug, progress_percent, completed, last_accessed, updated_at)
  VALUES (NEW.user_id, v_course_slug, v_pct, v_pct = 100, NOW(), NOW())
  ON CONFLICT (user_id, course_slug) DO UPDATE SET
    progress_percent = v_pct,
    completed        = v_pct = 100,
    last_accessed    = NOW(),
    updated_at       = NOW();

  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER after_lesson_progress_insert
  AFTER INSERT ON lesson_progress
  FOR EACH ROW EXECUTE FUNCTION sync_course_progress();

-- ─────────────────────────────────────────
-- COURSE FAVORITES
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS course_favorites (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  course_slug TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, course_slug)
);

ALTER TABLE course_favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own favorites" ON course_favorites FOR ALL USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS course_fav_user_idx ON course_favorites(user_id);
