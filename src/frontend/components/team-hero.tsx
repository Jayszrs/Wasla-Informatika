import Image from 'next/image'
import Link from 'next/link'
import type { Team } from '@/shared/content-types'
import { mediaSource } from '@/shared/media'
import { teamPath, teamPortrait, teamSlug } from '@/shared/team-profiles'
import { Arrow, Icon } from './icons'
import { ServerTranslation } from './server-translation'
import { HeroCarousel } from './hero-carousel'
import styles from './team-hero.module.css'

const foldedPortraits = new Set(['subandri', 'ahmad-suroso', 'jaelani-surya-saputra', 'al-hafiz', 'laksa', 'bayu-saputra', 'adelya-amanda', 'difa-alfaruq'])

export function TeamHero({ members, title, copy }: { members: Team[]; title: string; copy: string }) {
  const leads = ['subandri', 'ahmad-suroso']
  const leaders = leads.flatMap(slug => members.find(member => teamSlug(member.name) === slug) || [])
  const team = members.filter(member => !leaders.includes(member))
  const middle = Math.ceil(team.length / 2)
  const lineup = [...team.slice(0, middle), ...leaders, ...team.slice(middle)]
  return <HeroCarousel><ServerTranslation><div className={styles.hero}>
    <Image className={styles.backdrop} src="/images/campaign/digital-transformation.webp" alt="" fill sizes="100vw" preload/>
    <div className={'wrap ' + styles.inner}>
      <div className={styles.copy}>
        <h1>{title}</h1>
        <p>{copy}</p>
        <div className={styles.actions}>
          <Link href="#featured-works"><Icon name="grid"/>Jelajahi project<Arrow diagonal/></Link>
          <Link href="/kontak"><Icon name="mail"/>Mulai konsultasi</Link>
        </div>
      </div>
      {!!lineup.length && <ul className={styles.lineup} aria-label="Tim Wasla Informatika">
        {lineup.map(member => {
          const centred = leaders.includes(member)
          const slug = teamSlug(member.name)
          const portraitSlug = slug.startsWith('al-hafiz-') ? 'al-hafiz' : slug.includes('lakchamana') ? 'laksa' : slug
          const original = teamPortrait(member)
          const prepared = foldedPortraits.has(portraitSlug)
          const src = prepared ? `/images/team/${portraitSlug}-full.webp` : original?.url
          return <li key={member.id} className={centred ? styles.lead : undefined}>
            <Link href={teamPath(member)} className={styles.person}>
              <span className={styles.portrait}>{src
                ? <Image src={mediaSource(src)} alt="" width={270} height={560} sizes="(max-width: 650px) 33vw, 16vw" loading="eager" unoptimized={prepared}/>
                : <Icon name="person" size={64}/>}</span>
              <span className={styles.identity}><strong>{member.name}</strong><span>{member.role}</span></span>
            </Link>
          </li>
        })}
      </ul>}
    </div>
  </div></ServerTranslation></HeroCarousel>
}
