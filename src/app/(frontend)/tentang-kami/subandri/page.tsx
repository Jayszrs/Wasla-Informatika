import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getServices, getTeam } from '@/backend/cms'
import { ServerTranslation } from '@/frontend/components/server-translation'
import { StructuredData } from '@/frontend/components/structured-data'
import { ButtonLink, MediaImage, PageIntro } from '@/frontend/components/ui'
import { getLocale } from '@/frontend/lib/locale'
import { localizedPageMeta, siteURL } from '@/frontend/lib/seo'
import { teamContacts } from '@/shared/contacts'
import { localizedPath, translate } from '@/shared/i18n'
import { networkSecuritySlug, subandri, subandriExperience, subandriPath } from '@/shared/network-security'
import styles from './profile.module.css'

const profileTitle = 'Subandri | Network & Cyber Security'

export async function generateMetadata() {
  return localizedPageMeta(profileTitle, subandri.biography, subandriPath)
}

export default async function Page() {
  const [team, services, locale] = await Promise.all([getTeam(), getServices(), getLocale()])
  const member = team.docs.find(person => person.name.trim().toLowerCase() === subandri.name.toLowerCase())
  if (!member) notFound()
  const [contact] = teamContacts([member])
  const hasService = services.docs.some(service => service.slug === networkSecuritySlug)
  const url = `${siteURL()}${localizedPath(subandriPath, locale)}`
  return <ServerTranslation><>
    <StructuredData data={{ '@context': 'https://schema.org', '@type': 'ProfilePage', url, mainEntity: {
      '@type': 'Person', name: member.name, jobTitle: translate(member.role, locale), description: translate(member.biography, locale),
    } }}/>
    <PageIntro title={member.name} copy={member.role}/>
    <div className={`wrap page-content ${styles.profile}`}>
      <aside className={styles.contact}>
        {member.photo && typeof member.photo === 'object' && <MediaImage media={member.photo} sizes="(max-width: 767px) 280px, 320px"/>}
        {contact && <ButtonLink href={contact.href}>Hubungi via WhatsApp</ButtonLink>}
        {member.email && <a className={styles.email} href={`mailto:${member.email}`}>{member.email}</a>}
      </aside>
      <div className="prose">
        <p className={styles.summary}>{member.biography}</p>
        <h2>Pengalaman profesional</h2>
        <ul className={styles.experience}>{subandriExperience.map(([title, copy]) => <li key={title}><h3>{title}</h3>{copy && <p>{copy}</p>}</li>)}</ul>
        <h2>Kompetensi keamanan jaringan</h2>
        <p>CCNA Security, NSE 1, NSE 2, dan CSA (Cyber Security Analyst).</p>
        <h2>Sertifikasi dalam CV</h2>
        <p>CCNA (Cisco), MTCNA (MikroTik), dan LPI (Linux Professional Institute).</p>
        <h2>Pendidikan</h2>
        <ul><li>S2 Teknik Informatika, Universitas Budi Luhur (2013–2015)</li><li>S1 Teknik Informatika, STMIK Bani Saleh (2007–2011)</li></ul>
        {hasService && <p><Link href={`/layanan/${networkSecuritySlug}`}>Lihat layanan Network & Cyber Security</Link></p>}
      </div>
    </div>
  </></ServerTranslation>
}
