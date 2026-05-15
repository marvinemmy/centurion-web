# SOP 02 — Migration des cours realbizcourses → marcusvance.com

**Version :** 1.0  
**Dernière mise à jour :** 11 mai 2026  
**Auteur :** Agent Claude  
**Temps estimé :** Automatique — 16 jours pour 982 cours  
**Fréquence :** Process continu (toutes les 2h automatiquement)  
**Deadline absolue :** 6 juillet 2026 (expiration du domaine realbizcourses.com)

---

## Objectif

Migrer automatiquement les 982 cours de realbizcourses.com vers la plateforme LearnPress de marcusvance.com, via un système pg_cron + Supabase Edge Functions. Zéro manipulation manuelle requise, sauf surveillance.

---

## Statut de la migration (11 mai 2026)

| Catégorie | Total | Migrés | Restants |
|---|---|---|---|
| Business | 331 | ~7 | ~324 |
| Digital Marketing | 264 | ~6 | ~258 |
| Content Marketing | 168 | ~4 | ~164 |
| Sales & Closing | 145 | ~3 | ~142 |
| Funnels | 117 | ~3 | ~114 |
| Mindset | 118 | ~3 | ~115 |
| **TOTAL** | **982** | **~42** | **~940** |

**Rythme :** 5 cours / 2h = 60 cours/jour → migration complète en ~16 jours (fin ~27 mai 2026)

---

## Architecture du système

```
pg_cron (Supabase) — déclenche toutes les 2h
    ↓
Edge Function migrate-courses
    ↓
Scrape realbizcourses.com (5 cours par batch)
    ↓
Crée cours dans LearnPress via WP REST API
    ↓
Log dans table Supabase migration_log
```

---

## Surveillance (à faire quotidiennement)

### Vérifier l'avancement

Dans Supabase Dashboard > SQL Editor :
```sql
SELECT 
  status,
  COUNT(*) as count,
  MAX(created_at) as last_run
FROM migration_log
GROUP BY status;
```

### Vérifier les erreurs

```sql
SELECT course_title, error_message, created_at
FROM migration_log
WHERE status = 'error'
ORDER BY created_at DESC
LIMIT 20;
```

### Vérifier que pg_cron tourne

```sql
SELECT jobname, schedule, active, jobid
FROM cron.job
WHERE jobname LIKE '%migrate%';
```

---

## Si la migration s'arrête

### Diagnostic

1. Vérifier la dernière exécution dans `migration_log`
2. Si `last_run` > 3h → le cron ne tourne plus

### Relancer manuellement

Via Supabase Dashboard > Edge Functions > migrate-courses > Invoke :
```json
{"manual": true, "batch_size": 5}
```

### Relancer pg_cron (si désactivé)

```sql
SELECT cron.schedule(
  'migrate-courses-every-2h',
  '0 */2 * * *',
  $$SELECT net.http_post(
    url := 'https://[PROJECT_REF].supabase.co/functions/v1/migrate-courses',
    headers := '{"Authorization": "Bearer [ANON_KEY]"}'::jsonb
  )$$
);
```

---

## Qualité post-migration

### Test sur échantillon (10 cours aléatoires)

Pour chaque cours testé, vérifier :
- [ ] Titre correct
- [ ] Description complète (pas tronquée)
- [ ] Prix correct (même que realbizcourses.com)
- [ ] Miniature présente
- [ ] Accès accordé après achat test
- [ ] Lecteur vidéo fonctionnel

### Correction manuelle si nécessaire

Via wp-admin > Formations > [Cours] > Modifier

---

## Source de vérité pour les contenus

Le drive Google contient l'intégralité du contenu source :
**https://drive.google.com/drive/folders/1EX3dIyYMQJqfgDNxyMa7dDNTD1YqPoO_**

En cas de discordance entre un cours migré et le drive, le drive prévaut.

---

## Vérification finale (avant deadline)

- [ ] `migration_log` : 982 entrées avec status = 'success'
- [ ] 10 cours tests achetables et accessibles
- [ ] Aucune erreur critique dans les logs Supabase
- [ ] marcusvance.com/formations/ : 982 formations affichées
- [ ] Toutes les catégories présentes dans le menu formations

---

## Notes

- La deadline du 6 juillet 2026 est **non négociable** — realbizcourses.com ne sera plus accessible après
- Ne pas couper le serveur Supabase pendant la migration
- Si Hostinger fait une maintenance, la migration reprend automatiquement au prochain cycle
- Le drive Google (link ci-dessus) est la source de référence pour enrichir les cours après migration
