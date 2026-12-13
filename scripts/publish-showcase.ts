import fs from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import dotenv from 'dotenv'
import { head, put, BlobNotFoundError } from '@vercel/blob'
import { seedShowcase } from './lib/seed-showcase'
import captures from '../src/shared/data/showcase-captures.json'

const production = process.argv.includes('--production')
const blobs = new Map<string, string>()
if (production) {
  const env = dotenv.parse(await fs.readFile('.local/vercel.production.env'))
  const connection = env.DATABASE_URL_UNPOOLED || env.DATABASE_URL
  if (!connection || !new URL(connection).hostname.endsWith('.neon.tech')) throw Error('Expected the production Neon connection.')
  const token = env.BLOB_READ_WRITE_TOKEN
  if (!token) throw Error('Expected the production media token.')
  process.env.DATABASE_URL = connection
  // The current production deployment can read the new images before the frontend is promoted.
  const screens = Object.values(captures).flat() as { src: string }[]
  for (let offset = 0; offset < screens.length; offset += 8) {
    await Promise.all(screens.slice(offset, offset + 8).map(async ({ src }) => {
      const bytes = await fs.readFile(path.join('public', src))
      const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 12)
      const filename = 'showcase/2026-12/' + hash + '-' + path.basename(src)
      const existing = await head(filename, { token }).catch(error => {
        if (error instanceof BlobNotFoundError) return null
        throw error
      })
      const blob = existing || await put(filename, bytes, { token, access: 'public', contentType: 'image/webp', addRandomSuffix: false })
      blobs.set(src, blob.url)
    }))
  }
  console.log('Available on the production media store:', blobs.size)
} else dotenv.config()

const { pool } = await import('../src/backend/database')
const client = await pool.connect()
try {
  await client.query('BEGIN')
  await client.query('SELECT pg_advisory_xact_lock(771091)')
  const before = await client.query("SELECT collection,id,data,published,revision FROM studio_documents WHERE collection IN ('projects','posts') ORDER BY collection,id")
  await fs.mkdir('.local', { recursive: true })
  await fs.writeFile('.local/showcase-' + (production ? 'production-' : 'local-') + Date.now() + '.json', JSON.stringify(before.rows), { mode: 0o600 })
  const changed = await seedShowcase(client, blobs)
  await client.query('COMMIT')
  console.log('Published', changed.projects, 'project updates and', changed.articles, 'articles.')
} catch (error) {
  await client.query('ROLLBACK')
  throw error
} finally {
  client.release()
  await pool.end()
}
