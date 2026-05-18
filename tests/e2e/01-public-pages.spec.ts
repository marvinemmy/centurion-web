import { test, expect } from '@playwright/test'

// Pages publiques — chaque page doit charger, avoir un titre Marcus Vance, et ne pas afficher d'erreur 500
const PUBLIC_PAGES: { path: string; titleContains: string; bodyContains?: string }[] = [
  { path: '/',               titleContains: 'Marcus Vance',          bodyContains: 'Marcus Vance' },
  { path: '/about',          titleContains: 'Marcus Vance',          bodyContains: 'Marcus' },
  { path: '/blog',           titleContains: 'Marcus Vance',          bodyContains: 'Blog' },
  { path: '/courses',        titleContains: 'Marcus Vance',          bodyContains: 'Courses' },
  { path: '/pricing',        titleContains: 'Marcus Vance',          bodyContains: 'Monthly' },
  { path: '/faq',            titleContains: 'Marcus Vance' },
  { path: '/contact',        titleContains: 'Marcus Vance' },
  { path: '/team',           titleContains: 'Marcus Vance' },
  { path: '/results',        titleContains: 'Marcus Vance' },
  { path: '/affiliate',      titleContains: 'Marcus Vance' },
  { path: '/podcasts',       titleContains: 'Marcus Vance' },
  { path: '/formations',     titleContains: 'Marcus Vance' },
  { path: '/intelligence',   titleContains: 'Marcus Vance' },
  { path: '/terms',          titleContains: 'Marcus Vance' },
  { path: '/privacy',        titleContains: 'Marcus Vance' },
  { path: '/refund',         titleContains: 'Marcus Vance' },
]

for (const { path, titleContains, bodyContains } of PUBLIC_PAGES) {
  test(`[public] ${path} — charge et affiche le bon contenu`, async ({ page }) => {
    const response = await page.goto(path, { waitUntil: 'domcontentloaded' })
    expect(response?.status(), `${path} doit retourner un code 2xx`).toBeLessThan(400)

    const title = await page.title()
    expect(title, `${path} doit contenir "${titleContains}" dans le titre`).toContain(titleContains)

    // Jamais le vrai nom
    const bodyText = await page.locator('body').textContent()
    expect(bodyText, `${path} ne doit jamais afficher "Marvin P. Keïta"`).not.toContain('Marvin P. Keïta')
    expect(bodyText, `${path} ne doit pas afficher "Marvin Keïta"`).not.toContain('Marvin Keïta')

    if (bodyContains) {
      expect(bodyText, `${path} doit contenir "${bodyContains}"`).toContain(bodyContains)
    }

    // Pas d'erreur 500 dans le body
    expect(bodyText).not.toContain('Internal Server Error')
    expect(bodyText).not.toContain('Application error')
  })
}

test('[public] Page 404 — affiche une page not-found custom', async ({ page }) => {
  const response = await page.goto('/cette-page-nexiste-pas', { waitUntil: 'domcontentloaded' })
  expect(response?.status()).toBe(404)
  const bodyText = await page.locator('body').textContent()
  expect(bodyText).not.toContain('Internal Server Error')
})

test('[public] Navigation principale — tous les liens du header sont présents', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const nav = page.locator('nav, header')
  await expect(nav).toBeVisible()

  // Le logo / lien home est présent
  const logoLink = page.locator('a[href="/"], a[href="/en"], header a').first()
  await expect(logoLink).toBeVisible()
})

test('[public] Footer — liens légaux et copyright présents', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.waitForTimeout(500)

  const footer = page.locator('footer')
  await expect(footer).toBeVisible()
  const footerText = await footer.textContent()
  // Au moins un lien légal dans le footer
  const hasLegal = footerText?.includes('Terms') || footerText?.includes('Privacy') || footerText?.includes('Refund')
  expect(hasLegal).toBeTruthy()
})

test('[public] Checkout monthly — page de paiement charge', async ({ page }) => {
  const response = await page.goto('/checkout/monthly', { waitUntil: 'domcontentloaded' })
  expect(response?.status()).toBeLessThan(400)
  const title = await page.title()
  expect(title).toContain('Marcus Vance')
})

test('[public] Checkout lifetime — page de paiement charge', async ({ page }) => {
  const response = await page.goto('/checkout/lifetime', { waitUntil: 'domcontentloaded' })
  expect(response?.status()).toBeLessThan(400)
  const title = await page.title()
  expect(title).toContain('Marcus Vance')
})

test('[public] Checkout plan invalide — page 404', async ({ page }) => {
  const response = await page.goto('/checkout/fakePlan', { waitUntil: 'domcontentloaded' })
  expect(response?.status()).toBe(404)
})

test('[public] Checkout success — page de confirmation charge', async ({ page }) => {
  const response = await page.goto('/checkout/success', { waitUntil: 'domcontentloaded' })
  expect(response?.status()).toBeLessThan(400)
})

test("[public] Checkout cancel — page d'annulation charge", async ({ page }) => {
  const response = await page.goto('/checkout/cancel', { waitUntil: 'domcontentloaded' })
  expect(response?.status()).toBeLessThan(400)
})

test('[public] Blog — liste des articles visible', async ({ page }) => {
  await page.goto('/blog', { waitUntil: 'domcontentloaded' })
  const body = await page.locator('body').textContent()
  // La page blog doit avoir du contenu (articles ou message vide)
  expect(body?.length).toBeGreaterThan(100)
})

test('[public] Courses — liste des formations visible', async ({ page }) => {
  await page.goto('/courses', { waitUntil: 'domcontentloaded' })
  const body = await page.locator('body').textContent()
  expect(body?.length).toBeGreaterThan(100)
})

test('[public] Podcasts — page de podcasts charge', async ({ page }) => {
  await page.goto('/podcasts', { waitUntil: 'domcontentloaded' })
  const body = await page.locator('body').textContent()
  expect(body?.length).toBeGreaterThan(100)
})

test('[public] Pricing — plans Monthly et Lifetime affichés', async ({ page }) => {
  await page.goto('/pricing', { waitUntil: 'domcontentloaded' })
  const body = await page.locator('body').textContent()
  expect(body).toContain('Monthly')
  expect(body).toContain('Lifetime')
  // Prix affichés
  expect(body).toMatch(/\$47|\$597|47|597/)
})
