# 05 — Gestion des expirations de tokens et alertes

---

## Durées de vie des tokens

| Réseau | Durée du token | Type de renouvellement |
|---|---|---|
| Facebook Page | 60 jours (token longue durée) | Manuel ou semi-automatique |
| Instagram | 60 jours (même token Meta) | Manuel ou semi-automatique |
| LinkedIn | 60 jours | Manuel |

---

## Alerte 7 jours avant expiration

### Méthode : Cron WordPress

Ajouter ce code dans `functions.php` du thème Neve (Apparence > Éditeur de thème > functions.php) ou dans un plugin custom :

```php
// Vérification quotidienne des tokens sociaux
add_action('init', function() {
    if (!wp_next_scheduled('centurion_check_social_tokens')) {
        wp_schedule_event(time(), 'daily', 'centurion_check_social_tokens');
    }
});

add_action('centurion_check_social_tokens', function() {
    $tokens = [
        'Facebook/Instagram' => get_option('smap_fb_token_expiry', ''), // Option stockée par le plugin
        'LinkedIn'           => get_option('smap_li_token_expiry', ''),
    ];
    
    foreach ($tokens as $network => $expiry_date) {
        if (empty($expiry_date)) continue;
        
        $expiry   = strtotime($expiry_date);
        $now      = time();
        $days_left = round(($expiry - $now) / 86400);
        
        if ($days_left <= 7 && $days_left > 0) {
            // Notification Telegram
            $token   = defined('TELEGRAM_BOT_TOKEN') ? TELEGRAM_BOT_TOKEN : '';
            $chat_id = defined('TELEGRAM_CHAT_ID') ? TELEGRAM_CHAT_ID : '';
            
            if ($token && $chat_id) {
                wp_remote_post("https://api.telegram.org/bot{$token}/sendMessage", [
                    'body' => [
                        'chat_id'    => $chat_id,
                        'text'       => "⚠️ <b>Token {$network} expire dans {$days_left} jours.</b>\nRenouveler sur: marcusvance.com/wp-admin/?page=social-media-auto-publish",
                        'parse_mode' => 'HTML',
                    ],
                    'timeout' => 10,
                ]);
            }
            
            // Email de secours
            wp_mail(
                'contact@marcusvance.com',
                "⚠️ Token {$network} expire dans {$days_left} jours",
                "Renouveler le token {$network} dans wp-admin > Paramètres > Social Media Auto Publish.\n\nExpiration : {$expiry_date}"
            );
        }
    }
});
```

**Note :** Ce code suppose que le plugin stocke les dates d'expiration dans les options WordPress. Vérifier les noms d'option exacts dans les paramètres du plugin.

---

## Procédure de renouvellement Facebook / Instagram

### Étape 1 — Générer un nouveau token court terme

1. Aller sur developers.facebook.com/tools/explorer
2. Sélectionner l'application `marcusvance-social-auto`
3. Cliquer **Generate Access Token**
4. Cocher les permissions : `pages_manage_posts`, `pages_read_engagement`, `instagram_basic`, `instagram_content_publish`
5. Copier le token court terme (valable 1-2h)

### Étape 2 — Convertir en token longue durée (60j)

Via le navigateur ou un outil comme Postman :

```
https://graph.facebook.com/v18.0/oauth/access_token
  ?grant_type=fb_exchange_token
  &client_id={APP_ID}
  &client_secret={APP_SECRET}
  &fb_exchange_token={SHORT_LIVED_TOKEN}
```

La réponse contient le nouveau token longue durée et sa date d'expiration.

### Étape 3 — Mettre à jour dans WordPress

1. wp-admin > Paramètres > Social Media Auto Publish > Onglet Facebook
2. Remplacer l'ancien token par le nouveau
3. Enregistrer

---

## Procédure de renouvellement LinkedIn

LinkedIn ne permet pas de renouveler un token via API sans interaction utilisateur (OAuth obligatoire). Le processus est donc toujours manuel.

### Procédure

1. wp-admin > Paramètres > Social Media Auto Publish > Onglet LinkedIn
2. Cliquer **Déconnecter LinkedIn**
3. Cliquer **Autoriser avec LinkedIn**
4. La fenêtre OAuth LinkedIn s'ouvre → **Autoriser**
5. Nouveau token valable 60 jours

**Durée :** 5 minutes

---

## Calendrier de renouvellement (recommandé)

Plutôt que d'attendre l'alerte d'expiration, renouveler les tokens tous les **45 jours** (avant les 60j d'expiration) :

| Date | Action |
|---|---|
| Jour 1 : Lancement | Génération initiale des tokens |
| Jour 45 | Renouvellement Facebook + Instagram + LinkedIn |
| Jour 90 | Renouvellement |
| Jour 135 | Renouvellement |
| … | Tous les 45 jours |

Ajouter un rappel dans le calendrier Google ou Notion.

---

## Si le token expire sans renouvellement

**Symptôme :** Les articles sont publiés sur WordPress mais n'apparaissent plus sur les réseaux sociaux. Aucune notification d'erreur visible (silent fail selon la version du plugin).

**Diagnostic :**
1. wp-admin > Paramètres > Social Media Auto Publish > Logs
2. Chercher "token expired" ou "invalid token" ou code d'erreur 190 (Facebook)

**Solution :**
1. Suivre la procédure de renouvellement ci-dessus
2. Re-publier manuellement les articles publiés pendant la période d'expiration si nécessaire

---

## Notes

- Les tokens Facebook générés via Graph API Explorer ont une durée plus courte si le compte n'est pas vérifié
- Si Meta change ses politiques API (comme en 2018 après le scandale Cambridge Analytica), le renouvellement peut devenir plus complexe
- Garder une note des dates de génération des tokens dans wp-admin > Notes ou un document interne
- Si l'app Meta passe en mode Live (après revue), les tokens peuvent avoir des durées différentes
