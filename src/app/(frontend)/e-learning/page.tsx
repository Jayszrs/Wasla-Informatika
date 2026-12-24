import Image from 'next/image'
import learningCharacters from '../../../../public/images/campaign/learning-characters.webp'
import { Arrow, Icon, type IconName } from '@/frontend/components/icons'
import { LearningHub } from '@/frontend/components/learning-hub'
import { IntroPhoto } from '@/frontend/components/intro-photo'
import { StructuredData } from '@/frontend/components/structured-data'
import { getLocale } from '@/frontend/lib/locale'
import { localizedPageMeta, siteURL } from '@/frontend/lib/seo'
import { localizedPath } from '@/shared/i18n'
import { courses as waslaCourses } from '@/shared/learning'
import resources from '@/frontend/components/resource-directory.module.css'

const courses: { provider: string; title: string; topic: [string, string]; url: string; icon: IconName }[] = [
  { provider: 'Dicoding', title: 'Belajar Dasar Pemrograman Web', topic: ['HTML & CSS', 'HTML & CSS'], url: 'https://www.dicoding.com/academies/123-belajar-dasar-pemrograman-web', icon: 'code' },
  { provider: 'Cisco Networking Academy', title: 'Introduction to Cybersecurity', topic: ['Keamanan siber', 'Cybersecurity'], url: 'https://www.netacad.com/courses/introduction-to-cybersecurity', icon: 'shield' },
  { provider: 'Fortinet Training Institute', title: 'Getting Started in Cybersecurity', topic: ['Dasar keamanan', 'Security fundamentals'], url: 'https://training.fortinet.com/local/staticpage/view.php?page=library_getting-started-in-cybersecurity', icon: 'shield' },
  { provider: 'MDN', title: 'Learn Web Development', topic: ['Pengembangan web', 'Web development'], url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development', icon: 'globe' },
  { provider: 'freeCodeCamp', title: 'Responsive Web Design', topic: ['Desain responsif', 'Responsive design'], url: 'https://www.freecodecamp.org/learn/responsive-web-design/', icon: 'monitor' },
  { provider: 'Microsoft', title: 'Web Development for Beginners', topic: ['Dasar pengembangan web', 'Web development fundamentals'], url: 'https://github.com/microsoft/Web-Dev-For-Beginners', icon: 'school' },
]

export async function generateMetadata() {
  const en = await getLocale() === 'en'
  return localizedPageMeta(en ? 'IT Education & E-learning' : 'Edukasi IT & Kelas Online Pemula', en ? 'Learn coding, computer networking, and defensive cybersecurity. Practice, pass the quizzes, and download a Wasla completion certificate.' : 'Platform edukasi IT Wasla untuk belajar coding web, jaringan komputer, dan keamanan siber defensif. Kelas online pemula dengan latihan, kuis, dan sertifikat penyelesaian.', '/e-learning', '/images/campaign/wasla-study.webp')
}

export default async function ELearningPage() {
  const locale = await getLocale()
  const en = locale === 'en'
  const url = `${siteURL()}${localizedPath('/e-learning', locale)}`
  return <>
    <StructuredData data={{ '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': `${url}#webpage`, url,
      name: en ? 'Wasla IT Education' : 'Edukasi IT Wasla', inLanguage: en ? 'en-US' : 'id-ID',
      mainEntity: { '@type': 'ItemList', itemListElement: waslaCourses.map((course, index) => ({
        '@type': 'ListItem', position: index + 1, item: { '@type': 'Course', name: course.content[locale].title, url: `${url}#kelas-${course.id}`,
          description: course.content[locale].summary, provider: { '@type': 'Organization', name: 'Wasla Informatika', '@id': `${siteURL()}/#organization` } },
      })) },
    }}/>
    <section className="page-intro" aria-labelledby="learning-title">
      <IntroPhoto name="learning"/>
      <div className="wrap photo-intro-copy">
        <div><h1 id="learning-title">{en ? <>IT education with <span>Wasla.</span></> : <>Edukasi IT <span>Wasla.</span></>}</h1>
          <p>{en ? 'Pick a class in coding, computer networks, or defensive cybersecurity. Practice at your own pace and download a certificate after passing every quiz in your class.' : 'Pilih kelas coding, jaringan komputer, atau keamanan siber defensif. Belajar sesuai waktumu, lalu unduh sertifikat setelah lulus semua kuis di kelas pilihanmu.'}</p>
          <a className="feature-action" href="#pilih-kelas">{en ? 'Browse IT classes' : 'Lihat kelas IT'}<Arrow diagonal/></a>
        </div>
      </div>
    </section>
    <LearningHub locale={locale}/>
    <section id="kelas-eksternal" className={`wrap ${resources.directory}`} aria-labelledby="external-courses-title">
      <div className={resources.heading}>
        <div><h2 id="external-courses-title">{en ? 'Courses from other platforms' : 'Kelas dari platform lain'}</h2>
          <p>{en ? 'Open the official course page for enrollment, fees, and any certificate requirements.' : 'Buka halaman resmi masing-masing kelas untuk cek pendaftaran, biaya, dan ketentuan sertifikat.'}</p></div>
        <Image className={resources.characters} src={learningCharacters} alt="" sizes="(max-width: 700px) 100px, 175px"/>
      </div>
      <div className={resources.grid}>{courses.map(course => <article className={resources.card} key={course.url}>
        <span className={resources.cardIcon}><Icon name={course.icon}/></span>
        <div className={resources.meta}>{course.provider}</div>
        <h3>{course.title}</h3>
        <p>{course.topic[en ? 1 : 0]}</p>
        <a className={resources.cardLink} href={course.url} target="_blank" rel="noopener noreferrer" aria-label={`${en ? 'Open course' : 'Buka kelas'} ${course.title}`}>{en ? 'Open course' : 'Buka kelas'}<Arrow diagonal/></a>
      </article>)}</div>
    </section>
  </>
}
