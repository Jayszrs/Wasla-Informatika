import Image from 'next/image'
import verifiedPosts from '@/shared/data/wasla-social-posts.json'
import type { SiteSetting } from '@/shared/content-types'
import type { Locale } from '@/shared/i18n'
import { seoImageSource } from '@/shared/media'
import { parseSocialLink, parseSocialPost, type SocialPlatform } from '@/shared/social-posts'
import styles from './social-gallery.module.css'

const channels = [
  { id: 'instagram', name: 'Instagram', profile: 'https://www.instagram.com/waslaformatika.id/' },
  { id: 'facebook', name: 'Facebook', profile: 'https://www.facebook.com/profile.php?id=61578055406538' },
  { id: 'tiktok', name: 'TikTok', profile: 'https://www.tiktok.com/@waslainformatika' },
] as const
const socialGlyphs: Record<SocialPlatform, string> = {
  instagram: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm10.5 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  facebook: 'M14 22v-9h3l.5-3H14V8.1c0-.9.3-1.5 1.7-1.5h1.9V3.9c-.4-.1-1.4-.2-2.6-.2-2.7 0-4.5 1.6-4.5 4.6V10H8v3h2.5v9H14Z',
  tiktok: 'M15.7 3a4.9 4.9 0 0 0 4.6 4.1v3.1a8.1 8.1 0 0 1-4.6-1.5v6.7a5.7 5.7 0 1 1-5.7-5.7c.3 0 .6 0 .9.1V13a2.6 2.6 0 1 0 1.7 2.4V3h3.1Z',
}

export function SocialGallery({ settings, locale }: { settings: Pick<SiteSetting, 'socials' | 'socialPosts'>; locale: Locale }) {
  const en = locale === 'en'
  const profiles = settings.socials?.flatMap(item => parseSocialLink(item.url) ?? []) ?? []
  const saved = settings.socialPosts?.map(item => ({
    url: item.url,
    title: item.title,
    thumbnail: seoImageSource(item.thumbnail),
  })) ?? []
  const defaults = verifiedPosts.map(item => ({ url: item.url, title: item.title[locale], thumbnail: item.thumbnail }))
  const posts = new Map<string, { url: string; title?: string | null; thumbnail?: string; platform: SocialPlatform }>()
  for (const item of [...saved, ...defaults]) {
    const social = parseSocialPost(item.url)
    if (!social) continue
    const path = social.url.pathname.replace(/\/$/, '')
    const postPath = social.platform === 'instagram' ? path.split('/').at(-1) : path
    const query = social.platform === 'facebook' ? social.url.searchParams : new URLSearchParams()
    const identifiers = ['id', 'story_fbid', 'fbid', 'v'].flatMap(key => query.has(key) ? [[key, query.get(key)!]] : [])
    const key = social.platform + ':' + postPath + ':' + new URLSearchParams(identifiers).toString()
    const previous = posts.get(key)
    if (previous) {
      previous.thumbnail ||= item.thumbnail
      previous.title ||= item.title
      continue
    }
    posts.set(key, { url: social.url.href, title: item.title, thumbnail: item.thumbnail, platform: social.platform })
  }

  return <section className={styles.section} id="media-sosial" aria-labelledby="social-title">
    <div className="wrap">
      <header className={styles.heading}>
        <h2 id="social-title">{en ? 'Wasla on social media' : 'Wasla di media sosial'}</h2>
        <nav className={styles.profiles} aria-label={en ? 'Wasla social accounts' : 'Akun media sosial Wasla'}>
          {channels.map(channel => {
            const profile = profiles.find(item => item.platform === channel.id)?.url.href ?? channel.profile
            return <a key={channel.id} className={styles.profile} href={profile} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d={socialGlyphs[channel.id]}/></svg>
              {channel.name}
            </a>
          })}
        </nav>
      </header>
      <div className={styles.grid}>
        {[...posts.values()].map(post => {
          const channel = channels.find(item => item.id === post.platform)!
          return <article className={styles.card} key={post.url} data-social-platform={post.platform} data-social-post="true">
            <a className={styles.link} href={post.url} target="_blank" rel="noopener noreferrer">
              {post.thumbnail && <div className={styles.cover}>
                <Image src={post.thumbnail} alt="" fill sizes="(max-width: 600px) 46vw, (max-width: 1000px) 31vw, 260px"/>
              </div>}
              <div className={styles.details}>
                <span>{channel.name}</span>
                <h3>{post.title || (en ? 'Open post on ' : 'Buka unggahan di ') + channel.name}</h3>
              </div>
            </a>
          </article>
        })}
      </div>
    </div>
  </section>
}
