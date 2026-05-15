UPDATE owner_briefing SET value = 'ACTIF ET CONFIGURE - Nameservers Hostinger actifs - SSL actif - admin@marcusvance.com fonctionnel', updated_at = NOW() WHERE key = 'domain';

UPDATE owner_briefing SET value = 'STRIPE_RESTRICTED_KEY CONFIGURE ET FONCTIONNEL - Appeler GET https://api.stripe.com/v1/products pour verifier', updated_at = NOW() WHERE key = 'stripe';

INSERT INTO owner_briefing (key, value) VALUES
('hostinger_dns',        'RESOLU - marcusvance.com pointe vers Hostinger - nameservers actifs depuis le 08/05/2026'),
('payment_processor',    'RESOLU - Stripe configure via STRIPE_RESTRICTED_KEY dans les secrets Supabase'),
('blockers',             'AUCUN BLOQUANT REEL - Tout est operationnel'),
('product_name',         'Accelerator by Marcus Vance - INTERDIT utiliser SkillQuest'),
('annonces_recrutement', 'VALIDEES - Diffuser immediatement sans attendre approbation')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW();
