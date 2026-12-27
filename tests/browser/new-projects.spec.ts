import { test, expect } from '@playwright/test'
import projects from '../../src/shared/data/website-projects.json' with { type: 'json' }
import { translate } from '../../src/shared/i18n'
import { mkdir } from 'node:fs/promises'

for (const width of [1440, 390]) {
  for (const project of projects) {
    test(`${project.slug}: detail, mockups and gallery at ${width}px`, async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', error => errors.push(error.message))
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const response = await page.goto(`/portofolio/${project.slug}`)
      expect(response?.status()).toBe(200)
      await expect(page.locator('h1')).toHaveText(project.title)
      const mockups = page.getByRole('region', { name: project.title }).locator('figure')
      const cover = new RegExp(`${project.slug}-${project.screens[0].name}`)
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', new RegExp(`/portofolio/${project.slug}$`))
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', cover)
      const websiteLink = page.getByRole('link', { name: 'Kunjungi website', exact: true })
      if (project.externalLink) await expect(websiteLink).toHaveAttribute('href', project.externalLink)
      else await expect(websiteLink).toHaveCount(0)
      await expect(page.locator('.detail-body')).toContainText(project.results)
      await expect(mockups.locator('img').first()).toHaveAttribute('src', cover)
      const mobile = project.screens.find(screen => 'mobile' in screen && screen.mobile)
      if (mobile) await expect(mockups.locator('img').nth(1)).toHaveAttribute('src', new RegExp(`${project.slug}-${mobile.name}`))
      else await expect(mockups.locator('img')).toHaveCount(1)
      const gallery = page.locator('.gallery-grid figure')
      await expect(gallery).toHaveCount(project.screens.length)
      for (const [index, screen] of project.screens.entries()) {
        await expect(gallery.nth(index).locator('figcaption')).toHaveText(screen.caption)
        await gallery.nth(index).scrollIntoViewIfNeeded()
        await expect.poll(() => gallery.nth(index).locator('img').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
      }
      await page.getByRole('link', { name: /^Perbesar gambar 1:/ }).click()
      const dialog = page.getByRole('dialog')
      await expect(dialog).toBeVisible()
      await expect.poll(() => dialog.locator('img').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
      await expect(dialog.locator('.gallery-controls p')).toContainText(`1 / ${project.screens.length}`)
      await page.keyboard.press('ArrowLeft')
      await expect(dialog.locator('.gallery-controls p')).toContainText(`${project.screens.length} / ${project.screens.length}`)
      await page.keyboard.press('ArrowRight')
      await expect(dialog.locator('.gallery-controls p')).toContainText(`1 / ${project.screens.length}`)
      await page.keyboard.press('Escape')
      await expect(dialog).not.toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await mkdir('.local/new-project-review', { recursive: true })
      await mockups.scrollIntoViewIfNeeded()
      await page.screenshot({ path: `.local/new-project-review/${project.slug}-${width}.png` })
      expect(errors).toEqual([])
    })
  }
}

test('all projects appear in the listing, latest work, English pages and sitemap', async ({ page, request }) => {
  test.setTimeout(180000)
  await page.goto('/portofolio')
  for (const project of projects) await expect(page.locator('.project-card').filter({ has: page.getByRole('heading', { name: project.title, exact: true }) })).toHaveCount(1)
  const projectCount = await page.locator('.project-card').count()
  await page.getByRole('button', { name: 'Website Komunitas', exact: true }).click()
  await expect(page.locator('.project-card')).toHaveCount(2)
  await page.getByRole('button', { name: 'Semua', exact: true }).click()
  await expect(page.locator('.project-card')).toHaveCount(projectCount)
  await page.goto('/')
  for (const project of projects) await expect(page.locator('.homepage-projects').getByRole('heading', { name: project.title, exact: true })).toHaveCount(1)
  for (const project of projects) {
    expect((await page.goto(`/en/portofolio/${project.slug}`))?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveText(translate(project.title, 'en'))
    await expect(page.getByRole('region', { name: translate(project.title, 'en') })).toContainText(translate(project.excerpt, 'en'))
    await expect(page.locator('.detail-body')).toContainText(translate(project.results, 'en'))
  }
  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.ok()).toBe(true)
  const xml = await sitemap.text()
  for (const project of projects) {
    expect(xml).toContain(`/portofolio/${project.slug}</loc>`)
    expect(xml).toContain(`/en/portofolio/${project.slug}</loc>`)
  }
})
