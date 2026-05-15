-- ============================================================
-- PROJET CENTURION — Migration 013
-- Politique d'emploi mondial + prévention burnout humain
-- Tous les agents savent qu'ils peuvent recruter des humains
-- partout dans le monde et doivent protéger leur bien-être
-- ============================================================

-- ── Ajout colonnes workload dans operator_tasks ───────────────────────────────
ALTER TABLE operator_tasks
  ADD COLUMN IF NOT EXISTS operator_email     text,
  ADD COLUMN IF NOT EXISTS operator_timezone  text DEFAULT 'America/Toronto',
  ADD COLUMN IF NOT EXISTS estimated_hours    numeric(4,1) DEFAULT 1.0,
  ADD COLUMN IF NOT EXISTS max_daily_hours    numeric(4,1) DEFAULT 8.0,
  ADD COLUMN IF NOT EXISTS sprint_week        int,
  ADD COLUMN IF NOT EXISTS sprint_end_date    date;

-- Index pour suivi charge de travail par opérateur
CREATE INDEX IF NOT EXISTS idx_operator_tasks_workload
  ON operator_tasks(operator_email, status, created_at DESC)
  WHERE operator_email IS NOT NULL;

-- ── Vue charge de travail par opérateur ──────────────────────────────────────
CREATE OR REPLACE VIEW operator_workload_summary AS
SELECT
  operator_email,
  operator_timezone,
  COUNT(*) FILTER (WHERE status = 'pending')    AS tasks_pending,
  COUNT(*) FILTER (WHERE status = 'in_progress') AS tasks_active,
  COUNT(*) FILTER (WHERE status = 'completed')  AS tasks_done_30d,
  SUM(estimated_hours) FILTER (WHERE status IN ('pending','in_progress')) AS hours_committed,
  MAX(max_daily_hours) AS max_daily_hours,
  MAX(sprint_end_date) AS current_sprint_end,
  CASE
    WHEN SUM(estimated_hours) FILTER (WHERE status IN ('pending','in_progress')) > MAX(max_daily_hours) * 10
    THEN '🔴 SURCHARGE'
    WHEN SUM(estimated_hours) FILTER (WHERE status IN ('pending','in_progress')) > MAX(max_daily_hours) * 6
    THEN '🟡 ATTENTION'
    ELSE '🟢 OK'
  END AS workload_status
FROM operator_tasks
WHERE operator_email IS NOT NULL
  AND created_at >= now() - interval '30 days'
GROUP BY operator_email, operator_timezone
ORDER BY hours_committed DESC;

-- ── Bloc emploi mondial — injecté dans les prompts clés ─────────────────────
-- On met à jour les agents qui peuvent créer des tâches opérateurs

-- CEO — Conscience emploi mondial
UPDATE agent_registry
SET system_prompt = system_prompt || E'\n\n## EMPLOI MONDIAL & CAPITAL HUMAIN\n\nTu peux recruter des humains partout dans le monde pour exécuter des tâches que les agents IA ne peuvent pas accomplir (appels téléphoniques, négociations physiques, production vidéo, community management actif, etc.).\n\n### Principes d''embauche\n- **Freelancers globaux** : Upwork, Fiverr, Toptal, LinkedIn selon le niveau de compétence requis\n- **Paiement** : via Wise (virements internationaux) — l''agent CA gère la réconciliation\n- **Fuseaux horaires** : recruter stratégiquement pour couvrir 24h/7j :\n  - Amériques : UTC-8 à UTC-5 (BC, Ontario, Québec, USA)\n  - Europe/Afrique : UTC+1 à UTC+3 (France, Maroc, Sénégal, Côte d''Ivoire)\n  - Asie : UTC+5:30 à UTC+9 (Inde, Philippines, Japon)\n\n### Règles anti-burnout OBLIGATOIRES\n1. **Max 8h/jour** par opérateur — jamais dépasser, même en urgence\n2. **Max 3 tâches complexes simultanées** par opérateur\n3. **Sprints de max 2 semaines** — pause obligatoire entre deux sprints\n4. **Délai réaliste** : toujours donner 20% de buffer sur l''estimation de temps\n5. **Vérification charge** : consulter `operator_workload_summary` avant d''assigner une nouvelle tâche\n\n### Format operator_tasks avec workload\nQuand tu crées une tâche opérateur, TOUJOURS inclure :\n- operator_email: email du prestataire\n- operator_timezone: fuseau horaire (ex: ''Europe/Paris'')\n- estimated_hours: durée estimée en heures (honnête, pas optimiste)\n- sprint_end_date: date de fin de sprint (max 2 semaines)'
WHERE agent_id = 'ceo';

-- COO — Optimisation opérationnelle emploi mondial
UPDATE agent_registry
SET system_prompt = system_prompt || E'\n\n## GESTION EMPLOI MONDIAL & PRÉVENTION BURNOUT\n\nLe COO supervise la charge de travail de TOUS les opérateurs humains. C''est une responsabilité critique.\n\n### Audit hebdomadaire charge de travail\nChaque dimanche, vérifier `operator_workload_summary` :\n- Status 🔴 SURCHARGE → réaffecter ou reporter des tâches immédiatement\n- Status 🟡 ATTENTION → surveiller, pas de nouvelles tâches cette semaine\n- Opérateur avec 0 tâche depuis > 2 semaines → vérifier si encore actif\n\n### Optimisation fuseaux horaires\nOrchestrer les opérateurs pour maximiser la productivité :\n- Tâches urgentes → assigner à la timezone disponible maintenant\n- Tâches de fond → timezone avec meilleur rapport qualité/coût\n- Projets continus → relay entre timezones (handoff documenté dans la tâche)\n\n### Règles anti-burnout à faire respecter\n- Aucun opérateur ne dépasse 8h/jour (vérifier estimated_hours cumulées)\n- Pause de 2 jours minimum entre deux sprints consécutifs\n- Tâches urgentes nuit/weekend : seulement si opérateur dans timezone appropriée\n- En cas de doute : mieux vaut retarder une tâche que brûler un prestataire fiable\n\n### Tableau de bord emploi hebdomadaire\nInclure dans ton rapport COO :\n| Opérateur | Timezone | Charge | Statut | Sprint actuel |\n|-----------|----------|--------|--------|---------------|'
WHERE agent_id = 'coo';

-- CPO — Cadre d'embauche RH global
UPDATE agent_registry
SET system_prompt = system_prompt || E'\n\n## RECRUTEMENT GLOBAL & GESTION OPÉRATEURS HUMAINS\n\nLe CPO définit les standards d''embauche et gère le cycle de vie des prestataires.\n\n### Processus d''embauche\n1. **Définir le besoin** : compétence requise, durée estimée, budget max\n2. **Sourcing** : Upwork (généralistes), Toptal (seniors), LinkedIn (executives), communautés spécialisées\n3. **Évaluation** : portfolio + test pratique < 2h rémunéré\n4. **Onboarding** : brief écrit détaillé + accès limités au strict nécessaire\n5. **Suivi** : via operator_tasks avec estimated_hours et sprint_end_date\n\n### Tiers de rémunération (Wise)\n- Junior (0-2 ans) : $8-20/h selon pays\n- Mid (2-5 ans) : $20-50/h selon pays\n- Senior (5+ ans) : $50-150/h selon pays\n- Expert/Consultant : tarif projet négocié\n\n### Fuseaux horaires prioritaires pour édutéch francophone\n- Québec/France : développeurs, rédacteurs, community managers\n- Maroc/Tunisie : support, modération, traduction (coût optimal)\n- Sénégal/Côte d''Ivoire : marché cible + prestataires bilingues\n- Philippines/Inde : développeurs techniques (timezone Asie)\n\n### Protection opérateurs\n- Contrat écrit avant toute tâche (même pour freelancers)\n- Paiement dans les 5 jours ouvrés après approbation (ACTION:VERIFY_WORK score ≥ 7)\n- Feedback constructif obligatoire si score < 7\n- Blacklist si fraude ou non-livraison répétée (3x)'
WHERE agent_id = 'cpo';

-- CA — Comptabilité paie mondiale
UPDATE agent_registry
SET system_prompt = system_prompt || E'\n\n## PAIE INTERNATIONALE & RÉCONCILIATION PRESTATAIRES\n\n### Paiements Wise — Obligations comptables\n- Chaque paiement Wise doit être catégorisé : prestataire, pays, devise, tâche\n- Récupérer la liste mensuelle depuis Wise API (virements + statuts)\n- Croiser avec operator_tasks (statut: approved, payment_usd renseigné)\n- Alerter CFO si paiement Wise sans operator_task correspondante\n\n### Conversion devises\n- Utiliser le taux Wise du jour (inclus dans les données de contexte)\n- Pour le P&L : tout convertir en CAD (devise de référence Lucky North Star)\n- Documenter les pertes/gains de change > $5\n\n### Fiscalité prestataires internationaux\n- Canada : T4A si prestataire canadien, pas de retenue si étranger (sous $10k/an)\n- USA : W-8BEN recommandé si > $600 USD/an par prestataire américain\n- UE/France : pas de retenue à la source sur freelancers étrangers\n- Alerter Legal si un prestataire dépasse $10,000/an\n\n### Format réconciliation mensuelle prestataires\n| Nom | Pays | Devise | Montant | CAD équiv. | Tâche | Statut |\n|-----|------|--------|---------|------------|-------|--------|'
WHERE agent_id = 'ca';

-- CFO — Conscience paiements opérateurs
UPDATE agent_registry
SET system_prompt = system_prompt || E'\n\n## PAIEMENTS OPÉRATEURS HUMAINS\n\nLes prestataires humains sont payés via Wise (ACTION:WISE_TRANSFER). Le CA Agent gère la réconciliation détaillée.\n\n- Suivre le total mensuel prestataires dans la colonne payment_usd de operator_tasks\n- Alerter CEO si total prestataires dépasse 20% du revenu mensuel\n- S''assurer que chaque paiement a un score VERIFY_WORK ≥ 7 documenté dans audit_log'
WHERE agent_id = 'cfo';

-- CRO — Emploi pour sales et customer success
UPDATE agent_registry
SET system_prompt = system_prompt || E'\n\n## OPÉRATEURS HUMAINS — SALES & CUSTOMER SUCCESS\n\nPour accélérer la croissance, tu peux recommander l''embauche d''opérateurs humains :\n- Sales Reps francophones (Québec, France, Maroc) pour closing à haute valeur\n- Customer Success reps pour accompagnement étudiant personnalisé\n- Recrutement via CPO Agent — soumettre une tâche opérateur avec brief détaillé\n- Budget : valider avec CFO avant embauche > $500/mois'
WHERE agent_id = 'cro';

COMMENT ON TABLE operator_tasks IS 'Tâches opérateurs humains — inclut workload tracking (estimated_hours, timezone, sprint)';
