import { expect, type Page } from '@playwright/test'

export async function dismissDailyOffer(page: Page) {
  const close = page.getByRole('button', { name: /^(Tutup penawaran|Close offer)$/ })
  await close.waitFor({ state: 'visible', timeout: 3000 }).catch(() => {})
  if (await close.isVisible()) await close.click()
}

export async function dismissIntroduction(page: Page) {
  if (['/', '/en'].includes(new URL(page.url()).pathname)) await dismissDailyOffer(page)
  const skip = page.getByRole('button', { name: /^(Lewati intro|Skip intro)$/ })
  // The dialog opens in an effect, after the server-rendered page is visible.
  await skip.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {})
  if (await skip.isVisible()) await skip.click()
  await expect(page.getByRole('dialog', { name: /^(Sekilas tentang Wasla\.|A glimpse of Wasla\.)$/ })).not.toBeVisible()
}
