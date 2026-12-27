import Link from 'next/link'
import { localizedPath, type Locale } from '@/shared/i18n'
import { isYearEndPromoActive, yearEndPromo } from '@/shared/year-end-promo'
import { waslaPromos, waslaPromoMobile, type VideoLibraryItem } from '@/shared/video-library'
import { HeroCarousel, type HeroPromo } from './hero-carousel'
import type { HighlightSubject } from './highlight-art'
import styles from './highlights-hero.module.css'

const chapters = {
  welcome: {
    id: { title: 'Selamat datang di Wasla Informatika', text: 'Kami membuat website dan aplikasi untuk bisnis, sekolah, dan komunitas.', action: 'Kenali Wasla' },
    en: { title: 'Welcome to Wasla Informatika', text: 'We build websites and applications for businesses, schools and communities.', action: 'About Wasla' },
    href: '/tentang-kami',
  },
  learning: {
    id: { title: 'Belajar IT dari dasar', text: 'Kelas coding web, jaringan komputer, dan keamanan siber defensif.', action: 'Lihat kelas' },
    en: { title: 'Learn IT from the ground up', text: 'Courses in web coding, computer networks, and defensive cybersecurity.', action: 'Explore classes' },
    href: '/e-learning',
  },
  career: {
    id: { title: 'Lowongan dan magang IT', text: 'Cari peluang yang dikurasi Wasla dan cek syaratnya di sumber asli.', action: 'Lihat lowongan' },
    en: { title: 'IT jobs and internships', text: 'Browse opportunities curated by Wasla and check requirements in the original listing.', action: 'Explore job listings' },
    href: '/karier',
  },
  offer: {
    id: { title: 'Promo website akhir tahun', text: 'Ceritakan kebutuhan dan anggaran Anda. Kami bantu tentukan cakupan websitenya.', action: 'Konsultasi website' },
    en: { title: 'Year-end website offer', text: 'Share your needs and budget so we can scope the website with you.', action: 'Discuss your website' },
    href: yearEndPromo.href,
  },
} satisfies Record<HighlightSubject, unknown>

export function HighlightsHero({ locale, videos }: { locale: Locale; videos: VideoLibraryItem[] }) {
  const subjects: HighlightSubject[] = ['welcome', 'learning', 'career']
  if (isYearEndPromoActive()) subjects.push('offer')
  const promos = waslaPromos.filter(item => !item.portrait).flatMap(({ key }): HeroPromo[] => {
    const film = videos.find(item => item.key === key && item.nativeURL)
    if (!film?.nativeURL) return []
    const mobile = waslaPromoMobile(film)
    return [{ key, title: film.title, source: film.nativeURL, poster: film.posterURL, mobileSource: mobile?.nativeURL ?? film.nativeURL, mobilePoster: mobile?.posterURL ?? film.posterURL }]
  })
  return <HeroCarousel promos={promos} chapters={subjects.map(subject => {
    const chapter = chapters[subject]
    const copy = chapter[locale]
    return { id: subject, content: <div className={`wrap ${styles.chapter}`}>
      <div className={styles.chapterCopy}>
        <h2>{subject === 'welcome' ? <>{locale === 'en' ? 'Welcome to ' : 'Selamat datang di '}<span>Wasla Informatika</span></> : copy.title}</h2><p>{copy.text}</p>
        <div className={styles.actions}>
          <Link className="feature-action" href={localizedPath(chapter.href, locale)}>{copy.action}</Link>
          {subject === 'offer' && <Link className="feature-action feature-action-quiet" href={localizedPath(yearEndPromo.termsHref, locale)}>{locale === 'en' ? 'Terms & conditions' : 'Syarat promo'}</Link>}
          {subject === 'welcome' && <Link className="feature-action feature-action-quiet" href="#featured-works">{locale === 'en' ? 'See our work' : 'Lihat karya'}</Link>}
        </div>
      </div>
    </div> }
  })}/>
}
