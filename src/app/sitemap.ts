import type { MetadataRoute } from 'next'
import { getServices, getProjects, getPosts, getTeam } from '@/backend/cms'
import { bekasiWebsiteProjects, bekasiWebsiteSEO, seoContentUpdatedAt, siteURL } from '@/frontend/lib/seo'
import { localServicePages } from '@/frontend/lib/local-service-pages'
import { localizedPath } from '@/shared/i18n'
import { teamPath } from '@/shared/team-profiles'
import { showcaseArticleModified } from '@/shared/showcase'
import { explainerPublished, heroFilms, heroFilmPath } from '@/shared/hero-films'
import { indonesiaIT } from '@/shared/it-service-area'
import { accountingConsulting } from '@/shared/accounting-consulting'
export const dynamic = 'force-dynamic'
const servicePageDates: Record<string, string> = {
  'website-development': indonesiaIT.updatedAt,
  'it-consultation': indonesiaIT.updatedAt,
  'custom-software': indonesiaIT.updatedAt,
  'web-application': indonesiaIT.updatedAt,
}
const pageDates: Record<string, string> = {
  '/': indonesiaIT.updatedAt,
  '/tentang-kami': accountingConsulting.updatedAt,
  '/e-learning': '2026-12-23',
  '/karier': '2026-12-23',
  '/portofolio': '2026-12-23',
  '/insights': '2026-12-23',
  '/kontak': '2026-12-23',
  '/cara-membuat-website': seoContentUpdatedAt,
  '/paket-website': '2026-12-23',
  [bekasiWebsiteSEO.path]: bekasiWebsiteSEO.updatedAt,
  [indonesiaIT.path]: indonesiaIT.updatedAt,
  [accountingConsulting.path]: accountingConsulting.updatedAt,
}
function latestDate(...dates: string[]) {
  return dates.reduce((latest, date) => Date.parse(date) > Date.parse(latest) ? date : latest)
}
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, projects, posts, team] = await Promise.all([getServices(), getProjects(), getPosts(), getTeam()])
  const base = siteURL()
  const pages = [ ...['/', '/tentang-kami', '/paket-website', '/portofolio', '/insights', '/e-learning', '/karier', '/cara-membuat-website', '/kontak', '/privasi', bekasiWebsiteSEO.path, indonesiaIT.path, accountingConsulting.path].map(p => ({ url: `${base}${p}`, lastModified: pageDates[p] })),
    ...Object.values(localServicePages).map(page => ({ url: base + page.path, lastModified: page.updatedAt })),
    ...team.docs.map(member => ({ url: base + teamPath(member), lastModified: latestDate(member.updatedAt, accountingConsulting.updatedAt) })),
    ...services.docs.filter(s => s.slug !== accountingConsulting.slug).map(s => {
      const pageDate = servicePageDates[s.slug]
      return { url: `${base}/layanan/${s.slug}`, lastModified: pageDate && Date.parse(s.updatedAt) < Date.parse(pageDate) ? pageDate : s.updatedAt }
    }),
    ...projects.docs.map(p => ({
      url: `${base}/portofolio/${p.slug}`,
      lastModified: latestDate(p.updatedAt, accountingConsulting.updatedAt, ...(!p.isConcept && bekasiWebsiteProjects.includes(p.slug) ? [bekasiWebsiteSEO.updatedAt] : [])),
    })),
    ...posts.docs.map(p => ({ url: `${base}/insights/${p.slug}`, lastModified: showcaseArticleModified(p.slug, p.updatedAt) })),
  ]
  const localizedPages = pages.flatMap(page => {
    const path = new URL(page.url).pathname
    const languages = { 'id-ID': `${base}${localizedPath(path, 'id')}`, 'en-US': `${base}${localizedPath(path, 'en')}`, 'x-default': `${base}${localizedPath(path, 'id')}` }
    return [{ ...page, alternates: { languages } }, { ...page, url: languages['en-US'], alternates: { languages } }]
  })
  return [...localizedPages, ...Object.values(heroFilms).flatMap(film => {
    const path = heroFilmPath(film)
    const id = base + path
    const en = base + localizedPath(path, 'en')
    const alternates = { languages: { 'id-ID': id, 'en-US': en, 'x-default': id } }
    return [
      { url: id, alternates, lastModified: explainerPublished, videos: [{
        title: film.id.title,
        description: film.id.description,
        thumbnail_loc: base + film.poster,
        content_loc: base + film.source,
        duration: film.duration,
        publication_date: film.uploaded + 'T00:00:00+07:00',
      }] },
      { url: en, alternates, lastModified: explainerPublished },
    ]
  })]
}
