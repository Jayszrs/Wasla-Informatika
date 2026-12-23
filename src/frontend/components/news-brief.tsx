import { getNews } from '@/backend/news-feed'
import { type Locale } from '@/shared/i18n'
import { Arrow } from './icons'
import styles from './news-brief.module.css'

const labels = {
  tech: { id: 'Teknologi', en: 'Technology' },
  ai: { id: 'Kecerdasan buatan', en: 'Artificial intelligence' },
  general: { id: 'Berita umum', en: 'General news' },
}

export async function NewsBrief({ locale }: { locale: Locale }) {
  const feeds = (await getNews()).filter(feed => feed.items.length)
  const en = locale === 'en'
  const format = new Intl.DateTimeFormat(en ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' })
  return <section className={`wrap ${styles.brief}`} aria-labelledby="news-title">
    <div className={styles.heading}><h2 id="news-title">{en ? 'Latest news' : 'Kabar terkini'}</h2><p>{en ? 'Technology, AI and general news from the original publishers.' : 'Berita teknologi, AI, dan kabar umum dari penerbit aslinya.'}</p></div>
    {feeds.length ? <div className={styles.columns}>{feeds.map(feed => <div className={styles.column} key={feed.id}>
      <h3>{labels[feed.id][locale]}</h3>
      <ul>{feed.items.map(item => <li key={item.url}>
        <p>{feed.name} <span aria-hidden="true">·</span> <time dateTime={item.publishedAt}>{format.format(new Date(item.publishedAt))}</time></p>
        <a href={item.url} target="_blank" rel="noopener noreferrer">{item.title}<Arrow diagonal/></a>
      </li>)}</ul>
    </div>)}</div> : <p>{en ? 'The news feed is temporarily unavailable.' : 'Kabar terkini belum bisa dimuat.'}</p>}
  </section>
}
