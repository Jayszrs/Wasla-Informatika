import { expect, test } from '@playwright/test'

test('homepage displays only the responsive poster, opens once per session, and reaches Pak Amat', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await page.goto('/')
  const offer = page.locator('dialog[data-offer]')
  await expect(offer).toBeVisible()
  const offerId = await offer.getAttribute('data-offer')
  const artwork = offer.locator('img[class*="artwork"]')
  await expect(artwork).toBeVisible()
  for (const [viewport, variant, ratio] of [
    [{ width: 360, height: 640 }, '', 4 / 5],
    [{ width: 1440, height: 760 }, '-landscape', 16 / 9],
  ] as const) {
    await page.setViewportSize(viewport)
    await expect.poll(() => artwork.evaluate((image: HTMLImageElement) => image.currentSrc))
      .toMatch(new RegExp(`/daily-offer-${offerId}${variant}\\.webp$`))
    await expect.poll(() => artwork.evaluate((image: HTMLImageElement) => image.naturalWidth / image.naturalHeight)).toBeCloseTo(ratio, 2)
    const posterBounds = (await artwork.boundingBox())!
    const dialogBounds = (await offer.boundingBox())!
    expect(posterBounds.width).toBeCloseTo(dialogBounds.width)
    expect(posterBounds.height).toBeCloseTo(dialogBounds.height)
    expect(await offer.evaluate(dialog => dialog.scrollHeight <= dialog.clientHeight)).toBe(true)
  }
  const contact = offer.getByRole('link', { name: 'Konsultasi dengan Pak Amat' })
  await expect(contact).toBeInViewport()
  const offerLink = await contact.getAttribute('href')
  expect(offerLink).toMatch(/^https:\/\/wa\.me\/\d+\?text=/)
  await page.keyboard.press('Escape')
  await expect(offer).toBeHidden()
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')

  await page.reload()
  await expect(page.getByRole('group', { name: 'Daftar instansi rekan' })).toBeVisible()
  expect(await page.evaluate(() => sessionStorage.getItem('wasla:daily-offer:seen'))).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  await expect(offer).toBeHidden()
  const rail = page.getByRole('group', { name: 'Daftar instansi rekan' })
  await expect(rail.locator('..').getByRole('button')).toHaveCount(0)

  await page.goto('/portofolio/mahameru-baja-indonesia')
  const hero = page.locator('section').filter({ has: page.getByRole('heading', { level: 1 }) }).first()
  const backdrop = hero.locator('div[class*="backdrop"] img')
  await expect.poll(() => backdrop.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
  expect(await backdrop.getAttribute('src')).toContain('mahameru')

  const launcher = page.locator('button[aria-controls="wasla-support"]')
  await expect(launcher).toHaveCount(1)
  await launcher.click()
  await page.getByRole('button', { name: 'Hubungi tim Wasla' }).click()
  const handoff = await page.getByRole('link', { name: /Pak Amat/ }).getAttribute('href')
  expect(offerLink?.split('?')[0]).toBe(handoff)
})
