import { readFile } from 'node:fs/promises'
import dotenv from 'dotenv'
import { seedTeamMember, teamAdditions } from './lib/seed-team-member'

const production = process.argv.includes('--production')
const member = process.argv.includes('--difa') ? teamAdditions.difa : teamAdditions.faiz
if (production) {
  const env = dotenv.parse(await readFile('.local/vercel.production.env'))
  const connection = env.DATABASE_URL_UNPOOLED || env.DATABASE_URL
  if (!connection || !new URL(connection).hostname.endsWith('.neon.tech')) throw new Error('Expected the production Neon connection.')
  process.env.DATABASE_URL = connection
} else dotenv.config()

const { pool } = await import('../src/backend/database')
const client = await pool.connect()
try {
  await client.query('BEGIN')
  await client.query('SELECT pg_advisory_xact_lock(771091)')
  const added = await seedTeamMember(client, member)
  await client.query('COMMIT')
  console.log(added ? `Published ${member.name}.` : 'Team member already exists. Existing edits preserved.')
} catch (error) {
  await client.query('ROLLBACK')
  throw error
} finally {
  client.release()
  await pool.end()
}
