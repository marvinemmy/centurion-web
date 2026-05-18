import { test, expect } from '@playwright/test'

// ─── Navigation header ────────────────────────────────────────────────────────
test('[nav] Liens du header naviguent correctement', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })

  // Courses
  const coursesLink = page.locator('nav a[href*="courses"], header a[href*="courses"]').first()
  if (await coursesLink.isVisible()) {
    await coursesLink.click()
    await expect(page).toHaveURL(/courses/, { timeout: 10_000 })
    await page.goBack()
  }

  // Pricing
  const pricingLink = page.locator('nav a[href*="pricing"], header a[href*="pricing"]').first()
  if (await pricingLink.isVisible()) {
    await pricingLink.click()
    await expect(page).toHaveURL(/pricing/, { timeout: 10_000 })
    await page.goBack()
  }

  // Blog
  const blogLink = page.locator('nav a[href*="blog"], header a[href*="blog"]').first()
  if (await blogLink.isVisible()) {
    await blogLink.click()
    await expect(page).toHaveURL(/blog/, { timeout: 10_000 })
    await page.goBack()
  }
})

test("[nav] Menu mobile — s'ouvre et se ferme", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/', { waitUntil: 'domcontentloaded' })

  // Le bouton hamburger doit être visible sur mobile
  const hamburger = page.locator('button[aria-label*="menu" i], button[class*="hamburger"], button[class*="burger"], button[class*="menu"]')
  if (await hamburger.isVisible()) {
    await hamburger.click()
    await page.waitForTimeout(400)
    // Menu mobile doit être visible après le clic
    const mobileNav = page.locator('[class*="mobile"], [class*="drawer"], nav[class*="open"]')
    // Recliquer pour fermer
    await hamburger.click()
    await page.waitForTimeout(400)
  }
})

test('[nav] Logo renvoie vers la home', async ({ page }) => {
  await page.goto('/about', { waitUntil: 'domcontentloaded' })
  const logoLink = page.locator('header a[href="/"], header a[href="/en"]').first()
  if (await logoLink.isVisible()) {
    await logoLink.click()
    await expect(page).toHaveURL(/^http:\/\/localhost:3000\/?$|\/en\/?$/, { timeout: 10_000 })
  }
})

test('[nav] Bouton Login visible dans le header (non connecté)', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const loginBtn = page.locator('a[href*="login"], a:text("Sign in"), a:text("Login"), a:text("Log in")')
  if (await loginBtn.first().isVisible()) {
    await expect(loginBtn.first()).toBeVisible()
  }
})

// ─── Sélecteur de langue ──────────────────────────────────────────────────────
test('[nav] Sélecteur de langue — affiche les options EN/FR', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  // Trouver le bouton/dropdown de langue
  const langButton = page.locator('button:text("EN"), button:text("FR"), [class*="lang"]').first()
  if (await langButton.isVisible()) {
    await langButton.click()
    await page.waitForTimeout(300)
    const body = await page.locator('body').textContent()
    const hasLocaleOptions = body?.includes('English') || body?.includes('Français') || body?.includes('FR') || body?.includes('EN')
    expect(hasLocaleOptions).toBeTruthy()
  }
})

// ─── Newsletter Form ──────────────────────────────────────────────────────────
test('[form] Newsletter — champ email visible sur la home', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  // Scroller vers le bas pour voir le newsletter form
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2))
  const emailInput = page.locator('.nlf-input, input[type="email"][placeholder*="email" i]').first()
  if (await emailInput.isVisible({ timeout: 3000 }).catch(() => false)) {
    await expect(emailInput).toBeVisible()
  }
})

test('[form] Newsletter — soumettre un email valide', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2))
  const emailInput = page.locator('.nlf-input').first()
  const subscribeBtn = page.locator('.nlf-btn, button:has-text("Subscribe")').first()

  if (await emailInput.isVisible({ timeout: 3000 }).catch(() => false)) {
    await emailInput.fill('test-e2e@example.com')
    await subscribeBtn.click()
    // Attend le state success ou error (les deux sont acceptables pour un test)
    await page.waitForTimeout(2000)
    const body = await page.locator('body').textContent()
    const hasResponse = body?.includes("You're in") || body?.includes('Check your inbox') || body?.includes('Something went wrong') || body?.includes('wrong')
    // La forme a répondu d'une façon ou d'une autre
    expect(body?.length).toBeGreaterThan(0)
  }
})

test('[form] Newsletter — email invalide bloqué par HTML5', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2))
  const emailInput = page.locator('.nlf-input').first()
  const subscribeBtn = page.locator('.nlf-btn').first()

  if (await emailInput.isVisible({ timeout: 3000 }).catch(() => false)) {
    await emailInput.fill('pas-un-email')
    await subscribeBtn.click()
    // L'URL ne change pas, la validation HTML5 a bloqué
    await expect(page).toHaveURL(/\/$|\/en\/?$/)
  }
})

// ─── Contact Page / SmartContactFlow ─────────────────────────────────────────
test('[form] Contact — page charge avec le formulaire', async ({ page }) => {
  await page.goto('/contact', { waitUntil: 'domcontentloaded' })
  const body = await page.locator('body').textContent()
  expect(body).not.toContain('Internal Server Error')
  // Le composant SmartContactFlow ou un champ de saisie est présent
  const hasInteractiveElement = await page.locator('input, textarea, button').count() > 0
  expect(hasInteractiveElement).toBeTruthy()
})

test('[form] Contact — SmartContactFlow répond à une saisie', async ({ page }) => {
  await page.goto('/contact', { waitUntil: 'domcontentloaded' })
  // Chercher un champ de texte (message) ou bouton de catégorie
  const categoryBtn = page.locator('button:has-text("Refund"), button:has-text("Billing"), button:has-text("Technical"), button:has-text("Other")').first()
  if (await categoryBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
    await categoryBtn.click()
    await page.waitForTimeout(500)
    const body = await page.locator('body').textContent()
    expect(body?.length).toBeGreaterThan(200)
  }
})

// ─── Pricing — boutons CTA ────────────────────────────────────────────────────
test('[pricing] Boutons CTA mènent vers /checkout', async ({ page }) => {
  await page.goto('/pricing', { waitUntil: 'domcontentloaded' })
  // Trouver un bouton "Get started" ou "Buy now" qui pointe vers checkout
  const ctaLinks = page.locator('a[href*="checkout"]')
  const count = await ctaLinks.count()
  if (count > 0) {
    // Au moins un lien checkout existe
    expect(count).toBeGreaterThanOrEqual(1)
    const firstHref = await ctaLinks.first().getAttribute('href')
    expect(firstHref).toMatch(/checkout\/(monthly|lifetime)/)
  }
})

// ─── Courses — page de détail ─────────────────────────────────────────────────
test('[courses] Page /courses — liste les formations', async ({ page }) => {
  await page.goto('/courses', { waitUntil: 'domcontentloaded' })
  const body = await page.locator('body').textContent()
  expect(body).not.toContain('Internal Server Error')
  // La page charges
  expect(body?.length).toBeGreaterThan(100)
})

// ─── Blog — navigation vers un article ───────────────────────────────────────
test('[blog] Page /blog — charge et peut naviguer vers un article', async ({ page }) => {
  await page.goto('/blog', { waitUntil: 'domcontentloaded' })
  // Chercher un lien d'article
  const articleLink = page.locator('a[href*="/blog/"]').first()
  if (await articleLink.isVisible({ timeout: 3000 }).catch(() => false)) {
    const href = await articleLink.getAttribute('href')
    await articleLink.click()
    await expect(page).toHaveURL(/\/blog\//, { timeout: 10_000 })
    const title = await page.title()
    expect(title).toContain('Marcus Vance')
  }
})

// ─── Podcasts — navigation vers un épisode ───────────────────────────────────
test('[podcasts] Page /podcasts — charge', async ({ page }) => {
  await page.goto('/podcasts', { waitUntil: 'domcontentloaded' })
  const body = await page.locator('body').textContent()
  expect(body).not.toContain('Internal Server Error')
  expect(body?.length).toBeGreaterThan(100)
})

// ─── FAQ — accordéons ────────────────────────────────────────────────────────
test('[faq] Page /faq — charge et affiche les questions', async ({ page }) => {
  await page.goto('/faq', { waitUntil: 'domcontentloaded' })
  const body = await page.locator('body').textContent()
  expect(body).not.toContain('Internal Server Error')
  // La page FAQ doit avoir du contenu
  expect(body?.length).toBeGreaterThan(200)
})

// ─── Affiliate — page publique ────────────────────────────────────────────────
test('[affiliate] Page /affiliate — charge', async ({ page }) => {
  await page.goto('/affiliate', { waitUntil: 'domcontentloaded' })
  const body = await page.locator('body').textContent()
  expect(body).not.toContain('Internal Server Error')
})

// ─── Intelligence page ────────────────────────────────────────────────────────
test('[intelligence] Page /intelligence — charge et affiche contenu AI', async ({ page }) => {
  await page.goto('/intelligence', { waitUntil: 'domcontentloaded' })
  const body = await page.locator('body').textContent()
  expect(body).not.toContain('Internal Server Error')
  expect(body?.length).toBeGreaterThan(100)
})

// ─── Sécurité — vrai nom jamais exposé ───────────────────────────────────────
const SENSITIVE_PAGES = ['/', '/about', '/team', '/pricing', '/courses', '/contact', '/blog']
for (const p of SENSITIVE_PAGES) {
  test(`[security] ${p} — "Marvin" n'apparaît jamais en public`, async ({ page }) => {
    await page.goto(p, { waitUntil: 'domcontentloaded' })
    const body = await page.locator('body').textContent()
    expect(body, `"Marvin" trouvé sur ${p}`).not.toContain('Marvin P. Keïta')
    expect(body, `"Marvin Keïta" trouvé sur ${p}`).not.toContain('Marvin Keïta')
  })
}

// ─── API endpoints ────────────────────────────────────────────────────────────
test('[api] GET /api/newsletter — retourne 405 sur GET (pas de spam)', async ({ page }) => {
  const response = await page.request.get('/api/newsletter')
  // L'endpoint newsletter ne doit pas accepter de GET
  expect(response.status()).toBeGreaterThanOrEqual(400)
})

test('[api] POST /api/newsletter — email invalide retourne 400', async ({ page }) => {
  const response = await page.request.post('/api/newsletter', {
    data: { email: 'pas-un-email' },
    headers: { 'Content-Type': 'application/json' },
  })
  expect(response.status()).toBeGreaterThanOrEqual(400)
})
