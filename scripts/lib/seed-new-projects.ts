import type { PoolClient } from 'pg'
import sharp from 'sharp'
import path from 'node:path'
import { stat } from 'node:fs/promises'
import projects from '../../src/shared/data/website-projects.json' with { type: 'json' }
import { validateDocument } from '../../src/backend/content-validation'

export async function seedNewProjects(client: PoolClient, onlySlug?: string) {
  const pending = []
  for (const [index, project] of projects.entries()) {
    if (onlySlug && project.slug !== onlySlug) continue
    const existing = await client.query("SELECT 1 FROM studio_documents WHERE collection='projects' AND data->>'slug'=$1", [project.slug])
    if (existing.rowCount) continue
    const { screens, ...content } = project
    const images = await Promise.all(screens.map(async screen => {
      const filename = `${project.slug}-${screen.name}.webp`
      const url = `/images/projects/new/${filename}`
      const file = path.join(process.cwd(), 'public', url)
      const [metadata, info] = await Promise.all([sharp(file).metadata(), stat(file)])
      if (!metadata.width || !metadata.height) throw new Error(`Invalid project image: ${filename}`)
      return { alt: screen.caption, caption: screen.caption, filename, url, mimeType: 'image/webp', width: metadata.width, height: metadata.height, filesize: info.size }
    }))
    pending.push({ content, images, order: 7 + index })
  }

  for (const { content, images, order } of pending) {
    const mediaIds = []
    for (const image of images) {
      const existing = (await client.query("SELECT id FROM studio_documents WHERE collection='media' AND data->>'url'=$1 LIMIT 1", [image.url])).rows[0]
      const id = existing?.id || (await client.query("INSERT INTO studio_documents(collection,data,published) VALUES('media',$1,$1) RETURNING id", [image])).rows[0].id
      mediaIds.push(Number(id))
    }
    const parsed = validateDocument('projects', {
      ...content, isConcept: false, featured: true, order, _status: 'published', technologies: [],
      thumbnail: mediaIds[0],
      gallery: mediaIds.map((image, index) => ({ id: `${content.slug}-${index}`, image, caption: images[index].caption })),
      seo: { title: content.title, description: content.excerpt, image: mediaIds[0] },
    })
    if (!parsed.data) throw new Error(`Invalid project ${content.slug}: ${parsed.error}`)
    const saved = (await client.query("INSERT INTO studio_documents(collection,data,published) VALUES('projects',$1,$1) RETURNING id", [parsed.data])).rows[0]
    await client.query("INSERT INTO studio_revisions(collection,document_id,data,actor) VALUES('projects',$1,$2,'owner-request:new-projects-2026-11')", [saved.id, parsed.data])
  }
  return pending.length
}
