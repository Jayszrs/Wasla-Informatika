import type { PoolClient } from 'pg'
import { stat } from 'node:fs/promises'
import sharp from 'sharp'
import { validateDocument } from '../../src/backend/content-validation'
import { textToRich } from '../../src/shared/rich-text'
import { validWhatsApp } from '../../src/shared/validation'
import {
  networkSecurityDeliverables, networkSecurityDescription, networkSecurityExcerpt,
  networkSecurityScope, networkSecuritySlug, networkSecurityTitle, subandri,
} from '../../src/shared/network-security'

async function insertPublished(client: PoolClient, collection: string, data: Record<string, unknown>) {
  const { rows: [document] } = await client.query(
    'INSERT INTO studio_documents(collection,data,published) VALUES($1,$2,$2) RETURNING id',
    [collection, data],
  )
  await client.query(
    "INSERT INTO studio_revisions(collection,document_id,data,actor) VALUES($1,$2,$3,'owner-request:network-security')",
    [collection, document.id, data],
  )
  return Number(document.id)
}

export async function seedNetworkEngineers(client: PoolClient) {
  const engineers = [
    { name: 'Sandi Sanjaya', slug: 'sandi-sanjaya', order: 9 },
    { name: 'Riski Al Hadian Wijaya', slug: 'riski-al-hadian-wijaya', order: 10 },
  ]
  const published: string[] = []

  for (const { name, slug, order } of engineers) {
    const { rows: [existing] } = await client.query(`
      SELECT member.id,member.data,media.data->>'url' AS photo_url
      FROM studio_documents member
      LEFT JOIN studio_documents media ON media.collection='media' AND media.id::text=member.data->>'photo'
      WHERE member.collection='team' AND lower(trim(member.data->>'name'))=$1
      LIMIT 1 FOR UPDATE OF member
    `, [name.toLowerCase()])
    const replacePortrait = !existing?.data.photo || existing.photo_url === `/images/team/${slug}.webp`
    const formatName = existing && existing.data.name === name.toUpperCase()
    if (existing && !replacePortrait && !formatName) continue

    let photo = existing?.data.photo
    if (replacePortrait) {
      const filename = `${slug}-cutout.webp`
      const url = `/images/team/${filename}`
      const file = `public${url}`
      const [{ width, height, hasAlpha }, { size: filesize }] = await Promise.all([sharp(file).metadata(), stat(file)])
      if (!width || !height || !hasAlpha) throw new Error(`Expected a transparent portrait for ${name}.`)
      const media = await client.query("SELECT id FROM studio_documents WHERE collection='media' AND data->>'url'=$1 LIMIT 1", [url])
      photo = media.rows[0] ? Number(media.rows[0].id) : await insertPublished(client, 'media', {
        filename, url, width, height, filesize, mimeType: 'image/webp', alt: `Foto profil ${name}`,
      })
    }

    if (existing) {
      const data = { ...existing.data, photo, name: formatName ? name : existing.data.name }
      await client.query("UPDATE studio_documents SET data=$2,published=$2,revision=revision+1,updated_at=now() WHERE collection='team' AND id=$1", [existing.id, data])
      await client.query("INSERT INTO studio_revisions(collection,document_id,data,actor) VALUES('team',$1,$2,'owner-request:team-portraits')", [existing.id, data])
      published.push(name)
      continue
    }
    const parsed = validateDocument('team', {
      name, role: 'Network & Cybersecurity Engineer', biography: 'Menangani infrastruktur jaringan dan keamanan siber di Wasla Informatika.', order, photo,
    })
    if (!parsed.data) throw new Error(parsed.error)
    await insertPublished(client, 'team', parsed.data)
    published.push(name)
  }

  return published
}

export async function seedNetworkSecurity(client: PoolClient) {
  const added: string[] = []
  const team = await client.query("SELECT 1 FROM studio_documents WHERE collection='team' AND lower(trim(data->>'name'))=$1", [subandri.name.toLowerCase()])
  if (!team.rowCount) {
    const phone = process.env.WASLA_SUBANDRI_WHATSAPP
    if (phone && !validWhatsApp(phone)) throw new Error('Use international digits for WASLA_SUBANDRI_WHATSAPP.')
    const filename = 'subandri.webp'
    const url = `/images/team/${filename}`
    const file = `public${url}`
    const [{ width, height, hasAlpha }, { size: filesize }] = await Promise.all([sharp(file).metadata(), stat(file)])
    if (!width || !height || !hasAlpha) throw new Error('Expected a transparent portrait for Subandri.')
    const media = await client.query("SELECT id FROM studio_documents WHERE collection='media' AND data->>'url'=$1 LIMIT 1", [url])
    const photo = media.rows[0] ? Number(media.rows[0].id) : await insertPublished(client, 'media', {
      filename, url, width, height, filesize, mimeType: 'image/webp', alt: 'Foto profil Subandri',
    })
    const parsed = validateDocument('team', {
      name: subandri.name, role: subandri.role, biography: subandri.biography,
      email: process.env.WASLA_SUBANDRI_EMAIL, photo, order: 7,
      socials: phone ? [{ id: 'subandri-whatsapp', label: 'WhatsApp', url: `https://wa.me/${phone}` }] : [],
    })
    if (!parsed.data) throw new Error(parsed.error)
    added.push(`Subandri (#${await insertPublished(client, 'team', parsed.data)})`)
  }

  const service = await client.query("SELECT 1 FROM studio_documents WHERE collection='services' AND data->>'slug'=$1", [networkSecuritySlug])
  if (!service.rowCount) {
    const parsed = validateDocument('services', {
      title: networkSecurityTitle, slug: networkSecuritySlug, excerpt: networkSecurityExcerpt,
      category: 'Infrastruktur', order: 3, _status: 'published',
      content: textToRich(networkSecurityScope.map(([title, copy]) => `## ${title}\n\n${copy}`).join('\n\n')),
      deliverables: networkSecurityDeliverables.map((item, index) => ({ id: `network-security-${index + 1}`, item })),
      seo: { title: 'Jasa Network & Cyber Security di Bekasi', description: networkSecurityDescription },
    })
    if (!parsed.data) throw new Error(parsed.error)
    added.push(`${networkSecurityTitle} (#${await insertPublished(client, 'services', parsed.data)})`)
  }
  return added
}
