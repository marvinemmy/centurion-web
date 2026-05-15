-- ============================================================
-- PROJET CENTURION — Migration 030
-- Purge des 234 cours mal créés (json_encode bug + template générique)
-- À appliquer APRÈS avoir supprimé les cours dans WP Admin
-- ============================================================

-- Voir combien de cours "done" ont été créés
SELECT COUNT(*) AS total_done
FROM migration_log
WHERE status = 'done'
  AND item_type = 'product';

-- Voir les 234 à purger (créés avant le fix du plugin v3.0)
SELECT source_id, source_slug, created_at
FROM migration_log
WHERE status = 'done'
  AND item_type = 'product'
ORDER BY created_at ASC
LIMIT 250;

-- PURGE: remettre tous les cours "done" en "pending" pour re-migration
-- (la suppression WP se fait manuellement via WP Admin ou l'endpoint delete-migrated)
UPDATE migration_log
SET
  status     = 'pending',
  lp_course_id  = NULL,
  lp_course_url = NULL,
  migrated_at   = NULL,
  error_message = 'Reset — bad content (json_encode bug + generic template, plugin v2.1)',
  updated_at    = now()
WHERE status = 'done'
  AND item_type = 'product';

-- Vérification
SELECT status, COUNT(*) FROM migration_log WHERE item_type = 'product' GROUP BY status;

DO $$ BEGIN
  RAISE NOTICE 'Migration 030: migration_log purgé — tous les cours remis en pending pour re-migration';
END $$;
