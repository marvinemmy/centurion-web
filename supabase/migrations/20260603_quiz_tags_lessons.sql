-- ============================================================
-- MIGRATION: Quiz Questions + Tags + Enhanced Lessons
-- Marcus Vance Academy — 2026-06-03
-- Run in Supabase SQL Editor
-- ============================================================

-- ─────────────────────────────────────────
-- 1. COURSES: add tags, subcategory, difficulty, estimated_hours
-- ─────────────────────────────────────────
ALTER TABLE courses
  ADD COLUMN IF NOT EXISTS tags         TEXT[]    DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS subcategory  TEXT,
  ADD COLUMN IF NOT EXISTS difficulty   TEXT      DEFAULT 'beginner'
    CHECK (difficulty IN ('beginner','intermediate','advanced')),
  ADD COLUMN IF NOT EXISTS estimated_hours NUMERIC(4,1),
  ADD COLUMN IF NOT EXISTS keywords     TEXT[]    DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS students_count INTEGER  DEFAULT 0,
  ADD COLUMN IF NOT EXISTS language     TEXT      DEFAULT 'en';

-- Full-text search index on courses
CREATE INDEX IF NOT EXISTS courses_tags_idx        ON courses USING gin(tags);
CREATE INDEX IF NOT EXISTS courses_keywords_idx    ON courses USING gin(keywords);
CREATE INDEX IF NOT EXISTS courses_category_idx    ON courses (category);
CREATE INDEX IF NOT EXISTS courses_difficulty_idx  ON courses (difficulty);
CREATE INDEX IF NOT EXISTS courses_subcategory_idx ON courses (subcategory);
CREATE INDEX IF NOT EXISTS courses_search_idx      ON courses
  USING gin(to_tsvector('english', coalesce(title,'') || ' ' || coalesce(excerpt,'')));

-- ─────────────────────────────────────────
-- 2. LESSONS: add estimated_minutes, video_url, resources
-- ─────────────────────────────────────────
ALTER TABLE lessons
  ADD COLUMN IF NOT EXISTS estimated_minutes INTEGER DEFAULT 15,
  ADD COLUMN IF NOT EXISTS video_url         TEXT,
  ADD COLUMN IF NOT EXISTS resources         JSONB   DEFAULT '[]',
  ADD COLUMN IF NOT EXISTS key_points        TEXT[]  DEFAULT '{}';

-- ─────────────────────────────────────────
-- 3. QUIZ QUESTIONS TABLE
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS quiz_questions (
  id            UUID    DEFAULT gen_random_uuid() PRIMARY KEY,
  lesson_id     UUID    NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  course_id     UUID    NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  sort_order    INTEGER DEFAULT 0,
  question      TEXT    NOT NULL,
  options       JSONB   NOT NULL,  -- ["option A", "option B", "option C", "option D"]
  correct_index INTEGER NOT NULL CHECK (correct_index BETWEEN 0 AND 3),
  explanation   TEXT,              -- why the correct answer is correct
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read quiz questions" ON quiz_questions FOR SELECT USING (true);

CREATE INDEX IF NOT EXISTS quiz_questions_lesson_idx ON quiz_questions(lesson_id);
CREATE INDEX IF NOT EXISTS quiz_questions_course_idx ON quiz_questions(course_id);

-- ─────────────────────────────────────────
-- 4. QUIZ RESULTS TABLE (per student per lesson)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS quiz_results (
  id            UUID    DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id       UUID    NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  lesson_id     UUID    NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  course_id     UUID    NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  score         INTEGER NOT NULL,     -- number of correct answers
  total         INTEGER NOT NULL,     -- total questions
  passed        BOOLEAN NOT NULL,     -- score / total >= 0.7
  answers       JSONB   DEFAULT '[]', -- user's selected answers
  completed_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, lesson_id)          -- one attempt stored per student/lesson
);

ALTER TABLE quiz_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own quiz results"   ON quiz_results FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own quiz results" ON quiz_results FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own quiz results" ON quiz_results FOR UPDATE USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS quiz_results_user_lesson_idx ON quiz_results(user_id, lesson_id);
CREATE INDEX IF NOT EXISTS quiz_results_user_course_idx ON quiz_results(user_id, course_id);

-- ─────────────────────────────────────────
-- 5. LESSON PROGRESS TABLE
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS lesson_progress (
  id            UUID    DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id       UUID    NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  lesson_id     UUID    NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  course_slug   TEXT    NOT NULL,
  section_id    UUID    REFERENCES course_sections(id) ON DELETE SET NULL,
  completed     BOOLEAN DEFAULT FALSE,
  completed_at  TIMESTAMPTZ,
  time_spent_s  INTEGER DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, lesson_id)
);

ALTER TABLE lesson_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own lesson progress"   ON lesson_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can upsert own lesson progress" ON lesson_progress FOR ALL USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS lesson_progress_user_course_idx ON lesson_progress(user_id, course_slug);
CREATE INDEX IF NOT EXISTS lesson_progress_user_lesson_idx ON lesson_progress(user_id, lesson_id);

-- ─────────────────────────────────────────
-- 6. COURSE RATINGS TABLE (one rating per user per course)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS course_ratings (
  id          UUID    DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID    NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  course_id   UUID    NOT NULL REFERENCES courses(id)  ON DELETE CASCADE,
  course_slug TEXT    NOT NULL,
  rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review      TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, course_id)
);

ALTER TABLE course_ratings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view all ratings"    ON course_ratings FOR SELECT USING (true);
CREATE POLICY "Users can insert own rating"   ON course_ratings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own rating"   ON course_ratings FOR UPDATE USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS course_ratings_course_idx ON course_ratings(course_id);

-- ─────────────────────────────────────────
-- 7. TRIGGER: auto-update courses.public_rating when a rating is inserted/updated
-- ─────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_course_rating()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  UPDATE courses
  SET public_rating = (
    SELECT ROUND(AVG(rating)::NUMERIC, 1)
    FROM course_ratings
    WHERE course_id = NEW.course_id
  ),
  review_count = (
    SELECT COUNT(*) FROM course_ratings WHERE course_id = NEW.course_id
  ),
  updated_at = NOW()
  WHERE id = NEW.course_id;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER course_rating_update
  AFTER INSERT OR UPDATE ON course_ratings
  FOR EACH ROW EXECUTE FUNCTION update_course_rating();

-- ─────────────────────────────────────────
-- 8. FUNCTION: get course completion percent for a user
-- ─────────────────────────────────────────
CREATE OR REPLACE FUNCTION get_course_completion(p_user_id UUID, p_course_slug TEXT)
RETURNS TABLE(
  total_lessons     INTEGER,
  completed_lessons INTEGER,
  percent           INTEGER,
  is_complete       BOOLEAN
) LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  RETURN QUERY
  WITH total AS (
    SELECT COUNT(l.id)::INTEGER AS cnt
    FROM courses c
    JOIN course_sections cs ON cs.course_id = c.id
    JOIN lessons l ON l.section_id = cs.id
    WHERE c.slug = p_course_slug
  ),
  done AS (
    SELECT COUNT(lp.id)::INTEGER AS cnt
    FROM lesson_progress lp
    JOIN lessons l ON l.id = lp.lesson_id
    JOIN course_sections cs ON cs.id = l.section_id
    JOIN courses c ON c.id = cs.course_id
    WHERE lp.user_id = p_user_id
      AND c.slug = p_course_slug
      AND lp.completed = TRUE
  )
  SELECT
    total.cnt,
    done.cnt,
    CASE WHEN total.cnt = 0 THEN 0
         ELSE ROUND((done.cnt::NUMERIC / total.cnt) * 100)::INTEGER
    END,
    (done.cnt >= total.cnt AND total.cnt > 0)
  FROM total, done;
END;
$$;

-- ─────────────────────────────────────────
-- 9. STUDENT STREAK TABLE
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS learning_streaks (
  user_id           UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  current_streak    INTEGER DEFAULT 0,
  longest_streak    INTEGER DEFAULT 0,
  last_activity_at  DATE,
  total_lessons_done INTEGER DEFAULT 0,
  total_minutes     INTEGER DEFAULT 0,
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE learning_streaks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own streak"   ON learning_streaks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can upsert own streak" ON learning_streaks FOR ALL    USING (auth.uid() = user_id);

-- ─────────────────────────────────────────
-- 10. TRIGGER: update streak when lesson completed
-- ─────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_learning_streak()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_today        DATE := CURRENT_DATE;
  v_last_date    DATE;
  v_cur_streak   INTEGER;
  v_lng_streak   INTEGER;
BEGIN
  IF NEW.completed <> TRUE THEN RETURN NEW; END IF;

  SELECT last_activity_at, current_streak, longest_streak
    INTO v_last_date, v_cur_streak, v_lng_streak
    FROM learning_streaks
   WHERE user_id = NEW.user_id;

  IF NOT FOUND THEN
    INSERT INTO learning_streaks (user_id, current_streak, longest_streak, last_activity_at, total_lessons_done)
    VALUES (NEW.user_id, 1, 1, v_today, 1);
    RETURN NEW;
  END IF;

  IF v_last_date = v_today THEN
    -- Already logged today — just increment total
    UPDATE learning_streaks
    SET total_lessons_done = total_lessons_done + 1, updated_at = NOW()
    WHERE user_id = NEW.user_id;
  ELSIF v_last_date = v_today - INTERVAL '1 day' THEN
    -- Consecutive day — extend streak
    v_cur_streak := v_cur_streak + 1;
    v_lng_streak := GREATEST(v_lng_streak, v_cur_streak);
    UPDATE learning_streaks
    SET current_streak = v_cur_streak, longest_streak = v_lng_streak,
        last_activity_at = v_today, total_lessons_done = total_lessons_done + 1,
        updated_at = NOW()
    WHERE user_id = NEW.user_id;
  ELSE
    -- Streak broken — reset
    UPDATE learning_streaks
    SET current_streak = 1, last_activity_at = v_today,
        total_lessons_done = total_lessons_done + 1, updated_at = NOW()
    WHERE user_id = NEW.user_id;
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER lesson_completed_streak
  AFTER INSERT OR UPDATE ON lesson_progress
  FOR EACH ROW EXECUTE FUNCTION update_learning_streak();
