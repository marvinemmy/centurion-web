-- Course ratings (private — students only, not shown publicly)
CREATE TABLE IF NOT EXISTS course_ratings (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  course_slug TEXT NOT NULL,
  rating      SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review      TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, course_slug)
);

ALTER TABLE course_ratings ENABLE ROW LEVEL SECURITY;

-- Users can only see and manage their own ratings
CREATE POLICY "Users manage own ratings"
  ON course_ratings FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS course_ratings_slug_idx ON course_ratings(course_slug);
CREATE INDEX IF NOT EXISTS course_ratings_user_idx ON course_ratings(user_id);
