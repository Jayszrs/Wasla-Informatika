import type { PoolClient } from 'pg'
import { stat } from 'node:fs/promises'
import path from 'node:path'
import { validateDocument } from '../../src/backend/content-validation'
import { textToRich } from '../../src/shared/rich-text'
import { showcases, showcaseArticleSlug } from '../../src/shared/showcase'
import captures from '../../src/shared/data/showcase-captures.json'

const actor = 'owner-request:project-showcase-2026-12'
const publishedAt = '2026-12-13T12:00:00+07:00'
type Collection = 'projects' | 'posts'
type Document = Record<string, unknown>
type Screen = { src: string; caption: string; width: number; height: number }

async function mediaId(client: PoolClient, screen: Screen, blobURL?: string) {
  const existing = await client.query("SELECT id, data->>'blobURL' AS blob_url FROM studio_documents WHERE collection='media' AND data->>'url'=$1 LIMIT 1", [screen.src])
  const current = existing.rows[0]
  if (current) {
    if (blobURL && current.blob_url !== blobURL) {
      const values = JSON.stringify({ blobURL, width: screen.width, height: screen.height })
      await client.query("UPDATE studio_documents SET data=data||$2::jsonb,published=published||$2::jsonb,revision=revision+1,updated_at=now() WHERE collection='media' AND id=$1", [current.id, values])
    }
    return Number(current.id)
  }
  const file = path.join(process.cwd(), 'public', screen.src)
  const info = await stat(file)
  const data = { alt: screen.caption, caption: screen.caption, filename: path.basename(file), url: screen.src,
    width: screen.width, height: screen.height, filesize: info.size, mimeType: 'image/webp', ...(blobURL ? { blobURL } : {}) }
  const result = await client.query("INSERT INTO studio_documents(collection,data,published) VALUES('media',$1,$1) RETURNING id", [data])
  return Number(result.rows[0].id)
}

async function publish(client: PoolClient, collection: Collection, slug: string, data: Document) {
  const checked = validateDocument(collection, data)
  if (!checked.data) throw Error(collection + ' ' + slug + ': ' + checked.error)

  const { rows: [existing] } = await client.query(
    'SELECT id, data, published FROM studio_documents WHERE collection=$1 AND data->>\'slug\'=$2 FOR UPDATE', [collection, slug],
  )
  if (existing) {
    const previous = await client.query('SELECT 1 FROM studio_revisions WHERE collection=$1 AND document_id=$2 AND actor=$3', [collection, existing.id, actor])
    if (previous.rowCount || !existing.published) return false
    // Preserve extra fields and any independent Studio draft while refreshing the requested release fields.
    const nextDraft = { ...existing.data, ...checked.data, _status: existing.data._status }
    const nextPublic = { ...existing.published, ...checked.data }
    await client.query('UPDATE studio_documents SET data=$3,published=$4,revision=revision+1,updated_at=now() WHERE collection=$1 AND id=$2', [collection, existing.id, nextDraft, nextPublic])
    await client.query('INSERT INTO studio_revisions(collection,document_id,data,actor) VALUES($1,$2,$3,$4)', [collection, existing.id, existing.data, actor])
    return true
  }
  const { rows: [created] } = await client.query('INSERT INTO studio_documents(collection,data,published) VALUES($1,$2,$2) RETURNING id', [collection, checked.data])
  await client.query('INSERT INTO studio_revisions(collection,document_id,data,actor) VALUES($1,$2,$3,$4)', [collection, created.id, checked.data, actor])
  return true
}

export async function seedShowcase(client: PoolClient, blobs = new Map<string, string>()) {
  let projectCount = 0
  let postCount = 0
  for (const [index, work] of showcases.entries()) {
    const screens = (captures as Record<string, Screen[]>)[work.slug]
    if (!screens?.length) throw Error('Screenshot missing for ' + work.slug)
    const ids = []
    for (const screen of screens) ids.push(await mediaId(client, screen, blobs.get(screen.src)))
    const [image] = ids
    const created = await publish(client, 'projects', work.slug, {
      slug: work.slug, title: work.title, category: work.category, externalLink: work.externalLink,
      excerpt: work.excerpt[0], challenge: work.challenge[0], solution: work.solution[0], results: work.results[0],
      thumbnail: image, gallery: ids.map((id, i) => ({ id: work.slug + '-' + i, image: id, caption: screens[i].caption })),
      featured: true, isConcept: false, order: 20 + index, _status: 'published',
      ...(work.technologies && { technologies: work.technologies.map(name => ({ name })) }),
      seo: { title: work.title, description: work.excerpt[0], image },
    })
    if (created) projectCount++

    const slug = showcaseArticleSlug(work.slug)
    const content = textToRich([
      '## Kebutuhan pengguna', work.challenge[0],
      '## Cara kerja solusi', work.solution[0],
      '## Hasil dan dokumentasi', work.results[0],
    ].join('\n\n'))
    if (await publish(client, 'posts', slug, {
      slug, title: work.article[0], excerpt: work.excerpt[0], category: 'Studi Kasus',
      content, image, publishedAt, _status: 'published',
      tags: [{ tag: work.category }, { tag: work.title }],
      seo: { title: work.article[0], description: work.excerpt[0], image },
    })) postCount++
  }
  return { projects: projectCount, articles: postCount }
}
