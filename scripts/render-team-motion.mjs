import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, rename } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const members = {
  'ahmad-suroso': ['ahmad-suroso.png', '#e4aa6f', 'M-77 29h38v-58h45v58h45v-58h38'],
  subandri: ['subandri.webp', '#78c0b2', 'M-80 0H80M0-62v124M-61-45 61 45M61-45-61 45'],
  'bayu-saputra': ['bayu-saputra-hd.png', '#a1b4ed', 'M-82-40H82M-82 0H82M-82 40H82M-51-50l8 8 12-14M-8-10l8 8 12-14M38 30l8 8 12-14'],
  'jaelani-surya-saputra': ['jaelani-surya-saputra.png', '#81bfe8', 'm-47-40-53 40 53 40m94-80 53 40-53 40M19-55l-38 110'],
  'al-hafiz-taufikur-rohman': ['al-hafiz.png', '#a5bfda', 'M-84-55H84V55H-84zM-84-29H84M-62-42h8m10 0h8m10 0h8'],
  'muhammad-lakchamana': ['laksa.png', '#d6a58c', 'M-80 39h42V-34H1v73h42V-49h36'],
  'adelya-amanda': ['adelya-amanda-hd.png', '#c8a6d7', 'M-65-61h54v122h-54zm78 16h55v106H13zM-65 42h54m24 0h55'],
  marhakim: ['marhakim.webp', '#cdbb83', 'M-74-58H75V58H-74zM-74-20H75M-74 18H75M19-58V58'],
  'sandi-sanjaya': ['sandi-sanjaya-cutout.webp', '#6fc4c4', 'M0-40V-4M-56 40V16H56V40M0-4V40M-10-59H10V-40H-10ZM-66 40H-46V58H-66ZM-10 40H10V58H-10ZM46 40H66V58H46Z'],
  'riski-al-hadian-wijaya': ['riski-al-hadian-wijaya-cutout.webp', '#9dadf0', 'M-66-50H66V-12H-66ZM-66 2H66V40H-66ZM-49-31H-39M-49 21H-39M5-31H48M5 21H48M-28 54H28', .73],
  'muhammad-faiz-satrio-adhi': ['muhammad-faiz-satrio-adhi-cutout.webp', '#dfa56d', 'M-55-34-80-10-55 14M55-34 80-10 55 14M15-48l-30 76M-64 48h128', .72],
  'difa-alfaruq': ['difa-alfaruq-cutout.webp', '#b8a9e7', 'M-74-56H74V56H-74ZM-74-31H74M-53-12h39v46h-39zm56 0h48M3 8h48M3 28h30', .72],
}

const ffmpeg = process.env.WASLA_FFMPEG || 'ffmpeg'
const fps = 30
const duration = 8
const output = resolve('public/videos/team')
const selected = process.argv.slice(2)
const names = selected.length ? selected : Object.keys(members)
await mkdir(output, { recursive: true })

function artwork(width, height, content) {
  return Buffer.from(`<svg viewBox="0 0 1000 800" preserveAspectRatio="none" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`)
}

function backdrop(width, height, accent) {
  return artwork(width, height, `
    <defs>
      <radialGradient id="light" cx=".62" cy=".49" r=".55">
        <stop stop-color="${accent}" stop-opacity=".26"/>
        <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <path fill="#101c2d" d="M0 0h1000v800H0z"/>
    <path fill="url(#light)" d="M0 0h1000v800H0z"/>`)
}

function paper(width, height, accent) {
  return artwork(width, height, `
    <defs>
      <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#f6f8fb"/><stop offset=".67" stop-color="#e4edf5"/><stop offset="1" stop-color="${accent}"/>
      </linearGradient>
    </defs>
    <path fill="url(#paper)" d="M181 157 917 111 899 700 207 658 76 425Z"/>
    <path fill="#fff" opacity=".44" d="M181 157 917 111 915 127 183 175Z"/>`)
}

function insert(width, height, accent, motif) {
  return artwork(width, height, `
    <path fill="${accent}" fill-opacity=".65" d="m253 193 662-60 26 573-650-33-111-187Z"/>
    <path fill="none" stroke="${accent}" stroke-width="2" stroke-opacity=".66" d="M54 398 164 142 883 104M227 679l53 42 233 11"/>
    <path d="M81 220h45m-55 37h28m731 478h74" fill="none" stroke="${accent}" stroke-width="2" stroke-opacity=".78"/>
    <path transform="translate(820 435) scale(.66)" d="${motif}" fill="none" stroke="#203957" stroke-width="2.4" stroke-opacity=".58" stroke-linecap="round" stroke-linejoin="round"/>`)
}

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
await page.setContent('<canvas></canvas>')

function render({ start, count, fps, duration, portrait }) {
  const canvas = document.querySelector('canvas')
  const ctx = canvas.getContext('2d', { alpha: false })
  const { width, height } = canvas
  const [base, accent, paper, face] = window.layers
  const radius = portrait ? .83 : 1
  ctx.imageSmoothingQuality = 'high'

  return Array.from({ length: count }, (_, index) => {
    const phase = 2 * Math.PI * (start + index) / (fps * duration)
    const arc = Math.sin(phase)
    const rise = (1 - Math.cos(phase)) / 2
    ctx.drawImage(base, 0, 0)

    function layer(image, x, y, scale, angle) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(angle)
      ctx.scale(scale, scale)
      ctx.drawImage(image, -image.width / 2, -image.height / 2)
      ctx.restore()
    }

    layer(accent, width * (.514 - .021 * arc * radius), height * (.502 + .013 * rise), 1 + .021 * rise, -.017 * arc)
    layer(paper, width * (.501 + .010 * arc), height * (.502 - .008 * rise), 1 + .031 * rise, .015 * arc)
    layer(face, width * (.54 + .018 * arc * radius), height * .879 - face.height / 2 - height * .013 * rise, 1 + .028 * rise, .0035 * arc)
    return canvas.toDataURL('image/jpeg', .96).split(',')[1]
  })
}

try {
  for (const name of names) {
    const member = members[name]
    if (!member) throw new Error(`Unknown team member: ${name}`)
    const [filename, accent, motif, mobileWidth = .6] = member
    const source = resolve('public/images/team', filename)
    for (const portrait of [false, true]) {
      const [width, height] = portrait ? [900, 1066] : [1440, 1020]
      const face = await sharp(source)
        .trim({ background: '#00000000', threshold: 8 })
        .resize({ width: Math.floor(width * (portrait ? mobileWidth : .54)), height: Math.floor(height * .74), fit: 'inside' })
        .png().toBuffer()
      const layers = await Promise.all([
        sharp(backdrop(width, height, accent)).png().toBuffer(),
        sharp(insert(width, height, accent, motif)).png().toBuffer(),
        sharp(paper(width, height, accent)).png().toBuffer(),
        face,
      ])
      await page.evaluate(async ({ width, height, layers }) => {
        const canvas = document.querySelector('canvas')
        canvas.width = width
        canvas.height = height
        window.layers = await Promise.all(layers.map(async encoded => {
          const image = new Image()
          image.src = 'data:image/png;base64,' + encoded
          await image.decode()
          return image
        }))
      }, { width, height, layers: layers.map(layer => layer.toString('base64')) })

      const root = join(output, name + (portrait ? '-mobile' : ''))
      const staged = root + '.render.mp4'
      const encode = spawn(ffmpeg, [
        '-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', 'pipe:0',
        '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-threads', '2', '-crf', '19', '-g', String(fps * 2),
        '-pix_fmt', 'yuv420p', '-movflags', '+faststart', staged,
      ], { stdio: ['pipe', 'inherit', 'inherit'] })
      const done = once(encode, 'exit')
      let poster
      try {
        for (let start = 0; start < fps * duration; start += 12) {
          const frames = await page.evaluate(render, { start, count: Math.min(12, fps * duration - start), fps, duration, portrait })
          poster ??= frames[0]
          for (const frame of frames) {
            if (!encode.stdin.write(Buffer.from(frame, 'base64'))) await once(encode.stdin, 'drain')
          }
        }
        encode.stdin.end()
        if ((await done)[0] !== 0) throw new Error('Encoding failed: ' + root)
      } finally {
        if (encode.exitCode === null) encode.kill()
      }
      await sharp(Buffer.from(poster, 'base64')).webp({ quality: 90 }).toFile(root + '.webp')
      await rename(staged, root + '.mp4')
    }
    console.log(`Rendered ${name} in widescreen and portrait.`)
  }
} finally {
  await browser.close()
}
