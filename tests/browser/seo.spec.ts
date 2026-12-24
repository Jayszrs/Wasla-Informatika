import { test, expect } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { dismissIntroduction } from './helpers/introduction'

test.use({ storageState: process.env.TEST_STORAGE_STATE })

test('search crawlers receive canonical metadata, visible local content, and structured data', async ({ browser }) => {
  const context = await browser.newContext({ baseURL: test.info().project.use.baseURL, javaScriptEnabled: false, storageState: process.env.TEST_STORAGE_STATE })
  const page = await context.newPage()
  try {
    for (const [path, title, type] of [
      ['/', 'Wasla Informatika \\| Jasa Pembuatan Website untuk Bisnis', 'Organization'],
      ['/layanan/website-development', 'Jasa Pembuatan Website di Jabodetabek', 'Service'],
      ['/layanan/it-consultation', 'Jasa IT Consultant di Jabodetabek', 'Service'],
      ['/layanan/custom-software', 'Jasa Pembuatan Software Custom di Jabodetabek', 'Service'],
      ['/cara-membuat-website', 'Cara Membuat Website untuk Bisnis', 'TechArticle'],
    ]) {
      expect((await page.goto(path))?.status(), path).toBe(200)
      await expect(page).toHaveTitle(new RegExp(title))
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
      expect(new URL(canonical!).pathname).toBe(path)
      expect(new URL(canonical!).search).toBe('')
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /website|teknologi|software/i)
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
        await expect(page).toHaveTitle('Wasla Informatika | Jasa Pembuatan Website untuk Bisnis')
        await expect(page.locator('h1')).toHaveText('Jasa Pembuatan Website untuk Bisnis')
        await expect(page.locator('.home-service-intro')).toContainText('website dengan CMS')
        const webpage = nodes.find(node => node['@type'] === 'WebPage')
        const service = nodes.find(node => node['@type'] === 'Service')
        expect(webpage.mainEntity['@id']).toBe(service['@id'])
        expect(service.provider['@id']).toBe(organization['@id'])
        expect(nodes.some(node => node['@type'] === 'Service' && node.serviceType === 'Jasa Pembuatan Software')).toBe(true)
      }
      if (path === '/layanan/custom-software') {
        await expect(page.locator('main')).toContainText('Apa yang perlu disiapkan sebelum membuat software?')
        await expect(page.locator('main')).toContainText('Berapa biaya dan waktu pembuatan software?')
        await expect(page.locator('main a[href="/portofolio/dh-operation-command-center"]')).toHaveCount(1)
        expect(nodes.some(node => node['@type'] === 'Service' && node.serviceType === 'Jasa Pembuatan Software')).toBe(true)
      }
    }
  } finally { await context.close() }
})

test('sitemap, crawler rules, and stable branded icons are accessible', async ({ request, page }) => {
  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.status()).toBe(200)
  const xml = await sitemap.text()
  for (const path of ['/cara-membuat-website', '/layanan/website-development', '/layanan/it-consultation', '/layanan/custom-software', '/en/layanan/custom-software']) expect(xml).toContain(`${path}</loc>`)
  for (const path of ['/jasa-pembuatan-website-bekasi', '/layanan/network-cyber-security', '/tentang-kami/subandri']) {
    expect(xml).toContain(`${path}</loc>`)
    expect(xml).toContain(`/en${path}</loc>`)
  }
  for (const path of ['/jasa-pembuatan-website-jakarta', '/jasa-pembuatan-sistem-bekasi', '/jasa-pembuatan-sistem-jakarta']) {
    expect(xml).toContain(`${path}</loc>`)
    expect(xml).toContain(`/en${path}</loc>`)
  }
  expect(xml).not.toMatch(/\/admin|\/preview/)
  expect(xml).toContain('hreflang="x-default"')
  const english = await page.goto('/en')
  expect(english?.status()).toBe(200)
  expect(new URL((await page.locator('link[rel="canonical"]').getAttribute('href'))!).pathname).toBe('/en')
  expect(new URL((await page.locator('link[rel="alternate"][hreflang="id-ID"]').getAttribute('href'))!).pathname).toBe('/')
  expect(new URL((await page.locator('link[rel="alternate"][hreflang="en-US"]').getAttribute('href'))!).pathname).toBe('/en')
  expect(xml).toContain('/film/belajar-it-dari-dasar</loc>')
  expect(xml).toContain('/videos/hero-motion-icons-learning.mp4</video:content_loc>')
  const alias = await request.get('/site.map', { maxRedirects: 0 })
  expect(alias.status()).toBe(301)
  expect(alias.headers().location).toBe('/sitemap.xml')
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

test('Bekasi landing page exposes local examples and metadata in rendered HTML', async ({ browser }) => {
  const context = await browser.newContext({ baseURL: test.info().project.use.baseURL, javaScriptEnabled: false })
  try {
    const page = await context.newPage()
    for (const [prefix, heading] of [['', 'Jasa Pembuatan Website Bekasi'], ['/en', 'Website Development in Bekasi']]) {
      const path = `${prefix}/jasa-pembuatan-website-bekasi`
      expect((await page.goto(path))?.status()).toBe(200)
      await expect(page.locator('h1')).toHaveText(heading)
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${path}$`))
      await expect(page.locator('link[hreflang="en-US"]')).toHaveAttribute('href', /\/en\/jasa-pembuatan-website-bekasi$/)
      await expect(page.locator(`main a[href="${prefix}/portofolio/sit-permata-hati-bekasi"]`)).toBeVisible()
      const pricing = page.locator('main section').filter({
        has: page.getByRole('heading', { name: prefix ? 'Website development pricing' : 'Harga pembuatan website', exact: true }),
      })
      await expect(pricing.locator('dd').first()).toHaveText(prefix ? 'Tailored to your budget' : 'Sesuai budget Anda')
      await expect(pricing.locator(`a[href="${prefix}/paket-website"]`)).toBeVisible()
      const graphs = await page.locator('script[type="application/ld+json"]').allTextContents()
      const service = graphs.flatMap(text => JSON.parse(text)['@graph'] || []).find(node => node['@type'] === 'Service')
      expect(service.areaServed.map((area: { name: string }) => area.name)).toEqual(['Kota Bekasi', 'Kabupaten Bekasi'])
      await page.goto(`${prefix}/portofolio/sit-permata-hati-bekasi`)
      await expect(page.locator(`main a[href="${path}"]`)).toBeVisible()
    }
  } finally { await context.close() }
})

test('cyber security consultation, portfolio and profile link to the published offer', async ({ page }) => {
  await page.goto('/layanan/network-cyber-security')
  await dismissIntroduction(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Jasa Network & Cyber Security')
  await expect(page.locator('.detail-body')).toContainText('Firewall, VPN, dan kontrol akses')
  await page.locator('.page-intro').getByRole('link', { name: 'Diskusikan kebutuhan', exact: true }).click()
  await expect(page.locator('#service')).toHaveValue('Network & Cyber Security')
  await page.goto('/portofolio')
  await dismissIntroduction(page)
  await page.getByRole('link', { name: 'Lihat pengalaman & kontak' }).click()
  await expect(page).toHaveURL(/\/tentang-kami\/subandri$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Subandri')
  await expect(page.locator('main')).toContainText('CCNA Security, NSE 1, NSE 2, dan CSA')
  await expect(page.getByRole('link', { name: 'Lihat layanan Network & Cyber Security' })).toHaveAttribute('href', '/layanan/network-cyber-security')
})

test('homepage brand and service remain clear on mobile, desktop, and English pages', async ({ page }) => {
  await mkdir('.local/seo-review', { recursive: true })
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const logo = page.locator('.brand img')
    await expect(logo).toBeVisible()
    await expect(page.locator('.brand')).toHaveAccessibleName('Wasla Informatika, beranda')
    expect(await logo.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
    await expect(logo).toHaveCSS('filter', 'none')
    await page.screenshot({ path: `.local/seo-review/home-brand-${width}.png` })
    await page.evaluate(() => window.scrollTo(0, 1000))
    await expect(page.locator('.site-header')).toHaveClass(/header-scrolled/)
    await expect(logo).toHaveCSS('filter', 'none')
  }
  await page.goto('/en')
  await expect(page).toHaveTitle('Wasla Informatika | Web Development & IT Education')
  await expect(page.locator('h1')).toHaveText('Wasla Informatika · Web development and IT education')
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
  await page.locator('.page-intro').getByRole('link', { name: 'Diskusikan kebutuhan', exact: true }).click()
  await expect(page.locator('#service')).toHaveValue('Website Development')
  await page.goto('/layanan/it-consultation')
  await dismissIntroduction(page)
  await page.locator('.page-intro').getByRole('link', { name: 'Diskusikan kebutuhan', exact: true }).click()
  await expect(page.locator('#service')).toHaveValue('IT Consultation')
  await page.goto('/insights')
  await dismissIntroduction(page)
  await page.getByRole('link', { name: 'Baca cara membuat website', exact: true }).click()
  await expect(page).toHaveURL(/\/cara-membuat-website$/)
  expect(errors).toEqual([])
})

test('software service is readable, translated, and leads to the software consultation', async ({ page }) => {
  await mkdir('.local/seo-review', { recursive: true })
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/layanan/custom-software')
    await dismissIntroduction(page)
    await expect(page.locator('h1')).toHaveText('Jasa Pembuatan Software Custom di Jabodetabek')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({ path: `.local/seo-review/software-${width}.png` })
  }
  await page.goto('/en/layanan/custom-software')
  await dismissIntroduction(page)
  await expect(page.locator('h1')).toHaveText('Custom Software Development in Greater Jakarta')
  await expect(page.locator('main')).toContainText('What should you prepare before building software?')
  await expect(page.locator('main')).toContainText('How much does software development cost and how long does it take?')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/en\/layanan\/custom-software$/)
  await expect(page.locator('link[hreflang="id-ID"]')).toHaveAttribute('href', /\/layanan\/custom-software$/)
  await expect(page.locator('main a[href="/en/layanan/website-development"]')).toHaveCount(1)
  await page.locator('.page-intro .button').click()
  await expect(page.locator('#service')).toHaveValue('Custom Software')
})
