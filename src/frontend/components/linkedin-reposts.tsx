import Image from 'next/image'
import { getLinkedInReposts } from '@/backend/linkedin-feed'
import type { Locale } from '@/shared/i18n'
import { Arrow, LinkedInIcon } from './icons'
import styles from './resource-directory.module.css'

export async function LinkedInReposts({ locale }: { locale: Locale }) {
  const reposts = await getLinkedInReposts()
  if (!reposts.length) return null
  const en = locale === 'en'
  const date = new Intl.DateTimeFormat(en ? 'en-GB' : 'id-ID', { dateStyle: 'medium', timeZone: 'Asia/Jakarta' })
  return <section className={`wrap ${styles.reposts}`} aria-labelledby="linkedin-reposts">
    <h2 id="linkedin-reposts">{en ? 'Latest LinkedIn reposts' : 'Repost LinkedIn terbaru'}</h2>
    <div className={styles.grid}>{reposts.map(item => <article className={`${styles.card} ${styles.repost}`} key={item.url}>
      {item.image && <div className={styles.repostImage}><Image fill alt={item.image.alt} src={item.image.url} unoptimized sizes="(max-width: 680px) 100vw, 33vw"/></div>}
      <div className={styles.meta}><LinkedInIcon/><time dateTime={item.publishedAt}>{date.format(new Date(item.publishedAt))}</time></div>
      <h3>{item.title}</h3>
      {item.commentary && item.commentary !== item.title && <p className={styles.commentary}>{item.commentary}</p>}
      {item.originalText && item.originalText !== item.title && <details><summary>{en ? 'Details from the original post' : 'Detail postingan asli'}</summary><p className={styles.commentary}>{item.originalText}</p></details>}
      <a className={styles.cardLink} href={item.url} target="_blank" rel="noopener noreferrer">{en ? 'Open on LinkedIn' : 'Buka di LinkedIn'}<Arrow diagonal/></a>
    </article>)}</div>
  </section>
}
