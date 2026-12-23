import 'dotenv/config'
import { test, expect } from '@playwright/test'

test('six approved packages form three columns and reach the correct consultation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/paket-website')
  const cards = page.locator('.package-card')
  await expect(cards).toHaveCount(6)
  await expect(cards.locator('strong')).toHaveText(Array(6).fill('Sesuai budget Anda'))
  const positions = await cards.filter({ visible: true }).evaluateAll(elements => elements.map(element => { const rect = element.getBoundingClientRect(); return { x: rect.x, y: rect.y } }))
  expect(Math.abs(positions[0].y - positions[1].y)).toBeLessThan(2)
  expect(Math.abs(positions[1].y - positions[2].y)).toBeLessThan(2)
  expect(positions[0].x).toBeLessThan(positions[1].x)
  expect(positions[1].x).toBeLessThan(positions[2].x)
  await expect(cards.first()).toContainText('Tanpa CMS')
  for (const [name, service] of [['Landing Page', 'Website Development'], ['Web Application', 'Web Application'], ['Company Profile + CMS', 'Website Development'], ['Foto Wisuda & Personal', 'Fotografi & Dokumentasi'], ['Foto Wedding & Acara', 'Fotografi & Dokumentasi'], ['Video Editing', 'Video Editing']]) {
    if (service === 'Fotografi & Dokumentasi') await page.getByRole('tab', { name: 'Fotografi', exact: true }).click()
    if (service === 'Video Editing') await page.getByRole('tab', { name: 'Video editing', exact: true }).click()
    await page.getByRole('link', { name: `Konsultasi paket ${name}`, exact: true }).click()
    await expect(page.locator('#service')).toHaveValue(service)
    await expect(page.locator('#message')).toHaveValue(new RegExp(name.replace(/[+]/g, '\\+')))
    await expect(page.locator('#message')).toHaveValue(/kisaran anggaran/)
    await page.goto('/paket-website')
  }
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollbarWidth)).toBe('none')
  await page.mouse.wheel(0, 700)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.locator('.website-packages .package-card')).toHaveCount(6)
  const projects = page.locator('.homepage-projects .project-card')
  await expect(projects).toHaveCount(8)
  for (const card of await projects.all()) {
    await expect(card.getByRole('link', { name: 'Lihat project', exact: true })).toHaveAttribute('href', /^\/portofolio\/.+/)
    await expect(card.getByRole('link', { name: /Buka website/ })).toHaveAttribute('href', /^https:\/\//)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false)
  await expect(page.getByRole('navigation', { name: 'Layanan footer' }).getByRole('link', { name: 'Fotografi Wedding & Wisuda' })).toHaveAttribute('href', '/layanan/photography')
})

test('CMS scope updates public cards while internal prices stay private', async ({ page, context }) => {
  const base = process.env.TEST_BASE_URL || 'http://localhost:3000'
  await context.setExtraHTTPHeaders({ Origin: process.env.TEST_ORIGIN || base })
  const login = await page.request.post('/api/users/login', { data: { email: process.env.BOOTSTRAP_ADMIN_EMAIL, password: process.env.BOOTSTRAP_ADMIN_PASSWORD } })
  expect(login.status()).toBe(200)
  const current = await (await page.request.get('/api/globals/site-settings')).json()
  const original = current.websitePackages
  await page.goto('/paket-website')
  await expect(page.locator('.package-card strong').first()).toHaveText('Sesuai budget Anda')
  const modified = original.map((plan: { slug: string; price: number }) => plan.slug === 'landing-page' ? { ...plan, price: 5050000, features: [{ item: 'Rincian uji cakupan CMS' }] } : plan)
  try {
    const save = await page.request.patch('/api/globals/site-settings', { data: { websitePackages: modified, revision: current.revision } })
    expect(save.status()).toBe(200)
    await page.goto('/paket-website')
    await expect(page.locator('.package-card strong').first()).toHaveText('Sesuai budget Anda')
    await expect(page.locator('.package-card').first()).not.toContainText('5.050.000')
    await expect(page.locator('.package-card').first()).toContainText('Rincian uji cakupan CMS')
  } finally {
    const latest = await (await page.request.get('/api/globals/site-settings')).json()
    expect((await page.request.patch('/api/globals/site-settings', { data: { websitePackages: original, revision: latest.revision } })).status()).toBe(200)
    await page.goto('/paket-website')
    await expect(page.locator('.package-card strong').first()).toHaveText('Sesuai budget Anda')
  }
})
