import { chromium } from '@playwright/test'
import sharp from 'sharp'
import fs from 'node:fs/promises'
import path from 'node:path'

const projects = JSON.parse(await fs.readFile('src/shared/data/website-projects.json', 'utf8'))
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: true })
const only = process.argv.find(value => value.startsWith('--only='))?.slice(7)
const previousCaptures = JSON.parse(await fs.readFile('docs/evidence/new-project-captures.json', 'utf8'))
const authenticatedProjects = new Set(projects.filter(project => project.authenticatedCapture).map(project => project.slug))
const captures = only ? previousCaptures : previousCaptures.filter(capture => authenticatedProjects.has(capture.project))
await fs.mkdir('public/images/projects/new', { recursive: true })
await fs.mkdir('docs/evidence', { recursive: true })

async function settle(page) {
  await page.evaluate(() => document.fonts.ready)
  await page.locator('body').evaluate(async () => {
    await Promise.all([...document.images].filter(image => image.getBoundingClientRect().top < innerHeight && image.getBoundingClientRect().bottom > 0).map(image => image.decode().catch(() => {})))
  })
}

async function capture(project) {
  const context = await browser.newContext({ reducedMotion: project.slug === 'kiyometa' ? 'no-preference' : 'reduce' })
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
  try {
    for (const screen of project.screens) {
      const viewport = screen.mobile ? { width: 390, height: 844 } : { width: 1440, height: 1000 }
      await page.setViewportSize(viewport)
      const url = screen.path ? new URL(screen.path, project.externalLink).href : project.externalLink
      if (!(project.slug === 'e-modul-cimuning' && page.url() === url)) {
        const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 })
        if (!response?.ok()) throw new Error(`Could not load ${url}: ${response?.status()}`)
      }
      await page.locator('body').waitFor({ state: 'visible' })
      if (project.slug === 'kiyometa') {
        await page.waitForFunction(() => document.title.endsWith('| Kiyometa'))
        await page.waitForLoadState('load')
        await page.getByRole('heading', { level: 1 }).first().waitFor({ state: 'visible' })
      }
      if (project.slug === 'surat-pengantar-digital-cimuning') {
        // The hosting provider sets a browser cookie before redirecting to the app.
        await page.getByRole('link', { name: /Surat Pengantar Digital/ }).first().waitFor()
        for (let attempt = 0; attempt < 3; attempt++) {
          await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {})
          if (!(await page.locator('body').innerText()).includes('Database belum siap')) break
          await page.reload({ waitUntil: 'domcontentloaded' })
        }
        const skip = page.getByRole('button', { name: 'Lewati panduan sambutan', exact: true })
        if (await skip.isVisible()) await skip.click()
        if ((await page.locator('body').innerText()).includes('Database belum siap')) throw new Error(`Source database unavailable: ${url}`)
      }
      if (project.slug === 'e-modul-cimuning') {
        await page.locator('canvas:visible').first().waitFor({ state: 'visible', timeout: 120000 })
        const pageNumber = screen.pageNumber || 1
        await page.getByRole('spinbutton', { name: 'Nomor halaman' }).fill(String(pageNumber))
        await page.getByRole('spinbutton', { name: 'Nomor halaman' }).press('Enter')
        await page.getByText(new RegExp(`${pageNumber}(?:[–−-]\\d+)? / 56 ditampilkan`)).waitFor({ timeout: 30000 })
      }
      if (screen.target) {
        await page.locator(screen.target).evaluate(element => element.scrollIntoView({ block: 'start', behavior: 'instant' }))
        await page.evaluate(() => window.scrollBy(0, -90))
      }
      if (screen.text) {
        await page.getByText(screen.text, { exact: true }).evaluate(element => element.scrollIntoView({ block: 'start', behavior: 'instant' }))
        await page.evaluate(() => window.scrollBy(0, -120))
      }
      await settle(page)
      const file = `${project.slug}-${screen.name}.webp`
      const buffer = await page.screenshot({ animations: 'disabled', timeout: 30000 })
      await sharp(buffer).webp({ quality: 86 }).toFile(path.join('public/images/projects/new', file))
      const record = { project: project.slug, name: screen.name, sourceURL: screen.target ? new URL(screen.target, page.url()).href : page.url(), url: `/images/projects/new/${file}`, ...viewport, caption: screen.caption, capturedAt: new Date().toISOString() }
      const previous = captures.findIndex(item => item.project === record.project && item.name === record.name)
      if (previous >= 0) captures.splice(previous, 1, record)
      else captures.push(record)
      console.log(`Captured ${file}`)
    }
    const names = new Set(project.screens.map(screen => screen.name))
    for (let index = captures.length - 1; index >= 0; index--) {
      if (captures[index].project === project.slug && !names.has(captures[index].name)) captures.splice(index, 1)
    }
  } finally { await context.close() }
}

try {
  // Two independent sites at a time keeps browser and image memory bounded.
  const selected = projects.filter(project => !project.authenticatedCapture && (!only || only.split(',').includes(project.slug)))
  for (let index = 0; index < selected.length; index += 2) {
    const results = await Promise.allSettled(selected.slice(index, index + 2).map(capture))
    await fs.writeFile('docs/evidence/new-project-captures.json', JSON.stringify(captures, null, 2) + '\n')
    for (const result of results) if (result.status === 'rejected') throw result.reason
  }
  await fs.writeFile('docs/evidence/new-project-captures.json', JSON.stringify(captures, null, 2) + '\n')
} finally { await browser.close() }
