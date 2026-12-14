import Image from 'next/image'
import { Arrow, Icon, type IconName } from '@/frontend/components/icons'
import { LearningHub } from '@/frontend/components/learning-hub'
import { getLocale } from '@/frontend/lib/locale'
import { localizedPageMeta } from '@/frontend/lib/seo'
import styles from '@/frontend/components/learning-hub.module.css'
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
  return localizedPageMeta(en ? 'E-learning · Learn with Wasla' : 'E-learning · Belajar Bareng Wasla', en ? 'Study coding, networking and defensive cybersecurity. Practice, complete the quizzes and download a Wasla completion certificate.' : 'Belajar coding, jaringan komputer, dan keamanan siber defensif. Coba latihan, lulus kuis, dan unduh sertifikat penyelesaian Wasla.', '/e-learning')
}

export default async function ELearningPage() {
  const locale = await getLocale()
  const en = locale === 'en'
  return <>
    <section className={`page-intro ${styles.hero}`} aria-labelledby="learning-title">
      <div className={`wrap ${styles.heroInner}`}>
        <div><h1 id="learning-title">{en ? <>Learn with <span>Wasla.</span></> : <>Belajar bareng <span>Wasla.</span></>}</h1>
          <p>{en ? 'Pick a class in coding, computer networks, or defensive cybersecurity. Practice at your own pace and download a certificate after passing every quiz in your class.' : 'Pilih kelas coding, jaringan komputer, atau keamanan siber defensif. Belajar sesuai waktumu, lalu unduh sertifikat setelah lulus semua kuis di kelas pilihanmu.'}</p>
          <a className={styles.heroAction} href="#pilih-kelas">{en ? 'Browse classes' : 'Lihat kelas'}<Arrow diagonal/></a>
        </div>
        <Image src="/images/campaign/workflow-characters.webp" alt="" width={880} height={660} sizes="(max-width: 680px) 70vw, 430px" preload/>
      </div>
    </section>
    <section id="kelas-eksternal" className={`wrap ${resources.directory}`} aria-labelledby="external-courses-title">
      <div className={resources.heading}>
        <div><h2 id="external-courses-title">{en ? 'Courses from other platforms' : 'Kelas dari platform lain'}</h2>
          <p>{en ? 'Open the official course page for enrollment, fees, and any certificate requirements.' : 'Buka halaman resmi masing-masing kelas untuk cek pendaftaran, biaya, dan ketentuan sertifikat.'}</p></div>
        <Image className={resources.art} src="/images/campaign/learning-characters.webp" alt="" width={1050} height={700} sizes="225px"/>
      </div>
      <div className={resources.grid}>{courses.map(course => <article className={resources.card} key={course.url}>
        <span className={resources.cardIcon}><Icon name={course.icon}/></span>
        <div className={resources.meta}>{course.provider}</div>
        <h3>{course.title}</h3>
        <p>{course.topic[en ? 1 : 0]}</p>
        <a className={resources.cardLink} href={course.url} target="_blank" rel="noopener noreferrer" aria-label={`${en ? 'Open course' : 'Buka kelas'} ${course.title}`}>{en ? 'Open course' : 'Buka kelas'}<Arrow diagonal/></a>
      </article>)}</div>
    </section>
    <LearningHub locale={locale}/>
  </>
}
