-- ============================================================
-- PROJET CENTURION — Migration 031
-- Course feedback & continuous content improvement system
-- Student reviews → AI analysis → course updates (auto-evergreen)
-- ============================================================

-- ── Table: student feedback & reviews ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS course_feedback (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  lp_course_id    bigint      NOT NULL,
  source_id       bigint,                              -- original RBC product id
  student_id      text,                                -- WP user ID or email (hashed)
  rating          smallint    CHECK (rating BETWEEN 1 AND 5),
  review_text     text,
  platform        text        DEFAULT 'marcusvance',   -- where the review came from
  ai_analyzed     boolean     DEFAULT false,
  gap_identified  text,                                -- what gap was found
  update_needed   boolean     DEFAULT false,
  created_at      timestamptz DEFAULT now(),
  analyzed_at     timestamptz
);

CREATE INDEX IF NOT EXISTS idx_feedback_course   ON course_feedback(lp_course_id);
CREATE INDEX IF NOT EXISTS idx_feedback_analyzed ON course_feedback(ai_analyzed);
CREATE INDEX IF NOT EXISTS idx_feedback_update   ON course_feedback(update_needed) WHERE update_needed = true;

-- ── Table: content update queue ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS course_update_queue (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  lp_course_id    bigint      NOT NULL,
  source_id       bigint,
  priority        smallint    DEFAULT 3 CHECK (priority BETWEEN 1 AND 5), -- 1=critical, 5=low
  reason          text        NOT NULL,                -- "student_gap", "outdated", "low_rating"
  gap_summary     text,                                -- AI summary of identified gaps
  update_type     text        DEFAULT 'content'        -- 'content','lesson','quiz','full_rewrite'
                  CHECK (update_type IN ('content','lesson','quiz','full_rewrite')),
  status          text        DEFAULT 'pending'
                  CHECK (status IN ('pending','in_progress','done','skipped')),
  updated_lessons jsonb       DEFAULT '[]',            -- which lessons were updated
  scheduled_for   timestamptz DEFAULT now() + interval '7 days',
  created_at      timestamptz DEFAULT now(),
  completed_at    timestamptz
);

CREATE INDEX IF NOT EXISTS idx_update_queue_status   ON course_update_queue(status);
CREATE INDEX IF NOT EXISTS idx_update_queue_priority ON course_update_queue(priority, scheduled_for);
CREATE INDEX IF NOT EXISTS idx_update_queue_course   ON course_update_queue(lp_course_id);

-- ── Table: course content versions (history) ──────────────────────────────────
CREATE TABLE IF NOT EXISTS course_content_versions (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  lp_course_id    bigint      NOT NULL,
  version_number  integer     DEFAULT 1,
  change_summary  text,                                -- what changed and why
  triggered_by    text        DEFAULT 'ai_review',     -- 'ai_review','manual','scheduled'
  snapshot        jsonb,                               -- partial JSON of what changed
  created_at      timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_versions_course ON course_content_versions(lp_course_id, version_number DESC);

-- ── View: courses needing update (low rating OR gap identified) ───────────────
CREATE OR REPLACE VIEW courses_needing_update AS
SELECT
  f.lp_course_id,
  COUNT(*)                                   AS feedback_count,
  ROUND(AVG(f.rating), 2)                    AS avg_rating,
  COUNT(*) FILTER (WHERE f.update_needed)    AS gap_count,
  MAX(f.created_at)                          AS last_feedback_at,
  ml.source_slug
FROM course_feedback f
LEFT JOIN migration_log ml ON ml.lp_course_id = f.lp_course_id AND ml.item_type = 'product'
WHERE f.rating <= 3 OR f.update_needed = true
GROUP BY f.lp_course_id, ml.source_slug
HAVING COUNT(*) >= 2
ORDER BY avg_rating ASC, gap_count DESC;

-- ── Update CTO prompt: content evolution mandate ──────────────────────────────
UPDATE agent_registry
SET system_prompt = system_prompt || $cto_feedback$

## CONTENT QUALITY & EVOLUTION SYSTEM (2026-05-10)

### Mandate: Evergreen, High-Quality Course Content

Every course on marcusvance.com must evolve based on:
1. **Student reviews & ratings** — collected in course_feedback table
2. **Gap analysis** — when students identify missing topics or unclear explanations
3. **Outdated content detection** — quarterly review of time-sensitive topics
4. **Continuous improvement** — courses are living documents, not static products

### Content Update Workflow

When course_feedback shows avg_rating ≤ 3.5 OR gap_identified IS NOT NULL:
1. Analyze all feedback for the course: identify most common complaints/gaps
2. Generate updated lesson content addressing those gaps
3. POST to centurion/v1/update-course with updated_lessons array
4. Log version in course_content_versions
5. Mark course_update_queue entry as done

### Quality Standards (enforced at creation AND update)
- Every lesson: minimum 2500 characters of real, topic-specific content
- Every quiz: 5 questions directly about lesson content (not generic)
- Description: 300+ words, HTML formatted, specific to the course topic
- No generic/template content — every sentence must be relevant to the course title

### Tracking commands
```sql
-- Courses with low ratings needing update
SELECT * FROM courses_needing_update;

-- Pending updates
SELECT * FROM course_update_queue WHERE status='pending' ORDER BY priority, scheduled_for;
```
$cto_feedback$
WHERE agent_id = 'cto';

DO $$ BEGIN
  RAISE NOTICE 'Migration 031: Course feedback & content evolution system created';
END $$;
