import Image from 'next/image'
import creative from '../../../public/images/campaign/creative-studio.webp'
import web from '../../../public/images/campaign/web-studio.webp'
import workflow from '../../../public/images/campaign/workflow-characters.webp'
import type { SiteSetting } from '@/shared/content-types'
import type { Locale } from '@/shared/i18n'
import { seoImageSource } from '@/shared/media'
import { parseSocialLink, parseSocialPost, type SocialPlatform } from '@/shared/social-posts'
import { Arrow } from './icons'
import styles from './social-gallery.module.css'

const channels = [
  { id: 'instagram', name: 'Instagram', profile: 'https://www.instagram.com/waslaformatika.id/', artwork: web },
  { id: 'facebook', name: 'Facebook', profile: 'https://www.facebook.com/profile.php?id=61578055406538', artwork: workflow },
  { id: 'tiktok', name: 'TikTok', profile: 'https://www.tiktok.com/@waslainformatika', artwork: creative },
] as const
const socialGlyphs: Record<SocialPlatform, string> = {
  instagram: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm10.5 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  facebook: 'M14 22v-9h3l.5-3H14V8.1c0-.9.3-1.5 1.7-1.5h1.9V3.9c-.4-.1-1.4-.2-2.6-.2-2.7 0-4.5 1.6-4.5 4.6V10H8v3h2.5v9H14Z',
  tiktok: 'M15.7 3a4.9 4.9 0 0 0 4.6 4.1v3.1a8.1 8.1 0 0 1-4.6-1.5v6.7a5.7 5.7 0 1 1-5.7-5.7c.3 0 .6 0 .9.1V13a2.6 2.6 0 1 0 1.7 2.4V3h3.1Z',
}

export function SocialGallery({ settings, locale }: { settings: Pick<SiteSetting, 'socials' | 'socialPosts'>; locale: Locale }) {
  const en = locale === 'en'
  const profiles = settings.socials?.flatMap(item => parseSocialLink(item.url) ?? []) ?? []
  const posts = settings.socialPosts?.flatMap(item => {
    const social = parseSocialPost(item.url)
    return social ? [{ ...item, platform: social.platform, href: social.url.href }] : []
  }) ?? []

  return <section className={styles.section} id="media-sosial" aria-labelledby="social-title">
    <div className="wrap">
      <header className={styles.heading}>
        <h2 id="social-title">{en ? 'Wasla on social media' : 'Wasla di media sosial'}</h2>
        <p>{en ? 'Follow Wasla projects and updates on Instagram, Facebook and TikTok.' : 'Ikuti karya dan kabar Wasla di Instagram, Facebook, dan TikTok.'}</p>
      </header>
      <div className={styles.grid}>
        {channels.flatMap(channel => {
          const profile = profiles.find(item => item.platform === channel.id)?.url ?? new URL(channel.profile)
          const username = channel.id === 'facebook' ? undefined : profile.pathname.match(/^\/@?([\w.]+)\/?$/)?.[1]
          const handle = username ? '@' + username : 'Wasla Informatika'
          const entries = [...new Map(posts.filter(item => item.platform === channel.id).map(item => [item.href, item])).values()]
          const cards = entries.length ? entries : [{ href: profile.href, title: null, thumbnail: null }]

          return cards.map(card => {
            const isPost = entries.length > 0
            const image = seoImageSource(card.thumbnail)
            const action = isPost ? (en ? 'View post' : 'Lihat postingan') : (en ? 'Open profile' : 'Buka profil')
            return <article className={styles.card} key={card.href} data-social-platform={channel.id} data-social-post={isPost}>
              <a className={styles.link} href={card.href} target="_blank" rel="noopener noreferrer" aria-label={`${action} ${channel.name}${card.title ? ' · ' + card.title : ''}`}>
                <div className={styles.channel}>
                  <span className={styles.icon} aria-hidden="true"><svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor"><path d={socialGlyphs[channel.id]}/></svg></span>
                  <h3>{channel.name}</h3>
                  <span className={styles.handle}>{handle}</span>
                </div>
                <div className={styles.cover}>
                  <Image src={image ?? channel.artwork} alt="" fill sizes="(max-width: 600px) 93vw, (max-width: 900px) 46vw, 355px" className={!image ? styles.illustration : undefined}/>
                </div>
                <div className={styles.details}>
                  {card.title && <strong>{card.title}</strong>}
                  <span className={styles.action}>{action}<Arrow diagonal/></span>
                </div>
              </a>
            </article>
          })
        })}
      </div>
    </div>
  </section>
}
