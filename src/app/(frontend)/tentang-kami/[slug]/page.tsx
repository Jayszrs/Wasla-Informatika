import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getProjects, getServices, getTeam } from '@/backend/cms'
import { Arrow, Icon, LinkedInIcon } from '@/frontend/components/icons'
import { WhatsAppIcon } from '@/frontend/components/contact-cards'
import { ServerTranslation } from '@/frontend/components/server-translation'
import { StructuredData } from '@/frontend/components/structured-data'
import { TeamHeroMotion } from '@/frontend/components/team-hero-motion'
import { MediaImage } from '@/frontend/components/ui'
import { getLocale } from '@/frontend/lib/locale'
import { localizedPageMeta, siteURL } from '@/frontend/lib/seo'
import { technologyBrand } from '@/frontend/lib/technologies'
import { teamProfiles } from '@/shared/contacts'
import type { Team } from '@/shared/content-types'
import { localizedPath, translate } from '@/shared/i18n'
import { mediaSource } from '@/shared/media'
import { networkSecuritySlug } from '@/shared/network-security'
import { teamDetails, teamFilm, teamPath, teamPortrait } from '@/shared/team-profiles'
import { accountingConsulting } from '@/shared/accounting-consulting'
import styles from './profile.module.css'

type Props = { params: Promise<{ slug: string }> }

async function findMember({ params }: Props) {
  const [{ slug }, { docs }] = await Promise.all([params, getTeam()])
  return docs.find(member => teamPath(member) === '/tentang-kami/' + slug)
}

export async function generateMetadata(props: Props) {
  const [member, locale] = await Promise.all([findMember(props), getLocale()])
  return member ? localizedPageMeta(member.name + ' | ' + translate(member.role, locale), member.biography, teamPath(member), teamPortrait(member)?.url || undefined) : {}
}

function TechnologyTags({ items, kind }: { items: NonNullable<Team['stack']>; kind: 'code' | 'tools' }) {
  return <ul className={styles.tags}>{items.map(item => {
    const brand = technologyBrand(item.name)
    return <li key={item.id || item.name}>{brand ? <Image src={'/images/technology/' + brand[0] + '.svg'} width={18} height={18} alt="" unoptimized/> : <Icon name={kind} size={17}/>} {item.name}</li>
  })}</ul>
}

function ProfileTools({ title, items, kind }: { title: string; items: NonNullable<Team['stack']>; kind: 'code' | 'tools' }) {
  return <section className={styles.section}>
    <h2><Icon name={kind}/>{title}</h2>
    <TechnologyTags items={items} kind={kind}/>
  </section>
}

export default async function Page(props: Props) {
  const [member, { docs: projects }, { docs: services }, locale] = await Promise.all([findMember(props), getProjects(), getServices(), getLocale()])
  if (!member) notFound()
  const [person] = teamProfiles([member])
  const { experience, projects: assignments, stack, tools, focus, roleToolkit, sources } = teamDetails(member)
  const isSubandri = teamPath(member) === '/tentang-kami/subandri'
  const hasService = isSubandri && services.some(service => service.slug === networkSecuritySlug)
  const photo = teamPortrait(member)
  const film = teamFilm(member)
  const isAccounting = teamPath(member) === accountingConsulting.profilePath
  const hasContact = Boolean(person.href || person.linkedin || member.email)
  const profileURL = siteURL() + localizedPath(teamPath(member), locale)

  return <ServerTranslation><>
    <StructuredData data={{ '@context': 'https://schema.org', '@type': 'ProfilePage', url: profileURL,
      dateCreated: member.createdAt, dateModified: member.updatedAt,
      mainEntity: { '@type': 'Person', name: person.name, jobTitle: translate(person.role, locale), description: translate(member.biography, locale),
        '@id': profileURL + '#person', url: profileURL, worksFor: { '@id': `${siteURL()}/#organization` },
        ...(photo?.url ? { image: new URL(mediaSource(photo.url), siteURL()).href } : {}),
        ...(person.linkedin ? { sameAs: [person.linkedin] } : {}),
      },
    }}/>
    <section className={styles.hero} data-cover-header aria-labelledby="member-name">
      <div className={`wrap ${styles.heroLayout}`} data-media={Boolean(film || photo?.url)}>
        <header className={styles.header}>
          <Link className={styles.heroBack} href="/tentang-kami#tim-wasla"><Arrow/>Kembali ke tim</Link>
          <h1 id="member-name">{person.name}</h1>
          <p>{person.role}</p>
        </header>
        {(film || photo?.url) && <div className={styles.stage} data-portrait-stage>
          {film ? <TeamHeroMotion slug={film} en={locale === 'en'}/> :
            <MediaImage className={styles.heroPortrait} media={photo} sizes="(max-width: 820px) 82vw, 45vw" priority/>}
        </div>}
      </div>
    </section>
    <div className={'wrap ' + styles.profile}>
    <div className={styles.layout} data-contact={hasContact}>
      {hasContact && <aside className={styles.contact} aria-label={locale === 'en' ? 'Profile contacts' : 'Kontak anggota'}>
        {person.href && <a href={person.href} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={20}/>Hubungi via WhatsApp</a>}
        {person.linkedin && <a href={person.linkedin} target="_blank" rel="noopener noreferrer"><LinkedInIcon/>LinkedIn</a>}
        {member.email && <a href={'mailto:' + member.email}><Icon name="mail"/>{member.email}</a>}
      </aside>}
      <div className={styles.body}>
        <p className={styles.summary}>{member.biography}</p>
        {!!focus?.length && <section className={styles.focus}>
            <h2>Fokus pekerjaan</h2>
            <ul className={styles.tags}>{focus.map(item => <li key={item}>{item}</li>)}</ul>
        </section>}
        {!!experience?.some(item => item.title !== member.role || item.detail !== member.biography) && <section className={styles.section}>
          <h2><Icon name="case"/>Pengalaman profesional</h2>
          <ul className={styles.entries}>{experience.map(item => <li key={item.id || item.title}><h3>{item.title}</h3>{item.detail && item.detail !== member.biography && <p>{item.detail}</p>}</li>)}</ul>
        </section>}
        {!!assignments?.length && <section className={styles.section}>
          <h2><Icon name="grid"/>Project yang ditangani</h2>
          <ul className={styles.entries}>{assignments.map(item => {
            const href = item.href && (!item.href.startsWith('/portofolio/') || projects.some(project => item.href === '/portofolio/' + project.slug)) ? item.href : undefined
            return <li key={item.id || item.title}><h3>{href ? <Link href={href}>{item.title}<Arrow diagonal/></Link> : item.title}</h3>{item.detail && <p>{item.detail}</p>}</li>
          })}</ul>
        </section>}
        {!!(stack?.length || tools?.length) && <div className={styles.toolGrid}>
          {!!stack?.length && <ProfileTools title="Tech stack" items={stack} kind="code"/>}
          {!!tools?.length && <ProfileTools title="Software & alat" items={tools} kind="tools"/>}
        </div>}
        {!!roleToolkit?.length && <section className={`${styles.section} ${styles.roleToolkit}`} aria-labelledby="role-toolkit">
          <h2 id="role-toolkit"><Icon name="tools"/>Teknologi dan tools untuk peran ini</h2>
          <div className={styles.toolGrid}>{roleToolkit.map(group => <div className={styles.toolGroup} key={group.title}>
            <h3>{group.title}</h3>
            <TechnologyTags items={group.items} kind="tools"/>
          </div>)}</div>
        </section>}
        {!!sources?.length && <section className={styles.section}>
          <h2><Icon name="globe"/>Referensi profil</h2>
          <ul className={styles.entries}>{sources.map(source => <li key={source.href}><a href={source.href} target="_blank" rel="noopener noreferrer">{source.label}<Arrow diagonal/></a></li>)}</ul>
        </section>}
        {isSubandri && <>
          <section className={styles.section}><h2><Icon name="shield"/>Kompetensi dan sertifikasi</h2><p>CCNA Security, NSE 1, NSE 2, CSA (Cyber Security Analyst), CCNA (Cisco), MTCNA (MikroTik), dan LPI (Linux Professional Institute).</p></section>
          <section className={styles.section}><h2><Icon name="school"/>Pendidikan</h2><ul className={styles.entries}><li>S2 Teknik Informatika, Universitas Budi Luhur (2013–2015)</li><li>S1 Teknik Informatika, STMIK Bani Saleh (2007–2011)</li></ul></section>
        </>}
        {hasService && <Link className={styles.back} href={'/layanan/' + networkSecuritySlug}><Icon name="shield"/>Lihat layanan Network & Cyber Security<Arrow diagonal/></Link>}
        {isAccounting && <Link className={styles.back} href={accountingConsulting.path}>{locale === 'en' ? 'Accounting software consulting' : 'Konsultasi aplikasi akuntansi'}<Arrow diagonal/></Link>}
      </div>
    </div>
  </div></></ServerTranslation>
}
