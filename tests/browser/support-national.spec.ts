import { expect, test } from '@playwright/test'
import { dismissIntroduction } from './helpers/introduction'

test('Nara answers during optional Chrome setup and keeps code intact through translation', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'LanguageModel', { configurable: true, value: {
      availability: async ({ expectedInputs }: { expectedInputs: { languages: string[] }[] }) => expectedInputs[0].languages.includes('id') ? 'unavailable' : 'downloadable',
      create: async ({ monitor }: { monitor: (target: EventTarget) => void }) => {
        if (!navigator.userActivation.isActive) throw new DOMException('Click required for download', 'NotAllowedError')
        const target = new EventTarget()
        monitor(target)
        target.dispatchEvent(new ProgressEvent('downloadprogress', { loaded: 1, total: 2, lengthComputable: true }))
        await new Promise<void>(resolve => Reflect.set(window, '__finishNaraDownload', resolve))
        return {
          prompt: async (text: string) => {
            Reflect.set(window, '__naraPrompt', text)
            return 'Coba contoh ini.\n\n' + '\x60\x60\x60js\nconst total = [1, 2].reduce((sum, value) => sum + value, 0)\n\x60\x60\x60'
          },
          destroy() {},
        }
      },
    } })
    Object.defineProperty(window, 'Translator', { configurable: true, value: {
      availability: async () => 'available',
      create: async () => ({
        translate: async (text: string) => {
          if (text.includes('const total')) throw new Error('Code should bypass translation.')
          return text
        },
        destroy() {},
      }),
    } })
  })
  await page.goto('/tentang-kami')
  await dismissIntroduction(page)
  await page.getByRole('button', { name: 'Tanya Nara' }).click()
  const chat = page.getByRole('dialog', { name: 'Nara Wasla' })
  expect(await page.evaluate(() => Reflect.has(window, '__finishNaraDownload'))).toBe(false)
  await chat.getByRole('button', { name: 'Aktifkan AI perangkat' }).click()
  await expect(chat.getByRole('progressbar', { name: 'Mengunduh model AI' })).toHaveJSProperty('value', 50)
  await chat.getByRole('button', { name: 'Berapa harga website?' }).click()
  await expect(chat.getByRole('log').getByText(/Landing page mulai Rp50.000/)).toBeVisible()
  await chat.getByRole('button', { name: 'Tutup bantuan' }).click()
  await page.evaluate(() => Reflect.get(window, '__finishNaraDownload')())
  await page.getByRole('button', { name: 'Tanya Nara' }).click()
  await expect(chat.getByText('Gemini Nano · di perangkat')).toBeVisible()
  await chat.getByRole('textbox').fill('Gimana cara jumlahkan angka pakai reduce di JavaScript?')
  await chat.getByRole('button', { name: 'Kirim pertanyaan' }).click()
  await expect(chat.locator('pre code')).toHaveText('const total = [1, 2].reduce((sum, value) => sum + value, 0)')
  expect(await page.evaluate(() => Reflect.get(window, '__naraPrompt'))).toContain('reduce di JavaScript')
})

test('Nara starts the cached AI ahead of opening chat and skips a new download', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('wasla-nara-device-ai', 'ready')
    Object.defineProperty(window, 'LanguageModel', { configurable: true, value: {
      availability: async ({ expectedInputs }: { expectedInputs: { languages: string[] }[] }) =>
        expectedInputs[0].languages.includes('id') ? 'downloadable' : 'available',
      create: async ({ expectedInputs }: { expectedInputs: { languages: string[] }[] }) => {
        Reflect.set(window, '__naraWarmLanguage', expectedInputs[0].languages[0])
        return { prompt: async () => 'Example', destroy() {} }
      },
    } })
    Object.defineProperty(window, 'Translator', { configurable: true, value: {
      availability: async () => 'available',
      create: async () => ({ translate: async (text: string) => text, destroy() {} }),
    } })
  })
  await page.goto('/tentang-kami')
  await dismissIntroduction(page)
  await expect.poll(() => page.evaluate(() => Reflect.get(window, '__naraWarmLanguage'))).toBe('en')
  await page.getByRole('button', { name: 'Tanya Nara' }).click()
  const chat = page.getByRole('dialog', { name: 'Nara Wasla' })
  await expect(chat.getByText('Gemini Nano · di perangkat')).toBeVisible()
  await expect(chat.getByRole('progressbar')).toHaveCount(0)
})

test('Nara offers an immediate retry when one setup component fails', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'LanguageModel', { configurable: true, value: {
      availability: async ({ expectedInputs }: { expectedInputs: { languages: string[] }[] }) =>
        expectedInputs[0].languages.includes('id') ? 'unavailable' : 'downloadable',
      create: async ({ signal }: { signal: AbortSignal }) => new Promise((_, reject) => signal.addEventListener('abort', () => {
        Reflect.set(window, '__naraModelCanceled', true)
        reject(signal.reason)
      }, { once: true })),
    } })
    Object.defineProperty(window, 'Translator', { configurable: true, value: {
      availability: async () => 'available',
      create: async () => { throw new Error('Language pack failed') },
    } })
  })
  await page.goto('/tentang-kami')
  await dismissIntroduction(page)
  await page.getByRole('button', { name: 'Tanya Nara' }).click()
  const chat = page.getByRole('dialog', { name: 'Nara Wasla' })
  await chat.getByRole('button', { name: 'Aktifkan AI perangkat' }).click()
  await expect(chat.getByRole('button', { name: 'Coba lagi AI perangkat' })).toBeVisible()
  expect(await page.evaluate(() => Reflect.get(window, '__naraModelCanceled'))).toBe(true)
})

test('mobile support answers free-form questions, carries context, and hands off to a person', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 })
  await page.goto('/')
  await dismissIntroduction(page)
  const launcher = page.locator('button[aria-controls="wasla-support"]').first()
  await expect(launcher).toBeHidden()
  await page.locator('[data-hero-in-view]').evaluate(hero => {
    document.documentElement.style.scrollBehavior = 'auto'
    window.scrollTo(0, window.scrollY + hero.getBoundingClientRect().bottom + 80)
  })
  await expect(launcher).toBeVisible()
  await launcher.click()
  const dialog = page.getByRole('dialog', { name: 'Nara Wasla' })
  const question = dialog.getByRole('textbox', { name: 'Pertanyaan Anda' })
  const log = dialog.getByRole('log')

  await question.fill('berapa harga nya buat website company profile')
  await question.press('Enter')
  await expect(log.getByText(/Kalau untuk .*Company Profile.*CMS/)).toBeVisible()
  await question.fill('kalau 5 juta bisa?')
  await question.press('Enter')
  await expect(log.getByText(/budget kamu 5 juta/)).toBeVisible()

  await question.fill('Bisa dari luar Bekasi?')
  await question.press('Enter')
  await expect(log.getByRole('link', { name: 'Lihat layanan IT se-Indonesia' })).toHaveAttribute('href', '/jasa-it-indonesia')

  await question.fill('Pengin sistem untuk tracking stok barang di gudang')
  await question.press('Enter')
  await expect(log.getByRole('link', { name: 'Lihat layanan software' })).toHaveAttribute('href', '/layanan/custom-software')
  await question.fill('Kalau biayanya berapa?')
  await question.press('Enter')
  await expect(log.getByRole('link', { name: 'Minta estimasi' })).toHaveAttribute('href', '/kontak#konsultasi-form')

  await question.fill('Undangan digital berapa?')
  await question.press('Enter')
  await expect(log.getByText(/Undangan digital Rp5.000 per undangan/)).toBeVisible()
  await question.fill('Ada contoh Danau Cipeucang?')
  await question.press('Enter')
  await expect(log.getByRole('link', { name: 'Lihat proyek' })).toHaveAttribute('href', '/portofolio/danau-cipeucang')

  await question.fill('Tebak hasil bola dunia')
  await dialog.getByRole('button', { name: 'Kirim pertanyaan' }).click()
  await expect(log.getByText(/belum menemukan jawaban/)).toBeVisible()
  await question.fill('mau chat Pak Amat')
  await question.press('Enter')
  await expect(log.getByRole('link', { name: 'WhatsApp Pak Amat' })).toHaveAttribute('href', /^https:\/\/wa\.me\//)
  await dialog.getByRole('button', { name: 'Hubungi tim Wasla' }).click()
  const whatsapp = page.getByRole('dialog', { name: 'WhatsApp Wasla' })
  await expect(whatsapp.getByRole('link', { name: /Jaelani/ })).toHaveAttribute('href', /^https:\/\/wa\.me\//)
  await expect(whatsapp.getByRole('link', { name: /Pak Amat/ })).toHaveAttribute('href', /^https:\/\/wa\.me\//)
  await whatsapp.getByRole('button', { name: 'Kembali ke chat' }).click()
  await expect(log.getByText('Kalau biayanya berapa?')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(launcher).toBeFocused()
})

test('national and regional service pages have server-rendered metadata and sitemap alternates', async ({ browser, request, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false })
  try {
    const page = await context.newPage()
    const sitemap = await request.get('/sitemap.xml')
    expect(sitemap.ok()).toBe(true)
    const xml = await sitemap.text()

    for (const [path, heading, enHeading] of [
      ['/jasa-it-indonesia', 'Jasa IT untuk Bisnis di Seluruh Indonesia', 'IT Services for Businesses Across Indonesia'],
      ['/jasa-pembuatan-website-bandung', 'Jasa Pembuatan Website Bandung', 'Website Development in Bandung'],
      ['/jasa-pembuatan-sistem-surabaya', 'Jasa Pembuatan Sistem Surabaya', 'Custom Business Systems in Surabaya'],
    ]) {
      for (const [prefix, name] of [['', heading], ['/en', enHeading]]) {
        const url = prefix + path
        expect((await page.goto(url))?.status()).toBe(200)
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(name)
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(url + '$'))
        await expect(page.locator('link[hreflang="en-US"]')).toHaveAttribute('href', new RegExp('/en' + path + '$'))
        expect(xml).toContain(url + '</loc>')
      }
    }

    await page.goto('/jasa-it-indonesia')
    for (const path of ['/jasa-pembuatan-website-bandung', '/jasa-pembuatan-sistem-surabaya', '/layanan/network-cyber-security']) {
      await expect(page.locator(`main a[href="${path}"]`)).toBeVisible()
    }
    const graphs = await page.locator('script[type="application/ld+json"]').allTextContents()
    const service = graphs.flatMap(text => JSON.parse(text)['@graph'] || []).find(node => node['@type'] === 'Service')
    expect(service.areaServed).toEqual({ '@type': 'Country', name: 'Indonesia' })
  } finally {
    await context.close()
  }
})
