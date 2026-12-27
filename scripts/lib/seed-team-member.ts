import { stat } from 'node:fs/promises'
import type { PoolClient } from 'pg'
import sharp from 'sharp'
import { validateDocument } from '../../src/backend/content-validation'

type TeamAddition = { name: string; filename: string; role: string; biography: string; order: number; previousRole: string; replacePhoto?: RegExp }

export const teamAdditions: Record<'faiz' | 'difa', TeamAddition> = {
  faiz: {
    name: 'Muhammad Faiz Satrio Adhi', filename: 'muhammad-faiz-satrio-adhi-cutout.webp',
    role: 'Full Stack Engineer', previousRole: 'Anggota Tim', order: 11,
    biography: 'Mengembangkan aplikasi dari antarmuka hingga API dan basis data. Faiz bekerja lintas bahasa pemrograman dan menyesuaikan teknologi dengan kebutuhan proyek.',
  },
  difa: {
    name: 'Difa Alfaruq', filename: 'difa-alfaruq-cutout.webp',
    role: 'UI/UX Specialist', previousRole: 'UI UX Designer', order: 12,
    biography: 'Merancang alur pengguna, prototipe interaktif, dan sistem desain. Difa juga menerjemahkan rancangan ke antarmuka web dengan teknologi frontend.',
    replacePhoto: /^difa-alfaruq(?:\.|-(?:folded|full|hd|linkedin)[.-])/i,
  },
}

export async function seedTeamMember(client: PoolClient, { name, filename, role, biography, order, previousRole, replacePhoto }: TeamAddition) {
  const url = `/images/team/${filename}`
  const { rows: [existing] } = await client.query(`
    SELECT member.id, member.data->>'role' AS role, member.data->>'photo' AS photo, media.data->>'filename' AS photo_filename,
      NOT (media.data ? 'url' OR media.data ? 'filename') AND
      EXISTS (SELECT 1 FROM studio_revisions WHERE collection='media'
        AND document_id=media.id AND actor='owner-request:team-member') AS incomplete_photo
    FROM studio_documents member
    LEFT JOIN studio_documents media ON media.collection='media' AND media.id::text=member.data->>'photo'
    WHERE member.collection='team' AND lower(trim(member.data->>'name'))=$1
    LIMIT 1 FOR UPDATE OF member
  `, [name.toLowerCase()])
  const replaceLegacy = replacePhoto && (!existing?.photo || replacePhoto.test(existing.photo_filename || ''))
  const updateRole = existing?.role === previousRole
  if (existing && !existing.incomplete_photo && !replaceLegacy && !updateRole) return false

  const file = `public${url}`
  const [{ width, height, hasAlpha }, { size: filesize }] = await Promise.all([sharp(file).metadata(), stat(file)])
  if (!width || !height || !hasAlpha) throw new Error('Expected a transparent team portrait.')
  const metadata = { filename, url, width, height, filesize, mimeType: 'image/webp' }

  let repaired = false
  if (existing?.incomplete_photo) {
    const { rows: [record] } = await client.query(`
      UPDATE studio_documents SET data=data||$2::jsonb, published=data||$2::jsonb, revision=revision+1, updated_at=now()
      WHERE collection='media' AND id=$1 AND NOT (data ? 'url' OR data ? 'filename') RETURNING data
    `, [existing.photo, metadata])
    if (record) await client.query("INSERT INTO studio_revisions(collection,document_id,data,actor) VALUES('media',$1,$2,'owner-request:team-member')", [existing.photo, record.data])
    repaired = Boolean(record)
  }

  async function insert(collection: 'media' | 'team', fields: Record<string, unknown>) {
    const parsed = validateDocument(collection, fields)
    if (!parsed.data) throw new Error(parsed.error)
    const data = collection === 'media' ? { ...parsed.data, ...metadata } : parsed.data
    const { rows: [document] } = await client.query('INSERT INTO studio_documents(collection,data,published) VALUES($1,$2,$2) RETURNING id', [collection, data])
    await client.query("INSERT INTO studio_revisions(collection,document_id,data,actor) VALUES($1,$2,$3,'owner-request:team-member')", [collection, document.id, data])
    return Number(document.id)
  }

  let photo: number | undefined
  if (!existing || replaceLegacy) {
    const media = await client.query("SELECT id FROM studio_documents WHERE collection='media' AND data->>'url'=$1 LIMIT 1", [url])
    photo = media.rows[0] ? Number(media.rows[0].id) : await insert('media', { alt: `Foto profil ${name}` })
  }
  if (existing) {
    if (!photo && !updateRole) return repaired
    const patch = { ...(photo && { photo, order }), ...(updateRole && { role, biography }) }
    const { rows: [updated] } = await client.query(`
      UPDATE studio_documents SET data=data||$2::jsonb, published=COALESCE(published,data)||$2::jsonb, revision=revision+1, updated_at=now()
      WHERE collection='team' AND id=$1 RETURNING data
    `, [existing.id, patch])
    await client.query("INSERT INTO studio_revisions(collection,document_id,data,actor) VALUES('team',$1,$2,'owner-request:team-member')", [existing.id, updated.data])
  } else await insert('team', { name, role, biography, order, photo })
  return true
}
