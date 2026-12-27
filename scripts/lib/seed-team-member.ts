import { stat } from 'node:fs/promises'
import type { PoolClient } from 'pg'
import sharp from 'sharp'
import { validateDocument } from '../../src/backend/content-validation'

const name = 'Muhammad Faiz Satrio Adhi'
const filename = 'muhammad-faiz-satrio-adhi-cutout.webp'
const url = `/images/team/${filename}`

export async function seedTeamMember(client: PoolClient) {
  const existing = await client.query("SELECT id FROM studio_documents WHERE collection='team' AND lower(trim(data->>'name'))=$1 LIMIT 1", [name.toLowerCase()])
  if (existing.rowCount) return false

  const file = `public${url}`
  const [{ width, height, hasAlpha }, { size: filesize }] = await Promise.all([sharp(file).metadata(), stat(file)])
  if (!width || !height || !hasAlpha) throw new Error('Expected a transparent team portrait.')

  async function insert(collection: 'media' | 'team', fields: Record<string, unknown>) {
    const parsed = validateDocument(collection, fields)
    if (!parsed.data) throw new Error(parsed.error)
    const { rows: [document] } = await client.query('INSERT INTO studio_documents(collection,data,published) VALUES($1,$2,$2) RETURNING id', [collection, parsed.data])
    await client.query("INSERT INTO studio_revisions(collection,document_id,data,actor) VALUES($1,$2,$3,'owner-request:team-member')", [collection, document.id, parsed.data])
    return Number(document.id)
  }

  const media = await client.query("SELECT id FROM studio_documents WHERE collection='media' AND data->>'url'=$1 LIMIT 1", [url])
  const photo = media.rows[0] ? Number(media.rows[0].id) : await insert('media', { filename, url, width, height, filesize, mimeType: 'image/webp', alt: `Foto profil ${name}` })
  await insert('team', { name, role: 'Anggota Tim', biography: 'Anggota tim Wasla Informatika.', order: 11, photo })
  return true
}
