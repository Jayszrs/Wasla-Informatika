import 'dotenv/config'
import { test, expect } from '@playwright/test'

test('service packages show public entry prices and reach the correct consultation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/paket-website')
  const cards = page.locator('.package-card')
  await expect(cards).toHaveCount(7)
  await expect(cards.locator('strong')).toHaveText(['Mulai dari Rp50.000', 'Sesuai budget Anda', 'Sesuai budget Anda', 'Rp5.000', 'Sesuai budget Anda', 'Sesuai budget Anda', 'Sesuai budget Anda'])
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
  await page.getByRole('tab', { name: 'Undangan digital', exact: true }).click()
  await page.getByRole('link', { name: 'Konsultasi paket Undangan Digital', exact: true }).click()
  await expect(page.locator('#service')).toHaveValue('Website Development')
  await expect(page.locator('#message')).toHaveValue(/Undangan Digital/)
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollbarWidth)).toBe('none')
  await page.mouse.wheel(0, 700)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.locator('.website-packages .package-card')).toHaveCount(7)
  const kiyometa = page.locator('.homepage-projects .project-card').filter({ has: page.getByRole('heading', { name: 'Kiyometa', exact: true }) })
  await expect(kiyometa.getByRole('link', { name: 'Lihat project', exact: true })).toHaveAttribute('href', '/portofolio/kiyometa')
  await expect(kiyometa.getByRole('link', { name: /Buka website/ })).toHaveAttribute('href', 'https://kiyometa.rf.gd/')
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false)
  await expect(page.locator('.website-packages')).toContainText('Website mulai Rp50.000. Undangan digital Rp5.000.')
})

test('CMS scope and public prices update their cards while internal prices stay private', async ({ page, context }) => {
  const base = process.env.TEST_BASE_URL || 'http://localhost:3000'
  await context.setExtraHTTPHeaders({ Origin: process.env.TEST_ORIGIN || base })
  const login = await page.request.post('/api/users/login', { data: { email: process.env.BOOTSTRAP_ADMIN_EMAIL, password: process.env.BOOTSTRAP_ADMIN_PASSWORD } })
  expect(login.status()).toBe(200)
  const current = await (await page.request.get('/api/globals/site-settings')).json()
  const original = current.websitePackages
  await page.goto('/paket-website')
  await expect(page.locator('.package-card strong').first()).toHaveText('Mulai dari Rp50.000')
  const modified = original.map((plan: { slug: string; price: number }) => plan.slug === 'landing-page' ? { ...plan, price: 55000, features: [{ item: 'Rincian uji cakupan CMS' }] } : plan.slug === 'web-application' ? { ...plan, price: 8300000 } : plan)
  try {
    const save = await page.request.patch('/api/globals/site-settings', { data: { websitePackages: modified, revision: current.revision } })
    expect(save.status()).toBe(200)
    await page.goto('/paket-website')
    await expect(page.locator('.package-card strong').first()).toHaveText('Mulai dari Rp55.000')
    await expect(page.locator('[data-package-slug="web-application"]')).not.toContainText('8.300.000')
    await expect(page.locator('.package-card').first()).toContainText('Rincian uji cakupan CMS')
  } finally {
    const latest = await (await page.request.get('/api/globals/site-settings')).json()
    expect((await page.request.patch('/api/globals/site-settings', { data: { websitePackages: original, revision: latest.revision } })).status()).toBe(200)
    await page.goto('/paket-website')
    await expect(page.locator('.package-card strong').first()).toHaveText('Mulai dari Rp50.000')
  }
})
