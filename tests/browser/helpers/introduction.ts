import { expect, type Page } from '@playwright/test'

export async function dismissIntroduction(page: Page) {
  const skip = page.getByRole('button', { name: /^(Lewati intro|Skip intro)$/ })
  // The dialog opens in an effect, after the server-rendered page is visible.
  await skip.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {})
  if (await skip.isVisible()) await skip.click()
  await expect(page.getByRole('dialog', { name: /^(Sekilas tentang Wasla\.|A glimpse of Wasla\.)$/ })).not.toBeVisible()
}
