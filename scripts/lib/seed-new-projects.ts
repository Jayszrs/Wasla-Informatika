import type { PoolClient } from 'pg'
import sharp from 'sharp'
import path from 'node:path'
import { stat } from 'node:fs/promises'
import projects from '../../src/shared/data/website-projects.json' with { type: 'json' }
import { validateDocument } from '../../src/backend/content-validation'

type ProjectVersion = {
  externalLink?: string | null
  seo?: Record<string, unknown>
  [key: string]: unknown
}

const isOldKiyometa = (version: ProjectVersion | null) => version?.externalLink === 'https://kiyometa.rf.gd/index.php'
  || (version?.title === 'Kiyometa' && version.category === 'Aplikasi Web' && !version.externalLink)

export async function seedNewProjects(client: PoolClient, onlySlug?: string) {
  const pending = []
  for (const [index, project] of projects.entries()) {
    if (onlySlug && project.slug !== onlySlug) continue
    const { rows: [existing] } = await client.query<{ id: string; data: ProjectVersion; published: ProjectVersion | null }>(
      "SELECT id,data,published FROM studio_documents WHERE collection='projects' AND data->>'slug'=$1 FOR UPDATE", [project.slug])
    if (existing && (project.slug !== 'kiyometa' || (!isOldKiyometa(existing.data) && !isOldKiyometa(existing.published)))) continue
    const { screens, authenticatedCapture: _authenticatedCapture, ...content } = project
    const images = await Promise.all(screens.map(async screen => {
      const filename = `${project.slug}-${screen.name}.webp`
      const url = `/images/projects/new/${filename}`
      const file = path.join(process.cwd(), 'public', url)
      const [metadata, info] = await Promise.all([sharp(file).metadata(), stat(file)])
      if (!metadata.width || !metadata.height) throw new Error(`Invalid project image: ${filename}`)
      return { alt: screen.caption, caption: screen.caption, filename, url, mimeType: 'image/webp', width: metadata.width, height: metadata.height, filesize: info.size }
    }))
    pending.push({ content, images, order: 7 + index, existing })
  }

  for (const { content, images, order, existing } of pending) {
    const mediaIds = []
    for (const image of images) {
      const existing = (await client.query("SELECT id FROM studio_documents WHERE collection='media' AND data->>'url'=$1 LIMIT 1", [image.url])).rows[0]
      const id = existing?.id || (await client.query("INSERT INTO studio_documents(collection,data,published) VALUES('media',$1,$1) RETURNING id", [image])).rows[0].id
      mediaIds.push(Number(id))
    }
    const showcase = {
      ...content,
      thumbnail: mediaIds[0],
      gallery: mediaIds.map((image, index) => ({ id: `${content.slug}-${index}`, image, caption: images[index].caption })),
      seo: { title: content.title, description: content.excerpt, image: mediaIds[0] },
    }
    if (existing) {
      const refresh = (version: ProjectVersion | null) => version && isOldKiyometa(version)
        ? { ...version, ...showcase, seo: { ...version.seo, ...showcase.seo } }
        : version
      const data = refresh(existing.data)
      await client.query("UPDATE studio_documents SET data=$2,published=$3,revision=revision+1,updated_at=now() WHERE collection='projects' AND id=$1", [existing.id, data, refresh(existing.published)])
      await client.query("INSERT INTO studio_revisions(collection,document_id,data,actor) VALUES('projects',$1,$2,'owner-request:kiyometa-portfolio-refresh')", [existing.id, data])
      continue
    }
    const parsed = validateDocument('projects', {
      ...showcase, isConcept: false, featured: true, order, _status: 'published', technologies: [],
    })
    if (!parsed.data) throw new Error(`Invalid project ${content.slug}: ${parsed.error}`)
    const saved = (await client.query("INSERT INTO studio_documents(collection,data,published) VALUES('projects',$1,$1) RETURNING id", [parsed.data])).rows[0]
    await client.query("INSERT INTO studio_revisions(collection,document_id,data,actor) VALUES('projects',$1,$2,'owner-request:new-projects-2026-11')", [saved.id, parsed.data])
  }
  return pending.length
}
