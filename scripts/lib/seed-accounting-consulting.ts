import type { PoolClient } from 'pg'
import { stat } from 'node:fs/promises'
import sharp from 'sharp'
import { validateDocument } from '../../src/backend/content-validation'
import { accountingConsulting as accounting } from '../../src/shared/accounting-consulting'
import { textToRich } from '../../src/shared/rich-text'

async function addPublished(client: PoolClient, collection: string, data: Record<string, unknown>) {
  const { rows: [entry] } = await client.query(
    'INSERT INTO studio_documents(collection,data,published) VALUES($1,$2,$2) RETURNING id', [collection, data],
  )
  await client.query(
    "INSERT INTO studio_revisions(collection,document_id,data,actor) VALUES($1,$2,$3,'owner-request:accounting-consulting')",
    [collection, entry.id, data],
  )
  return Number(entry.id)
}

export async function seedAccountingConsulting(client: PoolClient) {
  const added: string[] = []
  const member = await client.query("SELECT 1 FROM studio_documents WHERE collection='team' AND lower(trim(data->>'name'))=$1", [accounting.name.toLowerCase()])
  if (!member.rowCount) {
    const url = '/images/team/marhakim.webp'
    const file = 'public' + url
    const [{ width, height }, { size }] = await Promise.all([sharp(file).metadata(), stat(file)])
    if (!width || !height) throw new Error('Invalid Marhakim portrait.')
    const media = await client.query("SELECT id FROM studio_documents WHERE collection='media' AND data->>'url'=$1 LIMIT 1", [url])
    const photo = media.rowCount ? Number(media.rows[0].id) : await addPublished(client, 'media', {
      filename: 'marhakim.webp', url, width, height, filesize: size, mimeType: 'image/webp',
      alt: 'Potret Marhakim, konsultan akuntansi Wasla Informatika',
      caption: 'Potret dengan latar dihapus dari referensi foto yang diberikan.',
    })
    const parsed = validateDocument('team', { name: accounting.name, role: accounting.role, biography: accounting.bio, order: 8, photo })
    if (!parsed.data) throw new Error(parsed.error)
    await addPublished(client, 'team', parsed.data)
    added.push(accounting.name)
  }

  const service = await client.query("SELECT 1 FROM studio_documents WHERE collection='services' AND data->>'slug'=$1", [accounting.slug])
  if (!service.rowCount) {
    const parsed = validateDocument('services', {
      title: accounting.service, slug: accounting.slug, excerpt: accounting.description, category: 'Konsultasi', order: 15,
      _status: 'published',
      content: textToRich('Bahas alur pencatatan dan laporan yang dibutuhkan tim. Ruang lingkup dapat mencakup pemetaan transaksi, evaluasi data, pengujian sistem, dan persiapan serah terima.'),
      seo: { title: accounting.title, description: accounting.description },
    })
    if (!parsed.data) throw new Error(parsed.error)
    await addPublished(client, 'services', parsed.data)
    added.push(accounting.service)
  }
  return added
}
