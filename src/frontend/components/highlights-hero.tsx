import Link from 'next/link'
import { localizedPath, type Locale } from '@/shared/i18n'
import { isYearEndPromoActive, yearEndPromo } from '@/shared/year-end-promo'
import { careerReposts } from '@/shared/career-reposts'
import { heroFilms, heroFilmPath } from '@/shared/hero-films'
import { HeroCarousel } from './hero-carousel'
import type { HighlightSubject } from './highlight-art'
import styles from './highlights-hero.module.css'

const chapters = {
  welcome: {
    id: { label: 'Beranda', title: 'Selamat datang di Wasla Informatika', text: 'Kami membuat website dan aplikasi untuk bisnis, sekolah, dan komunitas.', action: 'Kenali Wasla' },
    en: { label: 'Welcome', title: 'Welcome to Wasla Informatika', text: 'We build websites and applications for businesses, schools and communities.', action: 'About Wasla' },
    href: '/tentang-kami',
  },
  learning: {
    id: { label: 'Kelas IT', title: 'Belajar IT dari dasar', text: 'Belajar coding web, jaringan komputer, dan keamanan siber defensif. Kerjakan latihan dan kuis, lalu unduh sertifikat penyelesaian.', action: 'Lihat kelas' },
    en: { label: 'Classes', title: 'Learn IT from the ground up', text: 'Study web coding, computer networks, and defensive cybersecurity. Complete the exercises and quizzes to download a certificate.', action: 'Explore classes' },
    href: '/e-learning',
  },
  career: {
    id: { label: 'Karier', title: 'Lowongan dan magang IT', text: 'Jelajahi lowongan IT, magang, dan program pengembangan karier yang dikurasi Wasla. Cek syarat dan ketersediaan di sumber aslinya.', action: 'Lihat lowongan' },
    en: { label: 'Careers', title: 'IT jobs and internships', text: 'Explore curated IT jobs, internships, and career programs. Check eligibility and availability on the original listing.', action: 'Explore job listings' },
    href: '/karier',
  },
  offer: {
    id: { label: 'Promo', title: 'Promo website akhir tahun', text: 'Sampaikan kebutuhan website dan kisaran anggaran yang Anda siapkan. Wasla menyusun penawaran sesuai fitur, prioritas, dan anggaran Anda.', action: 'Konsultasi website' },
    en: { label: 'Offer', title: 'Year-end website offer', text: 'Tell us what you need and the budget you have in mind. We’ll put together a proposal shaped around your priorities and budget.', action: 'Discuss your website' },
    href: yearEndPromo.href,
  },
} satisfies Record<HighlightSubject, unknown>

export function HighlightsHero({ locale }: { locale: Locale }) {
  const subjects: HighlightSubject[] = ['welcome', 'learning', 'career']
  if (isYearEndPromoActive()) subjects.push('offer')
  return <HeroCarousel chapters={subjects.map(subject => {
    const chapter = chapters[subject]
    const copy = chapter[locale]
    return { id: subject, label: copy.label, content: <div className={`wrap ${styles.chapter}`}>
      <div className={styles.chapterCopy}>
        <h2>{subject === 'welcome' ? <>{locale === 'en' ? 'Welcome to ' : 'Selamat datang di '}<span>Wasla Informatika</span></> : copy.title}</h2><p>{copy.text}</p>
        {subject === 'career' && <ul className={styles.opportunities} aria-label={locale === 'en' ? 'Shared opportunities' : 'Info yang dibagikan'}>
          {careerReposts.slice(0, 2).map(item => <li key={item.url}><a href={item.url} target="_blank" rel="noopener noreferrer"><span>{item.title} · {item.company}</span></a></li>)}
        </ul>}
        <div className={styles.actions}>
          <Link className="feature-action" href={localizedPath(chapter.href, locale)}>{copy.action}</Link>
          {subject === 'offer' && <Link className="feature-action feature-action-quiet" href={localizedPath(yearEndPromo.termsHref, locale)}>{locale === 'en' ? 'Terms & conditions' : 'Syarat promo'}</Link>}
          {subject === 'welcome' && <Link className="feature-action feature-action-quiet" href="#featured-works">{locale === 'en' ? 'See our work' : 'Lihat karya'}</Link>}
          <Link className={styles.watchLink} href={localizedPath(heroFilmPath(heroFilms[subject]), locale)}>{locale === 'en' ? 'Watch the full film' : 'Tonton film'}</Link>
        </div>
      </div>
    </div> }
  })}/>
}
