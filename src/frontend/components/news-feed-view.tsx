'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import type { Locale } from '@/shared/i18n'
import { newsRefreshSeconds, type NewsFeed } from '@/shared/news'
import { Arrow, Icon } from './icons'
import styles from './news-brief.module.css'

const labels = {
  tech: { id: 'Teknologi', en: 'Technology' },
  ai: { id: 'Kecerdasan buatan', en: 'Artificial intelligence' },
  general: { id: 'Berita umum', en: 'General news' },
}
const previewPhotos = { tech: 'portfolio', ai: 'learning', general: 'insights' } as const
const categoryIcons = { tech: 'monitor', ai: 'code', general: 'article' } as const
const refreshInterval = newsRefreshSeconds * 1000

function NewsPicture({ source, fallback, lead, category }: {
  source?: string; fallback: string; lead: boolean; category: NewsFeed['id']
}) {
  const [failed, setFailed] = useState(false)
  return <span className={styles.picture}>
    <Icon name={categoryIcons[category]} size={25}/>
    <Image src={failed ? fallback : source ?? fallback} alt="" fill
      loading={lead ? 'eager' : 'lazy'}
      sizes={lead ? '(max-width: 590px) 90vw, (max-width: 900px) 46vw, 30vw' : '112px'}
      onError={() => setFailed(true)}/>
  </span>
}

export function NewsFeedView({ locale, initialFeeds }: { locale: Locale; initialFeeds: NewsFeed[] }) {
  const [feeds, setFeeds] = useState(initialFeeds)
  useEffect(() => {
    const controller = new AbortController()
    let lastCheck = Date.now()
    async function refresh() {
      if (document.hidden || Date.now() - lastCheck < refreshInterval) return
      lastCheck = Date.now()
      try {
        const response = await fetch('/api/news', { signal: controller.signal })
        if (!response.ok) return
        const next: NewsFeed[] = await response.json()
        if (controller.signal.aborted) return
        setFeeds(previous => next.map(feed => feed.items.length ? feed : previous.find(item => item.id === feed.id) ?? feed))
      } catch { /* Keep the stories already visible while a refresh is unavailable. */ }
    }
    const timer = window.setInterval(refresh, refreshInterval)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      controller.abort()
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  const visible = feeds.filter(feed => feed.items.length)
  const en = locale === 'en'
  const format = new Intl.DateTimeFormat(en ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' })
  return <section className={`wrap ${styles.brief}`} aria-labelledby="news-title">
    <div className={styles.heading}>
      <div><h2 id="news-title">{en ? 'Latest news' : 'Kabar terkini'}</h2><p>{en ? 'Technology, AI and general news updated from the original publishers.' : 'Berita teknologi, AI, dan kabar umum yang diperbarui dari penerbit aslinya.'}</p></div>
      <Image className={styles.characters} src="/images/campaign/news-characters.webp" alt="" width={480} height={360} sizes="(max-width: 620px) 104px, 172px"/>
    </div>
    {visible.length ? <div className={styles.columns}>{visible.map(feed => <div className={styles.column} key={feed.id}>
      <h3><Icon name={categoryIcons[feed.id]} size={18}/>{labels[feed.id][locale]}</h3>
      <ul>{feed.items.map((item, index) => <li key={item.url}>
        <a className={styles.story} href={item.url} target="_blank" rel="noopener noreferrer">
          <NewsPicture key={item.image} source={item.image} fallback={`/images/hero-photos/${previewPhotos[feed.id]}.webp`} lead={index === 0} category={feed.id}/>
          <span className={styles.storyCopy}>
            <span className={styles.metadata}>{item.publisher} <span aria-hidden="true">·</span> <time dateTime={item.publishedAt}>{format.format(new Date(item.publishedAt))}</time></span>
            <span className={styles.headline}>{item.title}<Arrow diagonal/></span>
          </span>
        </a>
      </li>)}</ul>
    </div>)}</div> : <p>{en ? 'The news feed is temporarily unavailable.' : 'Kabar terkini belum bisa dimuat.'}</p>}
  </section>
}
