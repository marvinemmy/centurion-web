# 02 — Audit technique — marcusvance.com
**Méthode :** Tests HTTP live, inspection des headers, requêtes REST, tentatives d'accès fichiers.

---

## 1. Performance

### Cache
| Indicateur | Valeur | Verdict |
|---|---|---|
| LiteSpeed Cache présent | Oui | ✅ |
| Home page servie depuis cache | `X-LiteSpeed-Cache: hit` | ✅ |
| ETag présent | `"491-1778509041;;;"` | ✅ |
| Keep-Alive | `timeout=5, max=100` | ✅ |
| CDN | ⚠️ ZONE D'OMBRE — non détecté dans headers | À vérifier |

### Temps de réponse et métriques Lighthouse
> ⚠️ ZONE D'OMBRE — L'API PageSpeed Insights (Google) a retourné 429 Too Many Requests lors des tests (rate limit sans clé API). Les métriques Core Web Vitals (LCP, INP, CLS) et le score Lighthouse ne sont pas disponibles dans cet audit.

**Recommandation :** Lancer manuellement sur [PageSpeed Insights](https://pagespeed.web.dev/) ou fournir une clé API Google pour l'inclure dans le prochain audit automatisé.

### Serveur
| Indicateur | Valeur |
|---|---|
| Serveur | LiteSpeed |
| PHP | 8.3.30 (courant) |
| Keep-Alive activé | Oui |
| Compression | ⚠️ Non vérifié (Transfer-Encoding: chunked) |

---

## 2. Sécurité

### SSL / TLS
| Indicateur | Valeur | Verdict |
|---|---|---|
| HTTPS actif | Oui | ✅ |
| Autorité | Let's Encrypt R13 | ✅ |
| Validité | 2026-05-08 → **2026-08-06** (87 jours) | ✅ |
| CN | `marcusvance.com` | ✅ |
| Wildcard | Non (CN seul) | ⚠️ |
| HSTS header | ❌ ABSENT | 🔴 CRITIQUE |

### Headers de sécurité
| Header | Présent | Valeur | Criticité |
|---|---|---|---|
| `Strict-Transport-Security` | ❌ | — | 🔴 CRITIQUE |
| `X-Frame-Options` | ❌ | — | 🔴 CRITIQUE |
| `X-Content-Type-Options` | ❌ | — | 🟠 IMPORTANT |
| `Referrer-Policy` | ❌ | — | 🟠 IMPORTANT |
| `Permissions-Policy` | ❌ | — | 🟠 IMPORTANT |
| `Content-Security-Policy` | ✅ partiel | `upgrade-insecure-requests` seulement | 🟠 IMPORTANT |
| `X-XSS-Protection` | ❌ | — | 🟡 MINEUR (déprécié) |
| `Cross-Origin-Opener-Policy` | ❌ | — | 🟡 MINEUR |

**Sans HSTS :** Un attaquant peut forcer une connexion HTTP avant le premier chargement HTTPS (MITM sur premier accès).  
**Sans X-Frame-Options :** Le site est embeddable dans une iframe (clickjacking possible).  
**CSP minimal :** `upgrade-insecure-requests` ne protège que contre le mixed content, pas contre XSS.

### Fichiers sensibles
| Fichier | Status | Verdict |
|---|---|---|
| `/wp-config.php` | 200 (corps vide) | ✅ PHP s'exécute mais n'affiche rien |
| `/.env` | Connexion refusée | ✅ Bloqué |
| `/wp-content/debug.log` | 403 | ✅ Bloqué |
| `/readme.html` | **200** | 🟠 IMPORTANT — accessible, noindex mais expose la version WP |
| `/xmlrpc.php` GET | 405 | ⚠️ Existe, GET non autorisé |
| `/xmlrpc.php` POST | **200 + réponse XML complète** | 🔴 CRITIQUE — XML-RPC actif |

#### Détail xmlrpc.php
```
POST https://marcusvance.com/xmlrpc.php
→ 200 OK
→ system.listMethods retourne la liste complète des méthodes
```
XML-RPC est **totalement fonctionnel**. Il permet :
- Brute force des credentials (wp.getUsers, wp.getUsersBlogs)
- Amplification DDoS (multicall)
- Accès API non authentifié à certaines méthodes

**Étapes de reproduction :**
1. `curl -X POST https://marcusvance.com/xmlrpc.php -d "<?xml version='1.0'?><methodCall><methodName>system.listMethods</methodName></methodCall>"`
2. Réponse : liste complète des méthodes disponibles.

### Comptes utilisateurs
| Indicateur | Valeur | Verdict |
|---|---|---|
| Username exposé via REST | `admin@marcusvance.com` (ID:1, slug: `adminmarcusvance-com`) | 🟠 IMPORTANT |
| Email exposé | `admin@marcusvance.com` (utilisé comme nom d'affichage) | 🟠 IMPORTANT |
| 2FA actif | ⚠️ ZONE D'OMBRE — non testable sans login | À vérifier |
| Force du mot de passe admin | ⚠️ ZONE D'OMBRE | À vérifier |

---

## 3. SEO technique

### Indexation
| Élément | Valeur | Verdict |
|---|---|---|
| robots.txt | Présent, correct | ✅ |
| Sitemap déclaré dans robots.txt | `https://marcusvance.com/wp-sitemap.xml` | ✅ |
| wp-sitemap.xml accessible | 200 | ✅ |
| Sitemap contient lp_course | Oui | ✅ |
| Sitemap contient pages | Oui (10 URLs) | ✅ |
| Sitemap contient users | Oui — ⚠️ expose les slugs d'utilisateurs | 🟡 MINEUR |
| Google Search Console | ⚠️ ZONE D'OMBRE — non accessible sans login | À configurer |

### URL canoniques et HTTPS
| Problème | Détail | Criticité |
|---|---|---|
| Site URL WordPress = HTTP | `"url":"http://marcusvance.com"` dans REST root | 🔴 CRITIQUE |
| URLs internes potentiellement HTTP | Toutes les URLs générées par WP sont en HTTP | 🔴 CRITIQUE |
| Mixed content potentiel | Si des ressources internes sont en HTTP sur un site HTTPS | 🔴 CRITIQUE |
| HTTPS servi | Oui (par LiteSpeed/Hostinger) | ✅ |

> Le site est servi en HTTPS par l'infrastructure Hostinger, mais WordPress génère ses liens internes en HTTP. Cela crée un décalage entre ce que le serveur envoie et ce que WordPress croit être son URL.

### Balises meta
| Page | Title | Meta description |
|---|---|---|
| Home | ⚠️ ZONE D'OMBRE — non récupéré via REST | — |
| Courses | ⚠️ ZONE D'OMBRE | — |
| Description du site | **VIDE** | 🟠 IMPORTANT |

### Plugins SEO détectés
- **Ni Yoast ni RankMath** détectés dans les namespaces REST (absents de `namespaces`)
- Le code Centurion écrit des meta Yoast ET RankMath (`_yoast_wpseo_*`, `rank_math_*`) sur les cours
- Aucun plugin SEO actif n'a été détecté — vérification nécessaire en WP Admin

---

## 4. Code et intégrations

### WordPress
| Indicateur | Valeur |
|---|---|
| Erreurs PHP (debug.log) | ⚠️ ZONE D'OMBRE (403 sur debug.log) |
| Erreurs JS console | ⚠️ ZONE D'OMBRE (test navigateur requis) |
| WP Cron | ⚠️ ZONE D'OMBRE (WP-CLI ou admin requis) |
| Query Monitor | ⚠️ ZONE D'OMBRE |

### REST API — Routes Centurion exposées publiquement
Les routes suivantes sont visibles sans authentification :
```
/centurion/v1/ping
/centurion/v1/create-course        ← protégée par X-Centurion-Key
/centurion/v1/update-course        ← protégée par X-Centurion-Key
/centurion/v1/delete-migrated      ← protégée par X-Centurion-Key
/centurion/v1/validate-course      ← protégée par X-Centurion-Key
/centurion/v1/revalidate-all       ← protégée par X-Centurion-Key
/centurion/v1/quality-report/{id}  ← protégée par X-Centurion-Key
```
La présence des routes est publique mais l'exécution nécessite le header `X-Centurion-Key`. Acceptable.

### WP Job Manager — REST routes enregistrées
```
/wp/v2/job-listings         ← CPT enregistré
/wp/v2/job-types            ← Taxonomie enregistrée
/wpjm-internal/v1           ← API interne
/wpjm-internal/v1/promoted-jobs/*  ← Fonctionnalité premium
```
Le plugin est **structurellement prêt** mais pas configuré pour l'usage.
