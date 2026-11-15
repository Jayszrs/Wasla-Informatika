import type { Page, Locator } from '@playwright/test'

export async function scrollOverDevice(page: Page, host: Locator, distance = 180) {
  const bounds = await host.boundingBox()
  if (!bounds) throw Error('Device bounds unavailable for touch scrolling')
  const session = await page.context().newCDPSession(page)
  const x = bounds.x + bounds.width / 2, y = bounds.y + bounds.height / 2
  try {
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    for (let step = 1; step <= 12; step++) await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - distance * step / 12 }] })
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  } finally { await session.detach() }
}
