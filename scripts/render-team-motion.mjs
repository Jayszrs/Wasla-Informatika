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

function artwork(width, height, content) {
  return Buffer.from(`<svg viewBox="0 0 1000 800" preserveAspectRatio="none" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`)
}

function backdrop(width, height, accent) {
  return artwork(width, height, `
    <defs>
      <radialGradient id="light" cx=".63" cy=".48" r=".55">
        <stop stop-color="${accent}" stop-opacity=".2"/>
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
    <path fill="url(#paper)" d="M180 156 920 101 897 691 207 656 74 423Z"/>
    <path fill="#fff" opacity=".44" d="M180 156 920 101 917 116 181 176Z"/>`)
}

function insert(width, height, accent, motif) {
  return artwork(width, height, `
    <path fill="${accent}" fill-opacity=".66" d="m253 193 662-55 19 564-643-29-111-187Z"/>
    <path fill="none" stroke="${accent}" stroke-width="2" stroke-opacity=".66" d="M54 398 164 142 883 104M227 679l53 42 233 11"/>
    <path d="M81 220h45m-55 37h28m731 478h74" fill="none" stroke="${accent}" stroke-width="2" stroke-opacity=".78"/>
    <path transform="translate(820 435) scale(.66)" d="${motif}" fill="none" stroke="#203957" stroke-width="2.4" stroke-opacity=".58" stroke-linecap="round" stroke-linejoin="round"/>`)
}

try {
  for (const name of names) {
    const member = members[name]
    if (!member) throw new Error(`Unknown team member: ${name}`)
    const [filename, accent, motif] = member
    const source = resolve('public/images/team', filename)
    for (const portrait of [false, true]) {
      const [width, height] = portrait ? [540, 640] : [960, 680]
      const [base, plate, accentPlate, face] = ['base', 'plate', 'accent', 'face'].map(part => join(work, part + '.png'))
      const { width: faceWidth, height: faceHeight } = await sharp(source)
        .trim({ background: '#00000000', threshold: 8 })
        .resize({ width: Math.floor(width * (portrait ? .6 : .54)), height: Math.floor(height * .74), fit: 'inside' })
        .png().toFile(face)
      const left = Math.round(width * .53 - faceWidth / 2)
      const top = Math.round(height * .89 - faceHeight)
      await Promise.all([
        sharp(backdrop(width, height, accent)).png().toFile(base),
        sharp(paper(width, height, accent)).png().toFile(plate),
        sharp(insert(width, height, accent, motif)).png().toFile(accentPlate),
      ])
      const root = join(output, name + (portrait ? '-mobile' : ''))
      await sharp(base).composite([{ input: accentPlate }, { input: plate }, { input: face, left, top }]).webp({ quality: 87 }).toFile(root + '.webp')
      const phase = `2*PI*t/${duration}`
      const shift = portrait ? 12 : 24
      const roll = `(1-cos(${phase}))`
      await encode([
        ...[base, accentPlate, plate, face].flatMap(input => ['-loop', '1', '-framerate', String(fps), '-i', input]),
        '-filter_complex_threads', '1',
        '-filter_complex', [
          `[0:v][1:v]overlay=x='${shift}*${roll}':y='-${shift / 2}*${roll}':format=yuv420[under]`,
          `[under][2:v]overlay=x='-${shift}*sin(${phase})':y='5*${roll}':format=yuv420[stage]`,
          `[stage][3:v]overlay=x='${left}+${shift / 2}*sin(${phase})':y='${top}-9*${roll}':format=yuv420`,
        ].join(';'),
        '-t', String(duration), '-an', '-c:v', 'libx264', '-preset', 'fast', '-crf', '23',
        '-profile:v', 'main', '-level:v', '3.2', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', root + '.mp4',
      ])
    }
    console.log(`Rendered ${name} in widescreen and portrait.`)
  }
} finally {
  await rm(work, { recursive: true, force: true })
}
