import { Suspense } from 'react'
import Image from 'next/image'
import careerCharacters from '../../../../public/images/campaign/career-characters.webp'
import { IntroPhoto } from '@/frontend/components/intro-photo'
import { LinkedInReposts } from '@/frontend/components/linkedin-reposts'
import { getCareers } from '@/backend/cms'
import { Arrow, Icon, LinkedInIcon, type IconName } from '@/frontend/components/icons'
import { getLocale } from '@/frontend/lib/locale'
import { localizedPageMeta } from '@/frontend/lib/seo'
import { careerReposts } from '@/shared/career-reposts'
import styles from '@/frontend/components/resource-directory.module.css'

const linkedInActivity = 'https://www.linkedin.com/in/jayszrs/recent-activity/all/'
const categories = {
  lowongan: { id: 'Lowongan', en: 'Job', icon: 'case' },
  magang: { id: 'Magang', en: 'Internship', icon: 'school' },
  program: { id: 'Program', en: 'Program', icon: 'layers' },
} satisfies Record<string, { id: string; en: string; icon: IconName }>

export async function generateMetadata() {
  const en = await getLocale() === 'en'
  return localizedPageMeta(en ? 'IT Jobs & Internships' : 'Lowongan Kerja IT & Magang', en ? 'Explore jobs, internships, and career programs shared by Jaelani Surya Saputra. Check each listing for requirements and availability.' : 'Temukan info lowongan kerja IT, magang, dan program karier yang dibagikan Jaelani Surya Saputra. Cek syarat, status, dan cara melamar dari sumbernya.', '/karier')
}

export default async function CareersPage() {
  const [locale, { docs }] = await Promise.all([getLocale(), getCareers()])
  const en = locale === 'en'
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', dateStyle: 'short' }).format(new Date())
  const date = new Intl.DateTimeFormat(en ? 'en-GB' : 'id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium' })
  const published = docs.filter(item => item.publishedAt.slice(0, 10) <= today)
  const listedSources = new Set(published.map(item => new URL(item.url).pathname.replace(/\/$/, '')))
  const opportunities = [
    ...published.filter(item => !item.expiresAt || item.expiresAt.slice(0, 10) >= today),
    ...careerReposts.filter(item => !listedSources.has(new URL(item.url).pathname.replace(/\/$/, ''))).map(item => ({ ...item, summary: item.summary[locale], expiresAt: undefined })),
  ]

  return <>
    <section className="page-intro" aria-labelledby="career-title">
      <IntroPhoto name="careers"/>
      <div className="wrap photo-intro-copy">
        <div>
          <h1 id="career-title">{en ? 'Find your next opportunity.' : 'Cari peluang karier.'}</h1>
          <p>{en ? 'Jobs, internships, and programs shared by Jaelani Surya Saputra on LinkedIn.' : 'Lowongan, magang, dan program yang dibagikan Jaelani Surya Saputra di LinkedIn.'}</p>
          <a href={linkedInActivity} className="feature-action" target="_blank" rel="noopener noreferrer"><LinkedInIcon/>{en ? 'LinkedIn activity' : 'Aktivitas LinkedIn'}<Arrow diagonal/></a>
        </div>
      </div>
    </section>
    <Suspense fallback={null}><LinkedInReposts locale={locale}/></Suspense>
    <section className={`wrap ${styles.directory}`} aria-labelledby="opportunities-title">
      <div className={styles.heading}>
        <div>
          <h2 id="opportunities-title">{en ? 'Jobs and internships' : 'Lowongan dan magang'}</h2>
          <p>{en ? 'See each LinkedIn post for current availability, requirements, and how to apply.' : 'Cek status, syarat, dan cara melamar di setiap postingan LinkedIn.'}</p>
        </div>
        <Image className={styles.characters} src={careerCharacters} alt="" sizes="(max-width: 700px) 100px, 175px"/>
      </div>
      {opportunities.length ? <div className={styles.grid}>{opportunities.map(item => {
        const category = categories[item.category]
        return <article className={styles.card} key={item.url}>
          <span className={styles.cardIcon}><Icon name={category.icon}/></span>
          <div className={styles.meta}>{category[locale]}{item.location && <> · {item.location}</>}</div>
          <h3>{item.title}</h3>
          <p><strong>{item.company}</strong>{item.summary && <><br/>{item.summary}</>}</p>
          {item.expiresAt && <div className={styles.meta}><Icon name="calendar" size={16}/>{en ? 'Apply by' : 'Tenggat'} <time dateTime={item.expiresAt.slice(0, 10)}>{date.format(new Date(item.expiresAt))}</time></div>}
          <a className={styles.cardLink} href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`${en ? 'View on LinkedIn' : 'Lihat di LinkedIn'} ${item.title} · ${item.company}`}>{en ? 'View on LinkedIn' : 'Lihat di LinkedIn'}<Arrow diagonal/></a>
        </article>
      })}</div> : <p className={styles.empty}><Icon name="case" size={22}/>{en ? 'No opportunities are listed yet. Check the LinkedIn activity above for recent shares.' : 'Belum ada peluang yang tercantum. Lihat aktivitas LinkedIn di atas untuk postingan terbaru.'}</p>}
    </section>
  </>
}
