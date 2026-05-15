/* mv-geo.js — IP-based language & currency auto-detection */
(function () {
  'use strict';

  const STORAGE_KEY = 'mv_geo_state';
  if (localStorage.getItem(STORAGE_KEY) === 'dismissed') return;

  // Map ISO country → language code + WooCommerce currency
  const GEO_MAP = {
    // Francophone Africa
    SN: { lang: 'fr', currency: 'XOF', label: 'Sénégal', locale: 'fr_SN' },
    CI: { lang: 'fr', currency: 'XOF', label: 'Côte d\'Ivoire', locale: 'fr_CI' },
    CM: { lang: 'fr', currency: 'XAF', label: 'Cameroun', locale: 'fr_CM' },
    CD: { lang: 'fr', currency: 'CDF', label: 'Congo', locale: 'fr_CD' },
    BJ: { lang: 'fr', currency: 'XOF', label: 'Bénin', locale: 'fr_BJ' },
    BF: { lang: 'fr', currency: 'XOF', label: 'Burkina Faso', locale: 'fr_BF' },
    TG: { lang: 'fr', currency: 'XOF', label: 'Togo', locale: 'fr_TG' },
    ML: { lang: 'fr', currency: 'XOF', label: 'Mali', locale: 'fr_ML' },
    GN: { lang: 'fr', currency: 'GNF', label: 'Guinée', locale: 'fr_GN' },
    MG: { lang: 'fr', currency: 'MGA', label: 'Madagascar', locale: 'fr_MG' },
    // Francophone Europe
    FR: { lang: 'fr', currency: 'EUR', label: 'France', locale: 'fr_FR' },
    BE: { lang: 'fr', currency: 'EUR', label: 'Belgique', locale: 'fr_BE' },
    CH: { lang: 'fr', currency: 'CHF', label: 'Suisse', locale: 'fr_CH' },
    LU: { lang: 'fr', currency: 'EUR', label: 'Luxembourg', locale: 'fr_LU' },
    // English-speaking
    US: { lang: 'en', currency: 'USD', label: 'United States', locale: 'en_US' },
    CA: { lang: 'en', currency: 'CAD', label: 'Canada', locale: 'en_CA' },
    GB: { lang: 'en', currency: 'GBP', label: 'United Kingdom', locale: 'en_GB' },
    AU: { lang: 'en', currency: 'AUD', label: 'Australia', locale: 'en_AU' },
    // Default: English USD
  };

  const CURRENT_LANG = document.documentElement.lang || 'en';

  async function detectGeo() {
    try {
      const r = await fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(3000) });
      const d = await r.json();
      return d.country_code ? GEO_MAP[d.country_code] || null : null;
    } catch {
      return null;
    }
  }

  function showGeoBar(geo, country) {
    const bar = document.getElementById('mv-geo-bar');
    if (!bar) return;

    const isFr = geo.lang === 'fr';
    const msg = bar.querySelector('.geo-msg');
    if (msg) {
      msg.innerHTML = isFr
        ? `🌍 Nous avons détecté votre position : <strong>${geo.label}</strong>. Voir le site en <strong>français</strong> avec les prix en <strong>${geo.currency}</strong> ?`
        : `🌍 We detected your location: <strong>${country}</strong>. View this site in <strong>English</strong> with prices in <strong>${geo.currency}</strong>?`;
    }

    const acceptBtn = bar.querySelector('.geo-btn-accept');
    if (acceptBtn) {
      acceptBtn.textContent = isFr ? 'Oui, basculer' : 'Yes, switch';
      acceptBtn.addEventListener('click', function () {
        localStorage.setItem(STORAGE_KEY, 'dismissed');
        bar.style.transform = 'translateY(100%)';
        // Set WooCommerce currency via cookie (works with WOOCS or Currency Switcher)
        document.cookie = `woocommerce_currency=${geo.currency};path=/;max-age=86400`;
        // Switch language if polylang/WPML is active
        if (isFr && CURRENT_LANG !== 'fr') {
          const currentUrl = new URL(window.location.href);
          // Polylang URL format: add /fr/ prefix
          if (!currentUrl.pathname.startsWith('/fr/')) {
            window.location.href = currentUrl.origin + '/fr' + currentUrl.pathname + currentUrl.search;
          }
        }
      });
    }

    const dismissBtn = bar.querySelector('.geo-btn-dismiss');
    if (dismissBtn) {
      dismissBtn.textContent = isFr ? 'Non merci' : 'No thanks';
      dismissBtn.addEventListener('click', function () {
        localStorage.setItem(STORAGE_KEY, 'dismissed');
        bar.style.transform = 'translateY(100%)';
      });
    }

    // Show after short delay
    setTimeout(() => bar.classList.add('visible'), 2000);
  }

  document.addEventListener('DOMContentLoaded', async function () {
    const geo = await detectGeo();
    // Only show if geo suggests different lang than current
    if (geo && geo.lang !== CURRENT_LANG) {
      showGeoBar(geo);
    }
  });
})();
