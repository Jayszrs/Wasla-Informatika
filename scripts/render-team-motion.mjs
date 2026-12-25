import { spawn } from 'node:child_process'
import { mkdtemp, mkdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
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
}

const ffmpeg = process.env.WASLA_FFMPEG || 'ffmpeg'
const fps = 24
const duration = 7
const output = resolve('public/videos/team')
const selected = process.argv.slice(2)
const names = selected.length ? selected : Object.keys(members)
const work = await mkdtemp(join(tmpdir(), 'wasla-team-motion-'))
await mkdir(output, { recursive: true })

function encode(args) {
  return new Promise((finish, reject) => {
    const process = spawn(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'ignore', 'inherit'] })
    process.on('error', reject)
    process.on('close', code => code === 0 ? finish() : reject(new Error(`FFmpeg exited with ${code}`)))
  })
}

function backdrop(width, height, x, y, accent, motif, portrait) {
  const unit = portrait ? 1.45 : 1.6
  return Buffer.from(`<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="ink" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#0a1421"/><stop offset="1" stop-color="#172b42"/></linearGradient>
      <radialGradient id="light"><stop stop-color="${accent}" stop-opacity=".27"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
    </defs>
    <path fill="url(#ink)" d="M0 0h${width}v${height}H0z"/>
    <ellipse cx="${x}" cy="${y}" rx="${width * .5}" ry="${height * .62}" fill="url(#light)"/>
    <g transform="translate(${x} ${y}) scale(${unit})" fill="none" stroke="${accent}">
      <circle r="127" opacity=".72"/><circle r="145" opacity=".24"/><circle r="174" opacity=".18"/>
      <path d="M-160 91A184 184 0 0 1 142-116" stroke-width="2" opacity=".64"/>
      <path transform="translate(${portrait ? 22 : 88} 34)" d="${motif}" opacity=".23"/>
      <path d="M-170 0h20m320 0h-20M0-179v23M0 179v-23" opacity=".6"/>
      <circle cx="142" cy="-116" r="3" fill="${accent}"/>
    </g>
  </svg>`)
}

try {
  for (const name of names) {
    const member = members[name]
    if (!member) throw new Error(`Unknown team member: ${name}`)
    const [filename, accent, motif] = member
    const source = resolve('public/images/team', filename)
    for (const portrait of [false, true]) {
      const [width, height] = portrait ? [450, 800] : [960, 540]
      const centerX = width * (portrait ? .5 : .75)
      const centerY = height * (portrait ? .39 : .54)
      const [base, face] = [join(work, 'base.png'), join(work, 'face.png')]
      const { width: faceWidth, height: faceHeight } = await sharp(source)
        .trim({ background: '#00000000', threshold: 8 })
        .resize({ width: Math.floor(width * (portrait ? .83 : .43)), height: Math.floor(height * (portrait ? .63 : .93)), fit: 'inside' })
        .png().toFile(face)
      const left = Math.round(centerX - faceWidth / 2)
      const top = Math.round(height * (portrait ? .72 : .985) - faceHeight)
      await sharp(backdrop(width, height, centerX, centerY, accent, motif, portrait)).png().toFile(base)
      const root = join(output, name + (portrait ? '-mobile' : ''))
      await sharp(base).composite([{ input: face, left, top }]).webp({ quality: 86 }).toFile(root + '.webp')
      const phase = `2*PI*t/${duration}`
      await encode([
        '-loop', '1', '-framerate', String(fps), '-i', base,
        '-loop', '1', '-framerate', String(fps), '-i', face,
        '-filter_complex_threads', '1',
        '-filter_complex', `[0:v][1:v]overlay=x='${left}+4*sin(${phase})':y='${top}-5*(1-cos(${phase}))':format=yuv420`,
        '-t', String(duration), '-an', '-c:v', 'libx264', '-preset', 'fast', '-crf', '23',
        '-profile:v', 'main', '-level:v', '3.1', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', root + '.mp4',
      ])
    }
    console.log(`Rendered ${name} in widescreen and portrait.`)
  }
} finally {
  await rm(work, { recursive: true, force: true })
}
