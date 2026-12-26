type Copy = { title: string; description: string; topics: string[] }
type Film = {
  slug: string
  source: string
  mobileSource: string
  poster: string
  mobilePoster: string
  uploaded: string
  duration: number
  related: string
  id: Copy
  en: Copy
}

export const explainerPublished = '2026-12-24'
export const heroPortraitMedia = '(max-width: 820px) and (orientation: portrait)'

function explainer(name: string, slug: string, related: string, id: Copy, en: Copy): Film {
  const root = '/videos/hero-motion-icons-' + name
  return { slug, source: root + '.mp4', mobileSource: root + '-mobile.mp4', poster: root + '.webp', mobilePoster: root + '-mobile.webp', uploaded: explainerPublished, duration: 60, related, id, en }
}

export const heroFilms = {
  film: {
    slug: 'perkenalan-wasla',
    source: '/videos/wasla-introduction.mp4',
    mobileSource: '/videos/wasla-sales-reel.mp4',
    poster: '/videos/wasla-introduction.jpg',
    mobilePoster: '/videos/wasla-sales-reel.jpg',
    uploaded: '2026-10-27',
    duration: 28,
    related: '/tentang-kami',
    id: { title: 'Film perkenalan Wasla Informatika', description: 'Saksikan film perkenalan Wasla Informatika dan lihat cuplikan website serta aplikasi yang dikerjakan untuk bisnis, sekolah, dan komunitas.', topics: ['Cuplikan website', 'Aplikasi digital', 'Perkenalan Wasla Informatika'] },
    en: { title: 'Wasla Informatika introduction film', description: 'Watch the original Wasla Informatika introduction film and see examples of websites and applications for businesses, schools, and communities.', topics: ['Website examples', 'Digital applications', 'Introduction to Wasla Informatika'] },
  },
  welcome: explainer('welcome', 'karya-digital-wasla', '/portofolio',
    { title: 'Karya digital Wasla dalam satu menit', description: 'Lihat bagaimana Wasla membuat website untuk bisnis, aplikasi penggajian, portal layanan warga, dan dashboard akademik.', topics: ['Website Mahameru Baja Indonesia', 'Sistem Penggajian Wasla', 'Surat Pengantar Digital Cimuning', 'SIAK Mutiara Hikmah'] },
    { title: 'Wasla’s digital work in one minute', description: 'See examples of Wasla’s work in business websites, payroll applications, community services, and academic dashboards.', topics: ['Mahameru Baja Indonesia website', 'Wasla payroll software', 'Cimuning digital referral letters', 'Mutiara Hikmah academic system'] }),
  learning: explainer('learning', 'belajar-it-dari-dasar', '/e-learning',
    { title: 'Belajar IT dari dasar bersama Wasla', description: 'Tonton panduan satu menit tentang kelas coding web, jaringan komputer, dan keamanan siber defensif di E-learning Wasla.', topics: ['HTML, CSS, dan JavaScript', 'Perangkat, router, dan internet', 'Kebiasaan keamanan defensif', 'Materi, latihan, dan kuis'] },
    { title: 'Learn IT fundamentals with Wasla', description: 'Watch a one-minute introduction to web coding, computer networking, and defensive cybersecurity courses at Wasla.', topics: ['HTML, CSS and JavaScript', 'Devices, routers and the internet', 'Defensive security habits', 'Lessons, exercises and quizzes'] }),
  career: explainer('career', 'lowongan-dan-magang', '/karier',
    { title: 'Cara mencari lowongan dan magang lewat Wasla', description: 'Kenali direktori Karier Wasla dan langkah untuk memeriksa syarat, menyiapkan CV, serta melamar dari sumber resmi.', topics: ['Pilih bidang yang relevan', 'Cek lokasi, syarat, dan tenggat', 'Siapkan CV dan portofolio', 'Buka sumber lowongan asli'] },
    { title: 'How to find jobs and internships with Wasla', description: 'Discover the Wasla career directory and how to check requirements, prepare a CV, and apply through the original source.', topics: ['Choose a relevant role', 'Check location, requirements and deadline', 'Prepare a CV and portfolio', 'Visit the original listing'] }),
  offer: explainer('offer', 'website-sesuai-anggaran', '/paket-website',
    { title: 'Rencanakan website sesuai anggaran', description: 'Pelajari cara menentukan tujuan website, memprioritaskan fitur, dan menyiapkan brief serta kisaran anggaran untuk konsultasi Wasla.', topics: ['Tujuan website', 'Desain desktop dan ponsel', 'Cakupan, prioritas, dan anggaran', 'Brief konsultasi'] },
    { title: 'Plan a website around your budget', description: 'Learn how to set website goals, prioritise features, and prepare a project brief and budget range for a Wasla consultation.', topics: ['Website goals', 'Desktop and mobile design', 'Scope, priorities and budget', 'Consultation brief'] }),
} satisfies Record<string, Film>

export type HeroFilmName = keyof typeof heroFilms
export const heroFilmPath = (film: Film) => '/film/' + film.slug

// These cue points match the scene cuts in scripts/render-hero-motion.mjs.
export const heroSceneStarts = [0, 7.5, 17, 27.5, 38, 49] as const

export const heroSceneTitles = {
  welcome: {
    id: ['Desain dan pengembangan web', 'Website untuk bisnis', 'Aplikasi untuk operasional', 'Portal layanan warga', 'Sistem untuk sekolah', 'Jelajahi karya Wasla'],
    en: ['Web design and development', 'Websites for businesses', 'Apps for daily operations', 'Resident service portals', 'Systems for schools', 'Explore Wasla’s work'],
  },
  learning: {
    id: ['Materi, latihan, dan kuis', 'Coding web dasar', 'Jaringan komputer', 'Keamanan siber defensif', 'Belajar sesuai waktumu', 'Pilih kelas IT'],
    en: ['Lessons, exercises, and quizzes', 'Web coding basics', 'Computer networks', 'Defensive cybersecurity', 'Learn at your own pace', 'Choose an IT class'],
  },
  career: {
    id: ['Temukan peluang karier', 'Pilih bidang yang cocok', 'Periksa lokasi, syarat, dan tenggat', 'Siapkan CV dan portofolio', 'Lamar dari sumber resmi', 'Jelajahi direktori Karier'],
    en: ['Find career opportunities', 'Choose a field that fits', 'Check location, requirements, and deadline', 'Prepare your CV and portfolio', 'Apply through the original listing', 'Explore the career directory'],
  },
  offer: {
    id: ['Mulai dari kebutuhanmu', 'Tentukan tujuan website', 'Desain desktop dan ponsel', 'Bahas fitur dan anggaran', 'Siapkan brief singkat', 'Konsultasi dengan Wasla'],
    en: ['Start with what you need', 'Set goals for your website', 'Desktop and phone design', 'Discuss features and budget', 'Prepare a short brief', 'Talk to Wasla'],
  },
} satisfies Record<Exclude<HeroFilmName, 'film'>, Record<'id' | 'en', readonly string[]>>

export const heroPlaybackAsset = (path: string) => path + '?v=20261226-hd'

export function heroBackdropAsset(name: HeroFilmName, path: string) {
  return heroPlaybackAsset(name === 'film' ? path : path.replace(/\.(mp4|webp)$/, '-backdrop.$1'))
}
