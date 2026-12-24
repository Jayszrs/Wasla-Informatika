import Image from 'next/image'
import { IntroPhoto } from '@/frontend/components/intro-photo'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getProjects, getServices, getTeam } from '@/backend/cms'
import { Arrow, Icon, LinkedInIcon } from '@/frontend/components/icons'
import { WhatsAppIcon } from '@/frontend/components/contact-cards'
import { ServerTranslation } from '@/frontend/components/server-translation'
import { StructuredData } from '@/frontend/components/structured-data'
import { MediaImage } from '@/frontend/components/ui'
import { getLocale } from '@/frontend/lib/locale'
import { localizedPageMeta, siteURL } from '@/frontend/lib/seo'
import { technologyBrand } from '@/frontend/lib/technologies'
import { teamProfiles } from '@/shared/contacts'
import type { Team } from '@/shared/content-types'
import { localizedPath, translate } from '@/shared/i18n'
import { mediaSource } from '@/shared/media'
import { networkSecuritySlug } from '@/shared/network-security'
import { teamDetails, teamPath, teamPortrait } from '@/shared/team-profiles'
import styles from './profile.module.css'

type Props = { params: Promise<{ slug: string }> }

async function findMember({ params }: Props) {
  const [{ slug }, { docs }] = await Promise.all([params, getTeam()])
  return docs.find(member => teamPath(member) === '/tentang-kami/' + slug)
}

export async function generateMetadata(props: Props) {
  const member = await findMember(props)
  return member ? localizedPageMeta(member.name + ' | ' + member.role, member.biography, teamPath(member), teamPortrait(member)?.url || undefined) : {}
}

function ProfileTools({ title, items, kind }: { title: string; items: Team['stack']; kind: 'code' | 'tools' }) {
  return <section className={styles.section}>
    <h2><Icon name={kind}/>{title}</h2>
    {items?.length ? <ul className={styles.tags}>{items.map(item => {
      const brand = technologyBrand(item.name)
      return <li key={item.id || item.name}>{brand ? <Image src={'/images/technology/' + brand[0] + '.svg'} width={18} height={18} alt="" unoptimized/> : <Icon name={kind} size={17}/>} {item.name}</li>
    })}</ul> : <p>Daftar perangkat sedang dilengkapi.</p>}
  </section>
}

export default async function Page(props: Props) {
  const [member, { docs: projects }, { docs: services }, locale] = await Promise.all([findMember(props), getProjects(), getServices(), getLocale()])
  if (!member) notFound()
  const [person] = teamProfiles([member])
  const { experience, projects: assignments, stack, tools, focus, sources } = teamDetails(member)
  const isSubandri = teamPath(member) === '/tentang-kami/subandri'
  const hasService = isSubandri && services.some(service => service.slug === networkSecuritySlug)
  const photo = teamPortrait(member)
  const profileURL = siteURL() + localizedPath(teamPath(member), locale)

  return <ServerTranslation><>
    <StructuredData data={{ '@context': 'https://schema.org', '@type': 'ProfilePage', url: profileURL,
      mainEntity: { '@type': 'Person', name: person.name, jobTitle: translate(person.role, locale), description: translate(member.biography, locale),
        url: profileURL, worksFor: { '@id': `${siteURL()}/#organization` },
        ...(photo?.url ? { image: new URL(mediaSource(photo.url), siteURL()).href } : {}),
      },
    }}/>
    <section className="page-intro editorial-intro"><IntroPhoto name="about"/><header className="wrap article-header">
      <Link className={styles.back} href="/tentang-kami#tim-wasla"><Arrow/>Kembali ke tim</Link>
      <h1>{person.name}</h1><p className="heading-icon"><Icon name="case"/>{person.role}</p>
    </header></section>
    <div className={'wrap ' + styles.profile}>
    <div className={styles.layout}>
      <aside className={styles.contact}>
        <div className={styles.portrait}>{photo?.url ? <MediaImage media={photo} sizes="(max-width: 700px) 80vw, 32vw" priority/> : <Icon name="person" size={90}/>}</div>
        {person.href && <a href={person.href} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={20}/>Hubungi via WhatsApp</a>}
        {person.linkedin && <a href={person.linkedin} target="_blank" rel="noopener noreferrer"><LinkedInIcon/>LinkedIn</a>}
        {member.email && <a href={'mailto:' + member.email}><Icon name="mail"/>{member.email}</a>}
      </aside>
      <div className={styles.body}>
        <p className={styles.summary}>{member.biography}</p>
        {!!focus?.length && <section className={styles.focus}>
          <h2><Icon name="target"/>Fokus pekerjaan</h2>
          <ul className={styles.tags}>{focus.map(item => <li key={item}><Icon name="check" size={15}/>{item}</li>)}</ul>
        </section>}
        <section className={styles.section}>
          <h2><Icon name="case"/>Pengalaman profesional</h2>
          {experience?.length ? <ul className={styles.entries}>{experience.map(item => <li key={item.id || item.title}><h3>{item.title}</h3>{item.detail && item.detail !== member.biography && <p>{item.detail}</p>}</li>)}</ul> : <p>Riwayat pengalaman sedang dilengkapi.</p>}
        </section>
        <section className={styles.section}>
          <h2><Icon name="grid"/>Project yang ditangani</h2>
          {assignments?.length ? <ul className={styles.entries}>{assignments.map(item => {
            const href = item.href && (!item.href.startsWith('/portofolio/') || projects.some(project => item.href === '/portofolio/' + project.slug)) ? item.href : undefined
            return <li key={item.id || item.title}><h3>{href ? <Link href={href}>{item.title}<Arrow diagonal/></Link> : item.title}</h3>{item.detail && <p>{item.detail}</p>}</li>
          })}</ul> : <p>Riwayat project sedang dilengkapi.</p>}
        </section>
        <div className={styles.toolGrid}><ProfileTools title="Tech stack" items={stack} kind="code"/><ProfileTools title="Software & alat" items={tools} kind="tools"/></div>
        {!!sources?.length && <section className={styles.section}>
          <h2><Icon name="globe"/>Referensi profil</h2>
          <ul className={styles.entries}>{sources.map(source => <li key={source.href}><a href={source.href} target="_blank" rel="noopener noreferrer">{source.label}<Arrow diagonal/></a></li>)}</ul>
        </section>}
        {isSubandri && <>
          <section className={styles.section}><h2><Icon name="shield"/>Kompetensi dan sertifikasi</h2><p>CCNA Security, NSE 1, NSE 2, CSA (Cyber Security Analyst), CCNA (Cisco), MTCNA (MikroTik), dan LPI (Linux Professional Institute).</p></section>
          <section className={styles.section}><h2><Icon name="school"/>Pendidikan</h2><ul className={styles.entries}><li>S2 Teknik Informatika, Universitas Budi Luhur (2013–2015)</li><li>S1 Teknik Informatika, STMIK Bani Saleh (2007–2011)</li></ul></section>
        </>}
        {hasService && <Link className={styles.back} href={'/layanan/' + networkSecuritySlug}><Icon name="shield"/>Lihat layanan Network & Cyber Security<Arrow diagonal/></Link>}
      </div>
    </div>
  </div></></ServerTranslation>
}
