import { test, expect, type Page, type Locator } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { dismissIntroduction } from './helpers/introduction'
import { scrollOverDevice } from './helpers/touch'

test.beforeAll(() => mkdir('.local/device-hd-review', { recursive: true }).then(() => {}))

async function swipe(page: Page, host: Locator, cancel = false) {
  const bounds = await host.boundingBox()
  if (!bounds) throw Error('Device bounds unavailable')
  const session = await page.context().newCDPSession(page)
  const x = bounds.x + bounds.width * .32, y = bounds.y + bounds.height * .5
  try {
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    for (let step = 1; step <= 12; step++) await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + step * 7, y: y + step * .25 }] })
    await expect(host).toHaveAttribute('data-device-dragging', 'true')
    await session.send('Input.dispatchTouchEvent', { type: cancel ? 'touchCancel' : 'touchEnd', touchPoints: [] })
  } finally { await session.detach() }
  await expect(host).not.toHaveAttribute('data-device-dragging', 'true')
}

for (const width of [390, 1440]) {
  for (const slug of ['dh-operation-command-center', 'surat-pengantar-digital-cimuning']) {
    test(`${slug} has separate HD devices at ${width}px and bounded rotation`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({ baseURL, viewport: { width, height: 900 }, deviceScaleFactor: width === 390 ? 3 : 2, isMobile: width === 390, hasTouch: width === 390, reducedMotion: 'reduce' })
      const page = await context.newPage()
      try {
        await page.goto(`/portofolio/${slug}`)
        await dismissIntroduction(page)
        const host = page.locator('.detail-visual .device3d-stage'), canvas = host.locator('canvas')
        await host.scrollIntoViewIfNeeded()
        await expect(host).toHaveAttribute('data-device-ready', 'true')
        await expect(canvas).toHaveCSS('opacity', '1')
        expect(Number(await canvas.getAttribute('data-device-gap'))).toBeGreaterThan(.15)
        await expect(host.locator('.device-frame').first()).toHaveCSS('visibility', 'hidden')
        const pixels = await canvas.evaluate(element => ({ width: (element as HTMLCanvasElement).width, height: (element as HTMLCanvasElement).height, cssWidth: element.clientWidth, cssHeight: element.clientHeight }))
        expect(pixels.width / pixels.cssWidth).toBeGreaterThan(width === 390 ? 2.8 : 1.8)
        expect(pixels.width * pixels.height).toBeLessThanOrEqual(4_005_000)
        for (const image of await host.locator('.device-frame img').all()) expect(new URL((await image.getAttribute('src'))!, baseURL).searchParams.get('q')).toBe('90')
        await mkdir('.local/device-hd-review', { recursive: true })
        await host.screenshot({ path: `.local/device-hd-review/${slug}-${width}-rest.png` })
        await host.focus()
        for (let step = 0; step < 8; step++) await page.keyboard.press('ArrowLeft')
        await expect(canvas).toHaveAttribute('data-rotation', '-0.110,-0.850')
        await host.screenshot({ path: `.local/device-hd-review/${slug}-${width}-left.png` })
        for (let step = 0; step < 15; step++) await page.keyboard.press('ArrowRight')
        await expect(canvas).toHaveAttribute('data-rotation', '-0.110,0.550')
        await host.screenshot({ path: `.local/device-hd-review/${slug}-${width}-right.png` })
        await page.keyboard.press('Home')
        await expect(canvas).toHaveAttribute('data-rotation', '-0.110,-0.180')
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      } finally { await context.close() }
    })
  }
}

for (const view of ['detail', 'listing', 'home', 'gallery']) {
  test(`real mobile touch rotates ${view}, preserves scrolling, and recovers after cancellation`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, reducedMotion: view === 'detail' ? 'no-preference' : 'reduce' })
    const page = await context.newPage()
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    try {
      const detail = '/portofolio/dh-operation-command-center'
      await page.goto(view === 'home' ? '/' : view === 'listing' ? '/portofolio' : detail)
      await dismissIntroduction(page)
      const host = view === 'home' || view === 'listing' ? page.locator(`a.project-image[href="${detail}"] .device3d-stage`) : view === 'gallery' ? page.locator('.gallery-grid .device3d-stage').first() : page.locator('.detail-visual .device3d-stage')
      await host.scrollIntoViewIfNeeded()
      await expect(host).toHaveAttribute('data-device-ready', 'true')
      await expect(host.locator('canvas')).toHaveCSS('opacity', '1')
      await host.screenshot({ path: `.local/device-hd-review/touch-${view}-start.png` })
      const url = page.url(), before = await host.locator('canvas').getAttribute('data-rotation')
      await swipe(page, host)
      await expect(host.locator('canvas')).not.toHaveAttribute('data-rotation', before!)
      expect(page.url()).toBe(url)
      await expect(page.getByRole('dialog')).not.toBeVisible()
      await swipe(page, host, true)
      await swipe(page, host)
      expect(page.url()).toBe(url)
      await host.screenshot({ path: `.local/device-hd-review/touch-${view}-rotated.png` })
      const oldScroll = await page.evaluate(() => scrollY)
      await scrollOverDevice(page, host)
      await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(oldScroll)
      await expect(host).not.toHaveAttribute('data-device-dragging', 'true')
      await host.scrollIntoViewIfNeeded()
      // Locator.tap waits for a stable target and sends a new touch sequence.
      await host.tap()
      if (view === 'listing' || view === 'home') await expect(page).toHaveURL(new RegExp(`${detail}$`))
      else if (view === 'gallery') await expect(page.getByRole('dialog', { name: 'Galeri project diperbesar' })).toBeVisible()
      expect(errors).toEqual([])
    } finally { await context.close() }
  })
}
