import Link from 'next/link'
import { localizedPath, type Locale } from '@/shared/i18n'
import { isYearEndPromoActive, yearEndPromo } from '@/shared/year-end-promo'
import { careerReposts } from '@/shared/career-reposts'
import { HeroCarousel } from './hero-carousel'
import { HighlightArt, type HighlightSubject } from './highlight-art'
import { Arrow, Icon } from './icons'
import styles from './highlights-hero.module.css'

const chapters = {
  welcome: {
    id: { label: 'Beranda', title: 'Selamat datang di Wasla Informatika', text: 'Pusat transformasi digital untuk bisnis, sekolah, dan komunitas. Bangun solusi web, pelajari keterampilan IT, dan temukan peluang karier di satu tempat.', action: 'Kenali Wasla' },
    en: { label: 'Welcome', title: 'Welcome to Wasla Informatika', text: 'A digital transformation hub for businesses, schools, and communities. Build web solutions, develop IT skills, and discover career opportunities in one place.', action: 'About Wasla' },
    href: '/tentang-kami',
  },
  learning: {
    id: { label: 'E-learning', title: 'Belajar IT, mulai dari dasar.', text: 'Belajar coding web, jaringan komputer, dan keamanan siber defensif. Kerjakan latihan dan kuis, lalu unduh sertifikat penyelesaian.', action: 'Mulai belajar IT' },
    en: { label: 'E-learning', title: 'Learn IT from the ground up.', text: 'Study web coding, computer networks, and defensive cybersecurity. Complete the exercises and quizzes to download a certificate.', action: 'Start learning IT' },
    href: '/e-learning',
  },
  career: {
    id: { label: 'Karier', title: 'Temukan lowongan dan magang.', text: 'Jelajahi lowongan IT, magang, dan program pengembangan karier yang dikurasi Wasla. Cek syarat dan ketersediaan di sumber aslinya.', action: 'Lihat info lowongan' },
    en: { label: 'Careers', title: 'Find jobs and internships.', text: 'Explore curated IT jobs, internships, and career programs. Check eligibility and availability on the original listing.', action: 'Explore job listings' },
    href: '/karier',
  },
  offer: {
    id: { label: 'Promo', title: 'Promo website akhir tahun.', text: 'Sampaikan kebutuhan website dan kisaran anggaran yang Anda siapkan. Wasla menyusun penawaran sesuai fitur, prioritas, dan anggaran Anda.', action: 'Bahas budget website' },
    en: { label: 'Offer', title: 'Year-end website offer.', text: 'Tell us what you need and the budget you have in mind. We’ll put together a proposal shaped around your priorities and budget.', action: 'Discuss your website budget' },
    href: yearEndPromo.href,
  },
} satisfies Record<HighlightSubject, unknown>

export function HighlightsHero({ locale }: { locale: Locale }) {
  const subjects: HighlightSubject[] = ['welcome', 'learning', 'career']
  if (isYearEndPromoActive()) subjects.push('offer')
  return <HeroCarousel chapters={subjects.map(subject => {
    const chapter = chapters[subject]
    const copy = chapter[locale]
    const Heading = subject === 'welcome' ? 'h1' : 'h2'
    return { id: subject, label: copy.label, content: <div className={`wrap ${styles.chapter}`}>
      <div className={styles.chapterCopy}>
        <Heading>{subject === 'welcome' ? <>{locale === 'en' ? 'Welcome to ' : 'Selamat datang di '}<span>Wasla Informatika</span></> : copy.title}</Heading><p>{copy.text}</p>
        {subject === 'career' && <ul className={styles.opportunities} aria-label={locale === 'en' ? 'Shared opportunities' : 'Info yang dibagikan'}>
          {careerReposts.slice(0, 2).map(item => <li key={item.url}><a href={item.url} target="_blank" rel="noopener noreferrer"><Icon name="case" size={16}/><span>{item.title} · {item.company}</span><Arrow diagonal/></a></li>)}
        </ul>}
        <div className={styles.actions}>
          <Link className="feature-action" href={localizedPath(chapter.href, locale)}>{copy.action}<Arrow diagonal/></Link>
          {subject === 'offer' && <Link className="feature-action feature-action-quiet" href={localizedPath(yearEndPromo.termsHref, locale)}>{locale === 'en' ? 'Terms & conditions' : 'Syarat & ketentuan'}<Arrow diagonal/></Link>}
          {subject === 'welcome' && <Link className="feature-action feature-action-quiet" href="#featured-works">{locale === 'en' ? 'See our work' : 'Lihat karya kami'}<Arrow diagonal/></Link>}
        </div>
      </div>
      {subject !== 'welcome' && <HighlightArt subject={subject} className={styles.scene} sizes="(max-width: 480px) calc(100vw - 34px), (max-width: 730px) 465px, (max-width: 1600px) 51vw, 800px"/>}
    </div> }
  })}/>
}
