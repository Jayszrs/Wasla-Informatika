import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { Arrow } from '@/frontend/components/icons'
import { StructuredData } from '@/frontend/components/structured-data'
import { getLocale } from '@/frontend/lib/locale'
import { localizedPageMeta, siteURL } from '@/frontend/lib/seo'
import { heroFilms, heroFilmPath } from '@/shared/hero-films'
import { localizedPath } from '@/shared/i18n'
import styles from './film.module.css'

const films = Object.values(heroFilms)
type Props = { params: Promise<{ slug: string }> }

async function getFilm(params: Props['params']) {
  const { slug } = await params
  const film = films.find(entry => entry.slug === slug)
  if (!film) notFound()
  return film
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [film, locale] = await Promise.all([getFilm(params), getLocale()])
  const copy = film[locale]
  const result = await localizedPageMeta(copy.title, copy.description, heroFilmPath(film), film.poster)
  return {
    ...result,
    openGraph: {
      ...result.openGraph,
      videos: [{ url: film.source, type: 'video/mp4' }],
    },
  }
}

export default async function FilmPage({ params }: Props) {
  const [film, locale] = await Promise.all([getFilm(params), getLocale()])
  const copy = film[locale]
  const en = locale === 'en'
  const canonical = siteURL() + localizedPath(heroFilmPath(film), locale)
  return <div className={`wrap ${styles.page}`}>
    <StructuredData data={{
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      '@id': canonical + '#video',
      name: copy.title,
      description: copy.description,
      url: canonical,
      thumbnailUrl: siteURL() + film.poster,
      contentUrl: siteURL() + film.source,
      uploadDate: film.uploaded + 'T00:00:00+07:00',
      duration: film.duration === 60 ? 'PT1M' : 'PT28S',
      inLanguage: 'id-ID',
      mainEntityOfPage: canonical,
      publisher: { '@id': siteURL() + '/#organization' },
    }}/>
    <h1>{copy.title}</h1>
    <video className={styles.player} poster={film.poster} preload="none" controls playsInline aria-label={copy.title}>
      <source src={film.source} type="video/mp4"/>
      <a href={film.source}>{en ? 'Open video' : 'Buka video'}</a>
    </video>
    <div className={styles.details}>
      <p>{copy.description}</p>
      <ul aria-label={en ? 'Topics in this film' : 'Topik dalam film'}>{copy.topics.map(topic => <li key={topic}>{topic}</li>)}</ul>
      <Link className="text-link" href={localizedPath(film.related, locale)}>{en ? 'Explore this topic at Wasla' : 'Lihat topik ini di Wasla'}<Arrow diagonal/></Link>
    </div>
    <nav className={styles.related} aria-label={en ? 'More Wasla films' : 'Film Wasla lainnya'}>
      <h2>{en ? 'More Wasla films' : 'Film Wasla lainnya'}</h2>
      {films.filter(item => item.slug !== film.slug).map(item => <Link href={localizedPath(heroFilmPath(item), locale)} key={item.slug}>{item[locale].title}<Arrow diagonal/></Link>)}
    </nav>
  </div>
}
