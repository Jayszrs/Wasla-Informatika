import { stat } from 'node:fs/promises'
import type { PoolClient } from 'pg'
import sharp from 'sharp'
import { validateDocument } from '../../src/backend/content-validation'

const name = 'Muhammad Faiz Satrio Adhi'
const filename = 'muhammad-faiz-satrio-adhi-cutout.webp'
const url = `/images/team/${filename}`

export async function seedTeamMember(client: PoolClient) {
  const { rows: [existing] } = await client.query(`
    SELECT member.id, media.id AS incomplete_photo
    FROM studio_documents member
    LEFT JOIN studio_documents media ON media.collection='media' AND media.id::text=member.data->>'photo'
      AND NOT (media.data ? 'url' OR media.data ? 'filename')
      AND EXISTS (SELECT 1 FROM studio_revisions WHERE collection='media'
        AND document_id=media.id AND actor='owner-request:team-member')
    WHERE member.collection='team' AND lower(trim(member.data->>'name'))=$1
    LIMIT 1
  `, [name.toLowerCase()])
  if (existing && !existing.incomplete_photo) return false

  const file = `public${url}`
  const [{ width, height, hasAlpha }, { size: filesize }] = await Promise.all([sharp(file).metadata(), stat(file)])
  if (!width || !height || !hasAlpha) throw new Error('Expected a transparent team portrait.')
  const metadata = { filename, url, width, height, filesize, mimeType: 'image/webp' }

  if (existing) {
    const { rows: [repaired] } = await client.query(`
      UPDATE studio_documents SET data=data||$2::jsonb, published=data||$2::jsonb, revision=revision+1, updated_at=now()
      WHERE collection='media' AND id=$1 AND NOT (data ? 'url' OR data ? 'filename') RETURNING data
    `, [existing.incomplete_photo, metadata])
    if (repaired) await client.query("INSERT INTO studio_revisions(collection,document_id,data,actor) VALUES('media',$1,$2,'owner-request:team-member')", [existing.incomplete_photo, repaired.data])
    return Boolean(repaired)
  }

  async function insert(collection: 'media' | 'team', fields: Record<string, unknown>) {
    const parsed = validateDocument(collection, fields)
    if (!parsed.data) throw new Error(parsed.error)
    const data = collection === 'media' ? { ...parsed.data, ...metadata } : parsed.data
    const { rows: [document] } = await client.query('INSERT INTO studio_documents(collection,data,published) VALUES($1,$2,$2) RETURNING id', [collection, data])
    await client.query("INSERT INTO studio_revisions(collection,document_id,data,actor) VALUES($1,$2,$3,'owner-request:team-member')", [collection, document.id, data])
    return Number(document.id)
  }

  const media = await client.query("SELECT id FROM studio_documents WHERE collection='media' AND data->>'url'=$1 LIMIT 1", [url])
  const photo = media.rows[0] ? Number(media.rows[0].id) : await insert('media', { alt: `Foto profil ${name}` })
  await insert('team', { name, role: 'Anggota Tim', biography: 'Anggota tim Wasla Informatika.', order: 11, photo })
  return true
}
