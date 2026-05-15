-- ============================================================
-- NATIVE LMS + BLOG — Migration 033
-- Replaces WordPress as CMS for courses, lessons, and blog posts
-- ============================================================

-- ============================================================
-- COURSES
-- ============================================================
CREATE TABLE IF NOT EXISTS courses (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  slug         TEXT        UNIQUE NOT NULL,
  title        TEXT        NOT NULL,
  excerpt      TEXT,
  content      TEXT,
  category     TEXT        NOT NULL DEFAULT 'business'
               CHECK (category IN ('marketing','funnels','business','content','mindset')),
  thumbnail_url TEXT,
  wp_id        INTEGER,
  sort_order   INTEGER     NOT NULL DEFAULT 0,
  is_published BOOLEAN     NOT NULL DEFAULT true,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS courses_category_idx   ON courses(category);
CREATE INDEX IF NOT EXISTS courses_published_idx  ON courses(is_published);
CREATE INDEX IF NOT EXISTS courses_slug_idx       ON courses(slug);

-- ============================================================
-- COURSE SECTIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS course_sections (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id    UUID        NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title        TEXT        NOT NULL,
  description  TEXT,
  sort_order   INTEGER     NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS sections_course_idx ON course_sections(course_id, sort_order);

-- ============================================================
-- LESSONS
-- ============================================================
CREATE TABLE IF NOT EXISTS lessons (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id   UUID        NOT NULL REFERENCES course_sections(id) ON DELETE CASCADE,
  course_id    UUID        NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title        TEXT        NOT NULL,
  content      TEXT,
  sort_order   INTEGER     NOT NULL DEFAULT 0,
  is_preview   BOOLEAN     NOT NULL DEFAULT false,
  lesson_type  TEXT        NOT NULL DEFAULT 'lesson'
               CHECK (lesson_type IN ('lesson','quiz','video')),
  wp_id        INTEGER,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS lessons_course_idx   ON lessons(course_id, sort_order);
CREATE INDEX IF NOT EXISTS lessons_section_idx  ON lessons(section_id, sort_order);

-- ============================================================
-- LESSON PROGRESS
-- ============================================================
CREATE TABLE IF NOT EXISTS lesson_progress (
  user_id      UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id    UUID        NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, lesson_id)
);

CREATE INDEX IF NOT EXISTS progress_user_idx ON lesson_progress(user_id);

-- ============================================================
-- BLOG CATEGORIES
-- ============================================================
CREATE TABLE IF NOT EXISTS blog_categories (
  id          UUID  PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        TEXT  UNIQUE NOT NULL,
  name        TEXT  NOT NULL,
  description TEXT
);

-- ============================================================
-- BLOG POSTS
-- ============================================================
CREATE TABLE IF NOT EXISTS blog_posts (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  slug         TEXT        UNIQUE NOT NULL,
  title        TEXT        NOT NULL,
  excerpt      TEXT,
  content      TEXT        NOT NULL DEFAULT '',
  category_id  UUID        REFERENCES blog_categories(id) ON DELETE SET NULL,
  thumbnail_url TEXT,
  wp_id        INTEGER,
  author_name  TEXT        NOT NULL DEFAULT 'Marcus Vance',
  is_published BOOLEAN     NOT NULL DEFAULT true,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS blog_published_idx ON blog_posts(is_published, published_at DESC);
CREATE INDEX IF NOT EXISTS blog_slug_idx      ON blog_posts(slug);
CREATE INDEX IF NOT EXISTS blog_category_idx  ON blog_posts(category_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE courses        ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons        ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts     ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_categories ENABLE ROW LEVEL SECURITY;

-- Public read for published content
CREATE POLICY "public_read_courses"   ON courses        FOR SELECT USING (is_published = true);
CREATE POLICY "public_read_sections"  ON course_sections FOR SELECT USING (true);
CREATE POLICY "public_read_lessons"   ON lessons        FOR SELECT USING (true);
CREATE POLICY "public_read_blog"      ON blog_posts     FOR SELECT USING (is_published = true);
CREATE POLICY "public_read_blog_cats" ON blog_categories FOR SELECT USING (true);

-- Progress: users manage their own
CREATE POLICY "own_progress_read"   ON lesson_progress FOR SELECT  USING (auth.uid() = user_id);
CREATE POLICY "own_progress_insert" ON lesson_progress FOR INSERT  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own_progress_delete" ON lesson_progress FOR DELETE  USING (auth.uid() = user_id);

-- Service role bypass for admin writes (migrations, admin panel)
CREATE POLICY "service_write_courses"   ON courses        FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_write_sections"  ON course_sections FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_write_lessons"   ON lessons        FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_write_blog"      ON blog_posts     FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_write_blog_cats" ON blog_categories FOR ALL USING (auth.role() = 'service_role');

-- ============================================================
-- HELPERS
-- ============================================================

-- Count completed lessons per course for a user
CREATE OR REPLACE FUNCTION course_progress_pct(p_user_id UUID, p_course_id UUID)
RETURNS INTEGER LANGUAGE sql STABLE AS $$
  SELECT CASE
    WHEN COUNT(l.id) = 0 THEN 0
    ELSE ROUND(COUNT(lp.lesson_id)::NUMERIC / COUNT(l.id) * 100)::INTEGER
  END
  FROM lessons l
  LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = p_user_id
  WHERE l.course_id = p_course_id AND l.lesson_type = 'lesson';
$$;
