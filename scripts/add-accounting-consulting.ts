import 'dotenv/config'
import { pool } from '../src/backend/database'
import { seedAccountingConsulting } from './lib/seed-accounting-consulting'

try {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query('SELECT pg_advisory_xact_lock(771091)')
    const added = await seedAccountingConsulting(client)
    await client.query('COMMIT')
    console.log(added.length ? `Published ${added.join(' and ')}.` : 'Accounting profile and service already exist.')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
} finally {
  await pool.end()
}
