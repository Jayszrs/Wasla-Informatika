import { test, expect, type Page } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

test.use({ storageState: process.env.TEST_STORAGE_STATE })

async function dismissIntroduction(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  const skip = page.getByRole('button', { name: /^(Lewati intro|Skip intro)$/ })
  if (await skip.isVisible()) await skip.click()
}

test('search crawlers receive canonical metadata, visible local content, and structured data', async ({ browser }) => {
  const context = await browser.newContext({ baseURL: test.info().project.use.baseURL, javaScriptEnabled: false, storageState: process.env.TEST_STORAGE_STATE })
  const page = await context.newPage()
  try {
    for (const [path, title, type] of [
      ['/', 'Wasla Informatika \\| Jasa Pembuatan Website di Jabodetabek', 'Organization'],
      ['/layanan/website-development', 'Jasa Pembuatan Website di Jabodetabek', 'Service'],
      ['/layanan/it-consultation', 'Jasa IT Consultant di Jabodetabek', 'Service'],
      ['/cara-membuat-website', 'Cara Membuat Website untuk Bisnis', 'TechArticle'],
    ]) {
      expect((await page.goto(path))?.status(), path).toBe(200)
      await expect(page).toHaveTitle(new RegExp(title))
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
      expect(new URL(canonical!).pathname).toBe(path)
      expect(new URL(canonical!).search).toBe('')
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /website|teknologi/i)
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /index, follow/)
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonical!)
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image')
      expect(await page.locator('h1').count()).toBe(1)
      await expect(page.locator('main')).toContainText('Jakarta')
      await expect(page.locator('main')).toContainText('Bekasi')
      const graphs = await page.locator('script[type="application/ld+json"]').allTextContents()
      const nodes = graphs.flatMap(text => { const data = JSON.parse(text); return data['@graph'] || [data] })
      expect(nodes.some(node => node['@type'] === type), path).toBe(true)
      const organization = nodes.find(node => node['@type'] === 'Organization')
      expect(organization.areaServed.map((area: { name: string }) => area.name)).toEqual(['Jakarta', 'Bogor', 'Depok', 'Tangerang', 'Bekasi'])
      const origin = new URL(canonical!).origin
      expect(organization.logo.url).toBe(`${origin}/icons/icon-512.png`)
      const website = nodes.find(node => node['@type'] === 'WebSite')
      expect(website.name).toBe('Wasla Informatika')
      expect(website.url).toBe(`${origin}/`)
      if (path === '/') {
        await expect(page).toHaveTitle('Wasla Informatika | Jasa Pembuatan Website di Jabodetabek')
        await expect(page.locator('h1')).toHaveText('Jasa Pembuatan Website di Jabodetabek')
        await expect(page.locator('.hero-caption')).toContainText('Wasla Informatika menyediakan jasa pembuatan website di Jabodetabek')
        const webpage = nodes.find(node => node['@type'] === 'WebPage')
        const service = nodes.find(node => node['@type'] === 'Service')
        expect(webpage.mainEntity['@id']).toBe(service['@id'])
        expect(service.provider['@id']).toBe(organization['@id'])
      }
    }
  } finally { await context.close() }
})

test('sitemap, crawler rules, and stable branded icons are accessible', async ({ request, page }) => {
  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.status()).toBe(200)
  const xml = await sitemap.text()
  for (const path of ['/cara-membuat-website', '/layanan/website-development', '/layanan/it-consultation']) expect(xml).toContain(`${path}</loc>`)
  expect(xml).not.toMatch(/\/admin|\/preview/)
  const robots = await request.get('/robots.txt')
  expect(robots.status()).toBe(200)
  expect(await robots.text()).toContain('Allow: /')
  expect(await robots.text()).toContain('Disallow: /admin')
  expect(await robots.text()).toContain('Sitemap: ')
  for (const [path, mime] of [['/favicon.ico', /image\/(x-icon|vnd.microsoft.icon)/], ['/apple-touch-icon.png', /image\/png/], ['/images/brand/favicon-navy.png', /image\/png/]] as const) {
    const response = await request.get(path)
    expect(response.status(), path).toBe(200)
    expect(response.headers()['content-type']).toMatch(mime)
    expect((await response.body()).length).toBeGreaterThan(100)
  }
  const favicon = await (await request.get('/favicon.ico')).body()
  expect(favicon.readUInt16LE(2)).toBe(1)
  expect(favicon.readUInt16LE(4)).toBe(4)
  const og = await request.get('/opengraph-image')
  expect(og.status()).toBe(200)
  expect(og.headers()['content-type']).toContain('image/png')
  await page.goto('/')
  await expect(page.locator('link[rel="icon"][href="/favicon.ico"]')).toHaveCount(1)
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/apple-touch-icon.png')
  const iconLinks = await page.locator('link[rel="icon"]').evaluateAll(links => links.map(link => link.getAttribute('href')!))
  for (const href of iconLinks) {
    expect(href).not.toMatch(/^\/api(?:\/|$)/)
    expect((await request.get(href)).status()).toBe(200)
  }
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/site.webmanifest')
  const manifest = await (await request.get('/site.webmanifest')).json()
  expect(manifest.name).toBe('Wasla Informatika')
  for (const icon of manifest.icons) expect((await request.get(icon.src)).status()).toBe(200)
  const logo = await request.get('/icons/icon-512.png')
  const png = await logo.body()
  expect(png.readUInt32BE(16)).toBe(512)
  expect(png.readUInt32BE(20)).toBe(512)
})

test('homepage brand and service remain clear on mobile, desktop, and English pages', async ({ page }) => {
  await mkdir('.local/seo-review', { recursive: true })
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    await dismissIntroduction(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const logo = page.locator('.brand img')
    await expect(logo).toBeVisible()
    await expect(logo).toHaveAttribute('alt', 'Logo Wasla Informatika')
    expect(await logo.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
    await expect(logo).toHaveCSS('filter', 'none')
    await page.screenshot({ path: `.local/seo-review/home-brand-${width}.png` })
    await page.evaluate(() => window.scrollTo(0, 1000))
    await expect(page.locator('.site-header')).toHaveClass(/header-scrolled/)
    await expect(logo).toHaveCSS('filter', 'none')
  }
  await page.goto('/en')
  await dismissIntroduction(page)
  await expect(page).toHaveTitle('Wasla Informatika | Website Development in Greater Jakarta')
  await expect(page.locator('h1')).toHaveText('Website Development in Greater Jakarta')
  const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
  expect(new URL(canonical!).pathname).toBe('/en')
  const origin = new URL(canonical!).origin
  const graphs = await page.locator('script[type="application/ld+json"]').allTextContents()
  const nodes = graphs.flatMap(text => { const data = JSON.parse(text); return data['@graph'] || [data] })
  expect(nodes.find(node => node['@type'] === 'WebSite').url).toBe(`${origin}/`)
  expect(nodes.find(node => node['@type'] === 'Service').url).toBe(`${origin}/en/layanan/website-development`)
})

test('guide is readable on mobile and its navigation leads to the right service', async ({ page }) => {
  await mkdir('.local/seo-review', { recursive: true })
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/cara-membuat-website')
    await dismissIntroduction(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({ path: `.local/seo-review/guide-${width}.png` })
  }
  await page.getByRole('navigation', { name: 'Isi panduan' }).getByRole('link', { name: 'Domain, hosting, dan akses' }).click()
  await expect(page).toHaveURL(/#domain$/)
  await page.getByRole('link', { name: 'Konsultasikan pembuatan website', exact: true }).click()
  await expect(page).toHaveURL(/\/layanan\/website-development$/)
  await expect(page.locator('h1')).toHaveText('Jasa Pembuatan Website di Jabodetabek')
  await page.getByRole('link', { name: 'Diskusikan kebutuhan', exact: true }).click()
  await expect(page.locator('#service')).toHaveValue('Website Development')
  await page.goto('/layanan/it-consultation')
  await dismissIntroduction(page)
  await page.getByRole('link', { name: 'Diskusikan kebutuhan', exact: true }).click()
  await expect(page.locator('#service')).toHaveValue('IT Consultation')
  await page.goto('/insights')
  await dismissIntroduction(page)
  await page.getByRole('link', { name: 'Baca cara membuat website', exact: true }).click()
  await expect(page).toHaveURL(/\/cara-membuat-website$/)
  expect(errors).toEqual([])
})
