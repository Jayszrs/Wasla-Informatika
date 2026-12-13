import Image from 'next/image'
import { Arrow } from '@/frontend/components/icons'
import { LearningHub } from '@/frontend/components/learning-hub'
import { getLocale } from '@/frontend/lib/locale'
import { localizedPageMeta } from '@/frontend/lib/seo'
import styles from '@/frontend/components/learning-hub.module.css'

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
    <LearningHub locale={locale}/>
  </>
}
