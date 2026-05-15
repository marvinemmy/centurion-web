# SOP 04 — Pages légales : création, mise à jour, conformité

**Version :** 1.0  
**Dernière mise à jour :** 11 mai 2026  
**Auteur :** Agent Claude  
**Temps estimé :** 30 min (publication) / 2h (mise à jour majeure)  
**Fréquence :** Publication une fois, révision annuelle ou si changement légal

---

## Objectif

Publier et maintenir les 6 pages légales de marcusvance.com, conformes au RGPD (UE) et au droit américain (Wyoming).

---

## Pages légales et fichiers sources

| Page | URL | Fichier source | Statut |
|---|---|---|---|
| Mentions légales | `/mentions-legales/` | `docs/website-buildup/07-pages-legales/01-mentions-legales.md` | ✅ Rédigé |
| CGV | `/conditions-generales-de-vente/` | `docs/website-buildup/07-pages-legales/02-cgv.md` | ✅ Rédigé |
| CGU | `/conditions-generales-dutilisation/` | `docs/website-buildup/07-pages-legales/03-cgu.md` | ✅ Rédigé |
| Politique de confidentialité | `/politique-de-confidentialite/` | `docs/website-buildup/07-pages-legales/04-politique-confidentialite.md` | ✅ Rédigé |
| Politique de cookies | `/politique-de-cookies/` | `docs/website-buildup/07-pages-legales/05-politique-cookies.md` | ✅ Rédigé |
| Politique de remboursement | `/politique-de-remboursement/` | `docs/website-buildup/07-pages-legales/06-politique-remboursement.md` | ✅ Rédigé |

---

## Publication initiale

### Pour chaque page légale :

1. wp-admin > Pages > Ajouter
2. Titre = titre de la page (ex: "Mentions légales")
3. URL (slug) = selon tableau ci-dessus
4. Copier-coller le contenu du fichier `.md` source
5. Le plugin Rank Math peut rester par défaut (pas de SEO spécifique sur ces pages)
6. Statut = Publié
7. Vérifier l'URL finale

### Ajouter dans le menu footer

Apparence > Menus > Menu Footer > Ajouter :
- Mentions légales
- CGV
- CGU
- Politique de confidentialité
- Politique de cookies
- Politique de remboursement

---

## Items manquants à compléter avant publication

### 1. EIN (Employer Identification Number)

Dans `01-mentions-legales.md`, remplacer `[RENSEIGNER]` par ton EIN :
```
EIN (Employer Identification Number) : XX-XXXXXXX
```
L'EIN se trouve dans les documents de constitution de Lucky North Star LLC ou via l'IRS.

### 2. Fournisseur email transactionnel

Dans `04-politique-confidentialite.md`, remplacer :
```
| [Email provider] | Emails transactionnels | [RENSEIGNER] |
```
Par le service utilisé (ex: SendGrid, Mailchimp, Brevo).

### 3. Google Ads (si actif)

Dans `05-politique-cookies.md`, remplacer :
```
| [RENSEIGNER si Google Ads actif] | Google Ads | ...
```
Par les infos Google Ads quand les campagnes sont lancées.

---

## Cadre juridique appliqué

### Société
- **Lucky North Star LLC** — Wyoming, États-Unis
- Adresse : 1309 Coffeen Avenue, STE 1200, Sheridan, Wyoming 82801

### Droit applicable
- Loi du Wyoming (États-Unis) comme droit de base
- Protections RGPD (UE 2016/679) pour les utilisateurs résidant dans l'UE
- Directive 2011/83/UE sur les droits des consommateurs (applicable aux clients UE)

### Points clés conformité RGPD
- Bandeau cookies obligatoire avec opt-in avant dépôt de cookies non essentiels
- Google Consent Mode v2 actif pour les visiteurs UE
- Droit d'accès, rectification, effacement : via privacy@marcusvance.com
- Notification violation données : dans les 72h à la CNIL si utilisateurs UE affectés

---

## Mise à jour des pages légales

### Quand mettre à jour ?
- Changement de prestataire (paiement, hébergement, analytics)
- Nouvelle réglementation applicable
- Changement de politique de remboursement
- Changement d'adresse ou d'informations société

### Comment mettre à jour ?
1. Modifier le fichier `.md` source dans `docs/website-buildup/07-pages-legales/`
2. Mettre à jour la date "Dernière mise à jour" en haut du fichier
3. Copier-coller le nouveau contenu dans wp-admin > Pages > [Page concernée] > Modifier
4. Mettre à jour la date dans WordPress également

---

## Règles immuables

- La mention "Marvin P. Keïta" ou tout prénom/nom réel ne doit **jamais** apparaître — uniquement "Marcus Vance"
- Les pages légales doivent toujours être accessibles depuis le footer
- La politique de remboursement (30 jours) doit être mentionnée sur chaque page de vente de formation

---

## Notes

- Les CGV contiennent une clause sur le droit de rétractation (14j légal, mais exception pour biens numériques déjà consommés). La garantie commerciale 30j remplace avantageusement ce droit légal
- La politique de remboursement est intentionnellement généreux (30j) pour réduire les chargebacks et construire la confiance
- Pour les clients situés hors UE (USA, Canada, etc.) : le Wyoming law s'applique directement sans les protections RGPD supplémentaires
