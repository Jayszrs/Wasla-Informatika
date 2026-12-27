import { expect, test } from '@playwright/test'
import { dismissDailyOffer, dismissIntroduction } from './helpers/introduction'
import { heroFilms, heroPlaybackAsset } from '../../src/shared/hero-films'

test('Ahmad, Subandri and Marhakim share a branch above Bayu on both pages', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  for (const path of ['/', '/tentang-kami']) {
    await page.goto(path)
    await dismissIntroduction(page)
    const chart = page.getByRole('list', { name: 'Struktur organisasi Wasla' })
    const leader = chart.locator(':scope > li')
    const deputy = chart.locator(':scope > li > div > ul > li')
    const members = chart.locator(':scope > li > div > ul > li > div > ul > li')
    await expect(leader).toHaveCount(1)
    await expect(leader.locator('a strong').nth(0)).toHaveText('Ahmad Suroso')
    await expect(leader.locator('a strong').nth(1)).toHaveText('Subandri')
    await expect(leader.locator('a strong').nth(2)).toHaveText('Marhakim')
    await expect(deputy).toHaveCount(1)
    await expect(deputy.locator('a strong').first()).toHaveText('Bayu Saputra')
    await expect(members.locator('a strong')).toHaveText([
      'Jaelani Surya Saputra', 'Al Hafiz Taufikur Rohman', 'Muhammad Lakchamana', 'Adelya Amanda',
      'Sandi Sanjaya', 'Riski Al Hadian Wijaya',
      'Muhammad Faiz Satrio Adhi',
      'Difa Alfaruq',
    ])
    const cards = await chart.getByRole('link').evaluateAll(elements => elements.map(element => element.getBoundingClientRect().toJSON()))
    expect(cards[0].top).toBe(cards[1].top)
    expect(cards[1].left).toBeGreaterThanOrEqual(cards[0].right)
    expect(cards[2].top).toBe(cards[0].top)
    expect(cards[2].left).toBeGreaterThanOrEqual(cards[1].right)
    expect(cards[2].bottom).toBeLessThan(cards[3].top)
    expect(cards[3].bottom).toBeLessThan(cards[4].top)
    for (const card of cards.slice(4)) expect(Math.abs(card.top - cards[4].top)).toBeLessThan(1)
    for (let index = 5; index < cards.length; index++) expect(cards[index].left).toBeGreaterThanOrEqual(cards[index - 1].right)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
  }
})

test('portrait films use a vertical loop on mobile and leave a poster for reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/tentang-kami/marhakim')
  const video = page.locator('main video')
  await expect(video).toHaveAttribute('src', /^\/videos\/team\/marhakim-mobile\.mp4\?v=/)
  await expect.poll(() => video.evaluate(element => (element as HTMLVideoElement).currentTime)).toBeGreaterThan(0)
  await expect.poll(() => video.evaluate(element => (element as HTMLVideoElement).videoWidth)).toBe(900)
  await expect(video).toHaveCSS('object-fit', 'contain')
  const [stage, heading] = await Promise.all([page.locator('[data-portrait-stage]').boundingBox(), page.locator('main h1').boundingBox()])
  expect(stage!.y + stage!.height).toBeLessThanOrEqual(heading!.y)
  await page.getByRole('button', { name: 'Jeda video potret' }).click()
  await expect.poll(() => video.evaluate(element => (element as HTMLVideoElement).paused)).toBe(true)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/en/tentang-kami/subandri')
  await expect(page.locator('main picture img')).toBeVisible()
  await expect(page.locator('main video')).not.toHaveAttribute('src', /\.mp4$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Subandri')
})

test('detail covers and social previews use each project’s own image', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  for (const [path, screen] of [
    ['penggajian-wasla', 'penggajian-wasla-admin-dashboard'],
    ['mahameru-baja-indonesia', 'mahameru-baja-indonesia-beranda'],
  ]) {
    await page.goto('/portofolio/' + path)
    const hero = page.getByRole('region', { name: path === 'penggajian-wasla' ? 'Sistem Penggajian Wasla' : 'Mahameru Baja Indonesia' })
    const image = hero.getByRole('img').first()
    await expect(image).toHaveAttribute('src', new RegExp(screen))
    await expect.poll(() => image.evaluate(element => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
    await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute('content', new RegExp(screen))
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(361)
  }
})

test('phone layout keeps team members accessible without horizontal scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/tentang-kami')
  await dismissIntroduction(page)
  const chart = page.getByRole('list', { name: 'Struktur organisasi Wasla' })
  const members = chart.locator(':scope > li > div > ul > li > div > ul > li')
  const adelya = members.getByRole('link', { name: /Adelya Amanda/ })
  await expect(adelya).toHaveAttribute('href', '/tentang-kami/adelya-amanda')
  for (const [name, slug, role] of [
    ['Sandi Sanjaya', 'sandi-sanjaya', 'Network & Cybersecurity Engineer'],
    ['Riski Al Hadian Wijaya', 'riski-al-hadian-wijaya', 'Network & Cybersecurity Engineer'],
    ['Muhammad Faiz Satrio Adhi', 'muhammad-faiz-satrio-adhi', 'Full Stack Engineer'],
    ['Difa Alfaruq', 'difa-alfaruq', 'UI/UX Specialist'],
  ]) {
    const card = members.getByRole('link', { name: new RegExp(name) })
    await expect(card).toHaveAttribute('href', `/tentang-kami/${slug}`)
    await expect(card).toContainText(role)
    const portrait = card.locator('img')
    await portrait.scrollIntoViewIfNeeded()
    await expect(portrait).toHaveAttribute('src', new RegExp(`${slug}-cutout\\.webp`))
    await expect.poll(() => portrait.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  }
  const difa = page.locator('#tim-wasla article').filter({ has: page.getByRole('heading', { name: 'Difa Alfaruq' }) })
  await expect(difa.getByRole('link')).toHaveAttribute('href', '/tentang-kami/difa-alfaruq')
  await expect(difa.getByRole('link').locator('svg')).toHaveCount(0)
  await expect(difa.getByText('Figma', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
  await adelya.click()
  await expect(page.getByRole('heading', { name: 'Adelya Amanda' })).toBeVisible()
})

test('network engineer profiles show the role toolkit on mobile in both languages', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const slug of ['sandi-sanjaya', 'riski-al-hadian-wijaya']) {
    await page.goto(`/tentang-kami/${slug}`)
    const toolkit = page.getByRole('region', { name: 'Teknologi dan tools untuk peran ini' })
    await expect(toolkit.getByRole('heading', { level: 3 })).toHaveCount(6)
    for (const tool of ['Linux', 'Ubuntu Server', 'Kali Linux', 'MikroTik RouterOS', 'Wireshark', 'WireGuard', 'Zabbix', 'Suricata']) {
      await expect(toolkit.getByText(tool, { exact: true })).toBeVisible()
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
  }

  await page.goto('/en/tentang-kami/riski-al-hadian-wijaya')
  const toolkit = page.getByRole('region', { name: 'Technologies and tools for this role' })
  await expect(toolkit.getByRole('heading', { name: 'Network diagnostics' })).toBeVisible()
  await expect(toolkit.getByText('Kali Linux', { exact: true })).toBeVisible()
})

test('About links to the community projects and loads the new network logos', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/tentang-kami')
  await dismissIntroduction(page)
  const partners = page.getByRole('group', { name: 'Daftar instansi rekan' })
  for (const slug of ['rw-007-cimuning', 'rw-024-cimuning', 'danau-cipeucang']) {
    await expect(partners.getByRole('link').and(page.locator(`a[href="/portofolio/${slug}"]`))).toHaveCount(1)
  }
  const service = page.locator('#layanan article').filter({ has: page.getByRole('heading', { name: 'Website Development', exact: true }) })
  await expect(service.locator('h3 svg')).toHaveCount(0)
  const ubuntu = page.getByRole('link', { name: 'Kenali Ubuntu Server' })
  await ubuntu.scrollIntoViewIfNeeded()
  await expect.poll(() => ubuntu.locator('img').evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  await service.locator('p').click()
  await expect(page).toHaveURL(/\/layanan\/website-development$/)
})

test('team members play distinct profile films on desktop and mobile', async ({ page }) => {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    await page.setViewportSize({ width, height })
    const mobile = width < 800
    for (const slug of ['sandi-sanjaya', 'riski-al-hadian-wijaya', 'muhammad-faiz-satrio-adhi', 'difa-alfaruq']) {
      await page.goto(`/tentang-kami/${slug}`)
      const video = page.locator('main video')
      await expect(video).toHaveAttribute('src', new RegExp(`/team/${slug}${mobile ? '-mobile' : ''}\\.mp4`))
      await expect.poll(() => video.evaluate(element => (element as HTMLVideoElement).videoWidth)).toBe(mobile ? 900 : 1440)
      await expect.poll(() => video.evaluate(element => (element as HTMLVideoElement).currentTime)).toBeGreaterThan(0)
      if (slug === 'difa-alfaruq') await expect(page.getByText('Figma', { exact: true })).toBeVisible()
      if (slug === 'muhammad-faiz-satrio-adhi') await expect(page.getByText('Rust', { exact: true })).toBeVisible()
    }
  }
})

test('hero plays the films with their original scene text and simplified controls', async ({ page }) => {
  const promos = ['wasla-website-50rb', 'wasla-katalog-produk', 'wasla-undangan-5rb']
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await dismissDailyOffer(page)
    const film = page.locator('main video').first()
    const hero = page.getByRole('region', { name: 'Sorotan Wasla' })
    await expect(hero.locator('[data-hero-caption]')).toHaveCount(0)
    await expect(hero.getByRole('button', { name: /^(Video promosi|Kembali ke sorotan)$/ })).toHaveCount(0)
    await expect(film).toBeVisible()
    const bounds = (await film.boundingBox())!
    expect(bounds.x).toBe(0)
    expect(bounds.y).toBe(0)
    expect(bounds.width).toBe(width)
    expect(bounds.height).toBeGreaterThanOrEqual(height)
    await expect(film).toHaveCSS('object-fit', 'cover')
    expect(await film.evaluate(v => (v as HTMLVideoElement).controls)).toBe(false)
    await expect.poll(() => film.evaluate(v => (v as HTMLVideoElement).currentTime)).toBeGreaterThan(0)
    expect(await film.evaluate(v => (v as HTMLVideoElement).muted)).toBe(true)
    await expect(film).toHaveAttribute('src', heroPlaybackAsset(width <= 730 ? heroFilms.film.mobileSource : heroFilms.film.source))
    await expect.poll(() => film.evaluate(v => (v as HTMLVideoElement).videoWidth)).toBe(width <= 730 ? 1080 : 1920)
    const controls = page.getByRole('group', { name: 'Pilih slide' })
    const sound = controls.getByRole('button', { name: 'Nyalakan suara' })
    await expect(sound).toBeVisible()
    const hitArea = (await sound.boundingBox())!
    const language = (await page.locator('.language-menu summary').boundingBox())!
    expect(hitArea.width).toBeLessThanOrEqual(44)
    expect(hitArea.x + hitArea.width <= language.x || hitArea.y >= language.y + language.height).toBe(true)
    await sound.click()
    await expect.poll(() => film.evaluate(v => (v as HTMLVideoElement).muted)).toBe(false)
    const next = controls.getByRole('button', { name: 'Slide berikutnya' })
    const previous = controls.getByRole('button', { name: 'Slide sebelumnya' })
    const promoSource = (slug: string) => heroPlaybackAsset(`/videos/${slug}${width <= 730 ? '-vertikal' : ''}.mp4`)
    await next.click()
    await expect(film).toHaveAttribute('src', promoSource(promos[0]))
    await controls.getByRole('button', { name: 'Jeda video', exact: true }).click()
    await expect.poll(() => film.evaluate(v => (v as HTMLVideoElement).paused)).toBe(true)
    await controls.getByRole('button', { name: 'Putar video', exact: true }).click()
    await expect.poll(() => film.evaluate(v => (v as HTMLVideoElement).paused)).toBe(false)
    await previous.click()
    await expect(film).toHaveAttribute('src', heroPlaybackAsset(width <= 730 ? heroFilms.film.mobileSource : heroFilms.film.source))
    await expect.poll(() => film.evaluate(v => (v as HTMLVideoElement).duration)).toBeGreaterThan(0)
    await film.evaluate((v: HTMLVideoElement) => { v.currentTime = v.duration - 0.15 })
    for (const slug of promos) {
      await expect(film).toHaveAttribute('src', promoSource(slug))
      await expect(hero.locator('[data-promo-slide]:visible')).toHaveAttribute('data-promo-slide', slug)
      await expect(hero.locator('video')).toHaveCount(1)
      await expect.poll(() => film.evaluate(v => (v as HTMLVideoElement).currentTime)).toBeGreaterThan(0)
      expect(await film.evaluate(v => (v as HTMLVideoElement).videoHeight > (v as HTMLVideoElement).videoWidth)).toBe(width <= 730)
      const promoBounds = (await film.boundingBox())!
      expect(promoBounds).toMatchObject({ x: 0, y: 0, width })
      expect(promoBounds.height).toBeGreaterThanOrEqual(height)
      await expect(film).toHaveCSS('object-fit', 'cover')
      await film.evaluate((v: HTMLVideoElement) => { v.currentTime = v.duration - 0.15 })
    }
    await expect(film).toHaveAttribute('src', heroPlaybackAsset(width <= 730 ? heroFilms.welcome.mobileSource : heroFilms.welcome.source))
    await expect(hero.getByRole('link', { name: 'Tonton film' })).toHaveCount(0)
    await expect.poll(() => film.evaluate(v => (v as HTMLVideoElement).videoWidth)).toBe(width <= 730 ? 1080 : 2560)
    await expect(controls.getByRole('button', { name: 'Kelas IT', exact: true })).toHaveCount(0)
    await controls.getByRole('button', { name: 'Slide berikutnya' }).click()
    await expect(film).toHaveAttribute('src', heroPlaybackAsset(width <= 730 ? heroFilms.learning.mobileSource : heroFilms.learning.source))
    await expect.poll(() => film.evaluate(v => (v as HTMLVideoElement).duration)).toBeCloseTo(60, 0)
    await expect.poll(() => film.evaluate(v => (v as HTMLVideoElement).videoWidth)).toBe(width <= 730 ? 1080 : 2560)
    await expect.poll(() => film.evaluate(v => (v as HTMLVideoElement).currentTime)).toBeGreaterThan(0)
    expect(await film.evaluate(v => (v as HTMLVideoElement).muted)).toBe(false)
    await expect(page.locator('main video')).toHaveCount(1)
    await expect(page.getByRole('button', { name: 'Tanya Nara' })).toBeHidden()
    if (width <= 730) {
      const [picture, heading] = await Promise.all([film.boundingBox(), page.locator('#hero-learning h2').boundingBox()])
      expect(picture!.y + picture!.height).toBeLessThanOrEqual(heading!.y)
    }
    for (const chapter of ['career', 'offer'] as const) {
      if (!(await page.locator(`#hero-${chapter}`).count())) continue
      await controls.getByRole('button', { name: 'Slide berikutnya' }).click()
      const media = heroFilms[chapter]
      await expect(film).toHaveAttribute('src', heroPlaybackAsset(width <= 730 ? media.mobileSource : media.source))
      await expect.poll(() => film.evaluate(v => (v as HTMLVideoElement).currentTime)).toBeGreaterThan(0)
      await expect.poll(() => film.evaluate(v => (v as HTMLVideoElement).videoWidth)).toBe(width <= 730 ? 1080 : 2560)
    }
  }
})
