# 05 — Google Consent Mode v2 (obligatoire UE)

---

## Pourquoi c'est obligatoire

Depuis mars 2024, Google exige le Consent Mode v2 pour tous les annonceurs ciblant des utilisateurs dans l'Espace Économique Européen (EEE). Sans ça :
- Les campagnes Google Ads ne peuvent pas utiliser le remarketing sur les utilisateurs UE
- Le smart bidding est moins efficace (données incomplètes)
- Risque de non-conformité RGPD

---

## Ce que ça fait

Le Consent Mode v2 permet à Google de :
- **Si l'utilisateur accepte les cookies :** mesurer les conversions normalement
- **Si l'utilisateur refuse :** utiliser la modélisation statistique pour estimer les conversions sans cookies de tracking

---

## Configuration via CookieYes (recommandé)

### 1. Installer CookieYes

wp-admin > Extensions > Ajouter > "CookieYes | GDPR Cookie Consent" > Installer > Activer

### 2. Configurer CookieYes

CookieYes > Paramètres :
- **Langue :** Français
- **Position du bandeau :** En bas (bottom bar)
- **Style :** Accepter / Refuser / Personnaliser
- **Domaine :** marcusvance.com

### 3. Activer Google Consent Mode v2 dans CookieYes

CookieYes > Intégrations > Google Consent Mode > Activer

Paramètres à configurer :
```
analytics_storage → Catégorie Analytics
ad_storage → Catégorie Marketing
ad_user_data → Catégorie Marketing
ad_personalization → Catégorie Marketing
```

### 4. Vérifier avec Google Tag Assistant

1. Aller sur tagassistant.google.com
2. Entrer `https://marcusvance.com`
3. Cliquer sur le tag GA4
4. Vérifier que le Consent Mode est "Actif" dans le panneau de droite

---

## Configuration via Complianz (alternative)

Si CookieYes n'est pas disponible :

1. Extensions > Ajouter > "Complianz | GDPR/CCPA Cookie Consent"
2. Complianz > Assistant de configuration
3. Région : Europe + USA
4. Intégrations > Google Consent Mode v2 > Activer

---

## Configuration manuelle (si aucun plugin ne supporte CMv2)

Ajouter ce code dans `functions.php` du thème Neve (via Apparence > Éditeur de thème > functions.php) **avant** le tag Google :

```php
add_action('wp_head', function() {
    ?>
    <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    
    // Par défaut : tout refusé (sauf nécessaires)
    gtag('consent', 'default', {
        'analytics_storage': 'denied',
        'ad_storage': 'denied',
        'ad_user_data': 'denied',
        'ad_personalization': 'denied',
        'wait_for_update': 500
    });
    </script>
    <?php
}, 1); // Priorité 1 = s'exécute en premier
```

Le plugin bandeau cookies mettra ensuite à jour le consent selon le choix de l'utilisateur.

---

## Vérification de conformité

Checklist :
- [ ] Bandeau cookies affiché au premier chargement sur tous les appareils
- [ ] Bouton "Refuser" aussi visible que "Accepter" (CNIL exige l'égalité)
- [ ] Option "Personnaliser" permettant de choisir catégorie par catégorie
- [ ] Lien "Gérer les cookies" dans le footer
- [ ] Consent Mode v2 vérifié dans Tag Assistant
- [ ] Aucun cookie analytique ou marketing déposé avant consentement (vérifier via DevTools > Application > Cookies)

---

## Impact sur les rapports GA4

Avec Consent Mode v2 et un taux de refus typique de 30-50% en France :
- Les conversions mesurées = 50-70% des conversions réelles
- Les 30-50% restants sont **modélisés** par Google (estimations statistiques)
- Les données modélisées sont visibles dans GA4 avec une icône spécifique

**Ne pas s'alarmer si les conversions semblent basses** — c'est l'effet Consent Mode. Le ROAS réel peut être 20-30% meilleur que ce que reportent les outils.

---

## Notes

- CookieYes est la solution la plus simple et la mieux intégrée avec WordPress + GA4
- La version gratuite de CookieYes suffit pour Consent Mode v2
- Ne jamais contourner le Consent Mode pour "voir plus de données" — risque légal + suspension du compte Ads
