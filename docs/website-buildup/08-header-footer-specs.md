# 08 — Spécifications header et footer
**marcusvance.com — Date : 2026-05-11**

Les spécifications détaillées du header et footer sont incluses dans le document [04-arborescence-site.md](04-arborescence-site.md).

Ce fichier contient les snippets CSS supplémentaires pour implémenter ces composants dans Neve.

---

## CSS Header (à coller dans Customizer → Additional CSS)

```css
/* ─── HEADER ─────────────────────────────────────────────── */
.header-main {
  background: #0F1729 !important;
  padding: 0 !important;
}

/* Hauteur header */
.hfg-header {
  height: 72px;
  display: flex;
  align-items: center;
}

/* Logo */
.site-logo img {
  max-height: 40px;
  width: auto;
}

/* Navigation links */
.header-main .nv-nav-wrap a {
  color: rgba(255,255,255,0.88) !important;
  font-family: 'Inter', sans-serif;
  font-weight: 600;
  font-size: 15px;
  letter-spacing: 0.01em;
  transition: color 0.15s ease;
}
.header-main .nv-nav-wrap a:hover,
.header-main .nv-nav-wrap .current-menu-item > a {
  color: #FF5A1F !important;
}

/* CTA header button */
.header-cta-btn,
.header-main .button-primary {
  background: #FF5A1F !important;
  color: #FFFFFF !important;
  padding: 10px 22px !important;
  border-radius: 8px !important;
  font-weight: 600 !important;
  font-size: 14px !important;
  box-shadow: 0 4px 14px rgba(255, 90, 31, 0.35) !important;
  transition: all 0.2s ease !important;
  text-decoration: none !important;
}
.header-cta-btn:hover,
.header-main .button-primary:hover {
  background: #FF7A45 !important;
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(255, 90, 31, 0.45) !important;
}

/* Sticky header */
.header-sticky .header-main {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 9999;
  box-shadow: 0 2px 20px rgba(0,0,0,0.3);
}
body.header-sticky {
  padding-top: 72px;
}

/* Mega menu dropdown */
.header-main .sub-menu {
  background: #0F1729 !important;
  border: 1px solid rgba(255,255,255,0.1) !important;
  border-radius: 12px !important;
  box-shadow: 0 8px 32px rgba(0,0,0,0.4) !important;
  padding: 16px !important;
  min-width: 240px !important;
}
.header-main .sub-menu a {
  color: rgba(255,255,255,0.8) !important;
  padding: 8px 12px !important;
  border-radius: 6px !important;
  display: block !important;
  font-size: 14px !important;
}
.header-main .sub-menu a:hover {
  background: rgba(255,90,31,0.15) !important;
  color: #FF5A1F !important;
}

/* Top bar */
.header-top-bar {
  background: #FF5A1F;
  text-align: center;
  padding: 9px 20px;
  font-size: 13px;
  font-weight: 600;
  color: #FFFFFF;
}
.header-top-bar a {
  color: #FFFFFF;
  text-decoration: underline;
}

/* ─── MOBILE HEADER ──────────────────────────────────────── */
@media (max-width: 768px) {
  .hfg-header {
    height: 60px;
  }
  
  .header-mobile-sidebar {
    background: #0F1729 !important;
  }
  
  .header-mobile-sidebar a {
    color: rgba(255,255,255,0.9) !important;
    font-size: 18px !important;
    padding: 16px 0 !important;
    border-bottom: 1px solid rgba(255,255,255,0.08) !important;
  }
  
  .hamburger-icon span {
    background: #FFFFFF !important;
  }
}
```

---

## CSS Footer (à coller dans Customizer → Additional CSS)

```css
/* ─── FOOTER ─────────────────────────────────────────────── */
.footer-main {
  background: #0F1729 !important;
  color: rgba(255,255,255,0.8) !important;
  padding: 80px 0 0 !important;
}

/* Titres de colonnes */
.footer-main .widget-title,
.footer-main h3,
.footer-main h4 {
  color: #FF5A1F !important;
  font-family: 'Inter', sans-serif !important;
  font-size: 11px !important;
  font-weight: 600 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.1em !important;
  margin-bottom: 16px !important;
}

/* Liens footer */
.footer-main a {
  color: rgba(255,255,255,0.7) !important;
  font-size: 14px !important;
  line-height: 2 !important;
  transition: color 0.15s ease !important;
  text-decoration: none !important;
}
.footer-main a:hover {
  color: #FF5A1F !important;
}

/* Texte footer */
.footer-main p {
  color: rgba(255,255,255,0.6) !important;
  font-size: 14px !important;
  line-height: 1.7 !important;
}

/* Séparateur */
.footer-bottom {
  background: rgba(255,255,255,0.05) !important;
  border-top: 1px solid rgba(255,255,255,0.08) !important;
  padding: 24px 0 !important;
  margin-top: 60px !important;
  display: flex !important;
  justify-content: space-between !important;
  align-items: center !important;
}

/* Copyright */
.footer-bottom .copyright {
  color: rgba(255,255,255,0.5) !important;
  font-size: 13px !important;
}

/* Newsletter form dans footer */
.footer-newsletter-form {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}
.footer-newsletter-form input[type="email"] {
  flex: 1;
  background: rgba(255,255,255,0.08) !important;
  border: 1px solid rgba(255,255,255,0.2) !important;
  color: #FFFFFF !important;
  padding: 10px 14px !important;
  border-radius: 8px !important;
  font-size: 14px !important;
}
.footer-newsletter-form input[type="email"]::placeholder {
  color: rgba(255,255,255,0.4) !important;
}
.footer-newsletter-form input[type="email"]:focus {
  border-color: #FF5A1F !important;
  outline: none !important;
}
.footer-newsletter-form button {
  background: #FF5A1F !important;
  color: #FFFFFF !important;
  border: none !important;
  padding: 10px 18px !important;
  border-radius: 8px !important;
  font-weight: 600 !important;
  font-size: 14px !important;
  cursor: pointer !important;
  transition: background 0.2s ease !important;
}
.footer-newsletter-form button:hover {
  background: #FF7A45 !important;
}

/* Icônes réseaux sociaux */
.footer-social-icons a {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 36px !important;
  height: 36px !important;
  background: rgba(255,255,255,0.1) !important;
  border-radius: 8px !important;
  color: rgba(255,255,255,0.7) !important;
  margin-right: 8px !important;
  transition: all 0.2s ease !important;
}
.footer-social-icons a:hover {
  background: #FF5A1F !important;
  color: #FFFFFF !important;
}

@media (max-width: 768px) {
  .footer-main {
    padding: 48px 0 0 !important;
  }
  
  .footer-bottom {
    flex-direction: column !important;
    gap: 16px !important;
    text-align: center !important;
  }
  
  .footer-newsletter-form {
    flex-direction: column !important;
  }
}
```

---

## Configuration Neve Customizer — Header

```
Neve → Customizer → Header → Layout :
  Header Row : Logo | Navigation | Button
  Navigation : Items = Formations, À propos, Blog, FAQ, Témoignages, Mon compte
  Button : Text = "Voir les formations →", URL = /formations/, Style = Primary (Orange Feu)

Neve → Customizer → Header → Sticky :
  Enable sticky header : ✅ OUI
  Sticky behavior : Always sticky (top)

Neve → Customizer → Header → Rows → Top Bar :
  Enable top bar : ✅ OUI
  Content : "🎯 982 formations business à partir de $4 — Accès à vie, paiement unique → <a href='/formations/'>Commencer</a>"
  Background : #FF5A1F
  Text : #FFFFFF
```

---

## Configuration Neve Customizer — Footer

```
Neve → Customizer → Footer → Layout :
  Footer Rows : 1 row, 4 columns
  
Column 1 (Logo + tagline + description)
Column 2 (Formations — liens vers les 6 catégories)
Column 3 (Ressources — Blog, FAQ, Contact, Témoignages, Jobs)
Column 4 (Légal — CGV, CGU, RGPD, Cookies, Mentions légales, Remboursement)

Footer Bottom : Copyright + Réseaux sociaux (droite)
```
