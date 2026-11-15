import 'dotenv/config'
import fs from 'node:fs/promises'
import { pool } from '../src/backend/database'
import { seedNewProjects } from './lib/seed-new-projects'

try {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query('SELECT pg_advisory_xact_lock(771091)')
    const before = await client.query("SELECT collection,id,data,published,revision FROM studio_documents WHERE collection IN ('projects','media') ORDER BY collection,id")
    await fs.mkdir('.local', { recursive: true })
    await fs.writeFile(`.local/new-projects-backup-${Date.now()}.json`, JSON.stringify(before.rows), { mode: 0o600 })
    const inserted = await seedNewProjects(client)
    await client.query('COMMIT')
    console.log(`Added ${inserted} new projects. Existing projects, media, and editorial changes preserved.`)
  } catch (error) { await client.query('ROLLBACK'); throw error }
  finally { client.release() }
} finally { await pool.end() }
