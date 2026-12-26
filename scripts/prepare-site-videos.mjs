import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { homedir } from 'node:os'
import path from 'node:path'
import { existsSync } from 'node:fs'

const bundledEncoder = path.resolve('wasla-video/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe')
const ffmpeg = process.env.WASLA_FFMPEG || (existsSync(bundledEncoder) ? bundledEncoder : 'ffmpeg')
await mkdir('public/videos', { recursive: true })
const videos = [
  { original: 'wasla-landscape-reference-27s6.mp4', name: 'wasla-introduction', frame: 16.5, crf: 21 },
  { original: 'WaslaSalesReel-Revisi-SFX-v4.mp4', name: 'wasla-sales-reel', frame: 1.4, crf: 20 },
]
const records = []
for (const video of videos) {
  const local = path.resolve(video.original)
  const input = existsSync(local) ? local : path.join(homedir(), 'Downloads', video.original)
  const output = `public/videos/${video.name}.mp4`
  const encode = spawnSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', input, '-map', '0:v:0', '-map', '0:a:0', '-c:v', 'libx264', '-preset', 'fast', '-crf', String(video.crf), '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', output], { encoding: 'utf8' })
  if (encode.status !== 0) throw encode.error || new Error(encode.stderr)
  const poster = spawnSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-ss', String(video.frame), '-i', input, '-frames:v', '1', '-q:v', '2', `public/videos/${video.name}.jpg`], { encoding: 'utf8' })
  if (poster.status !== 0) throw poster.error || new Error(poster.stderr)
  const original = await readFile(input), encoded = await readFile(output)
  records.push({ source: video.original, sourceSHA256: createHash('sha256').update(original).digest('hex'), output, bytes: encoded.length, sha256: createHash('sha256').update(encoded).digest('hex'), treatment: 'Owner-supplied Full HD master encoded at native resolution and frame rate. Original AAC stream copied for fast-start playback.' })
}
await writeFile('docs/site-video-provenance.json', JSON.stringify(records, null, 2) + '\n')
console.log(records.map(({ output, bytes }) => ({ output, bytes })))
