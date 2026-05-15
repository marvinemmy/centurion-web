=== Centurion LP REST Bridge ===
Contributors: centurion-ai
Tags: learnpress, rest-api, migration
Requires at least: 6.0
Tested up to: 6.7
Stable tag: 10.0.0
License: Proprietary

REST API bridge for LearnPress 4.x — pipeline de migration de cours depuis RealBizCourses.

== Description ==

Plugin interne marcusvance.com. Fournit :
- Bridge REST pour importer des cours LearnPress via l'API
- Hardening sécurité automatique (HSTS, X-Frame-Options, XML-RPC désactivé, etc.)
- Endpoint setup-site pour configurer WordPress à distance
- Système de qualité et de validation des cours migrés

== Changelog ==

= 10.0.0 =
* Ajout du système de mise à jour automatique via GitHub releases (Plugin Update Checker v5)
* Ajout auto_update_plugin pour mise à jour sans clic manuel
* Notification Telegram sur chaque mise à jour appliquée
* Version semver (10.0 → 10.0.0)

= 9.0.0 =
* Fix htaccess : remplacement insert_with_markers() par file_put_contents direct
* Compatibilité OPcache Hostinger/LiteSpeed

= 8.0.0 =
* Endpoint /centurion/v1/setup-site : création pages my-account, jobs, contact, privacy-policy
* Configuration WP Job Manager automatisée
* Suppression article "Hello world!"
* Fermeture commentaires sur lp_course existants
* Blocage readme.html et license.txt via .htaccess

= 7.0.0 =
* Security hardening automatique : HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy
* Désactivation XML-RPC
* Force HTTPS sur siteurl/home via filtres option_*
* Masquage users REST API (non authentifiés)
* Suppression users du sitemap WordPress

= 6.0.0 =
* post_author: 1 sur tous les cours créés
* comment_status: closed sur lp_course/lp_quiz/lp_lesson/lp_question

= 5.0.0 =
* Système qualité : pre-insertion checks, post-insertion checks, similarity detector
* Dashboard admin qualité
* Rapport de qualité par cours

= 4.0.0 =
* Migration LearnPress 4.x : sections, items, quiz, questions, réponses
* Support quizzes imbriqués et multi-niveaux

= 3.0.0 =
* Auto-pagination WooCommerce pour migration en masse sans intervention manuelle
* Refactoring endpoint migrate-rbc-course

= 2.0.0 =
* Authentification CENTURION_LP_KEY via header X-Centurion-Key
* Rate limiting et validation des requêtes entrantes

= 1.0.0 =
* Version initiale : import de cours via REST API LearnPress
