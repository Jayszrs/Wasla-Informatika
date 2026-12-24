import Image from 'next/image'
import { getNews } from '@/backend/news-feed'
import { type Locale } from '@/shared/i18n'
import { Arrow, Icon } from './icons'
import styles from './news-brief.module.css'

const labels = {
  tech: { id: 'Teknologi', en: 'Technology' },
  ai: { id: 'Kecerdasan buatan', en: 'Artificial intelligence' },
  general: { id: 'Berita umum', en: 'General news' },
}
const previewPhotos = { tech: 'portfolio', ai: 'learning', general: 'insights' } as const
const categoryIcons = { tech: 'monitor', ai: 'code', general: 'article' } as const

export async function NewsBrief({ locale }: { locale: Locale }) {
  const feeds = (await getNews()).filter(feed => feed.items.length)
  const en = locale === 'en'
  const format = new Intl.DateTimeFormat(en ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' })
  return <section className={`wrap ${styles.brief}`} aria-labelledby="news-title">
    <div className={styles.heading}>
      <div><h2 id="news-title">{en ? 'Latest news' : 'Kabar terkini'}</h2><p>{en ? 'Technology, AI and general news from the original publishers.' : 'Berita teknologi, AI, dan kabar umum dari penerbit aslinya.'}</p></div>
      <Image className={styles.characters} src="/images/campaign/news-characters.webp" alt="" width={480} height={360} sizes="(max-width: 620px) 104px, 172px"/>
    </div>
    {feeds.length ? <div className={styles.columns}>{feeds.map(feed => <div className={styles.column} key={feed.id}>
      <h3><Icon name={categoryIcons[feed.id]} size={18}/>{labels[feed.id][locale]}</h3>
      <ul>{feed.items.map((item, index) => <li key={item.url}>
        <a className={styles.story} href={item.url} target="_blank" rel="noopener noreferrer">
          <span className={styles.picture}><Image src={item.image ?? `/images/hero-photos/${previewPhotos[feed.id]}.webp`} alt="" fill sizes={index === 0 ? '(max-width: 700px) 90vw, 30vw' : '112px'}/></span>
          <span className={styles.storyCopy}>
            <span className={styles.metadata}>{feed.name} <span aria-hidden="true">·</span> <time dateTime={item.publishedAt}>{format.format(new Date(item.publishedAt))}</time></span>
            <span className={styles.headline}>{item.title}<Arrow diagonal/></span>
          </span>
        </a>
      </li>)}</ul>
    </div>)}</div> : <p>{en ? 'The news feed is temporarily unavailable.' : 'Kabar terkini belum bisa dimuat.'}</p>}
  </section>
}
