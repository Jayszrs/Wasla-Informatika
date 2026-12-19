import type { Locale } from '@/shared/i18n'
import { yearEndPromo } from '@/shared/year-end-promo'

type Reply = { text: string; link?: { label: string; href: string }; contact?: boolean }
type Topic = { match: RegExp; id: Reply; en: Reply }

const durationQuestion = /\b(berapa lama|durasi|jadwal|selesai|kapan jadi|how long|timeline|delivery time)\b/
const learningQuestion = /\b(e[ -]?learning|belajar|coding|kelas|kursus|pemrograman|learn|courses?|training)\b/
const priceQuestion = /\b(harga|biaya|tarif|paket|budget|anggaran|pricing|price|cost|packages?)\b/

const topics: Topic[] = [
  {
    match: /\b(kontak|hubungi|admin|whatsapp|wa|nomor|jaelani|suroso|amat|contact|phone|agent)\b/,
    id: { text: 'Pilih Jaelani untuk konsultasi teknis, atau Pak Amat untuk membahas kebutuhan dan koordinasi project.', contact: true },
    en: { text: 'Choose Jaelani for technical questions or Ahmad Suroso to discuss project requirements and coordination.', contact: true },
  },
  {
    match: /\b(sertifikat|certificate)\b/,
    id: { text: 'Sertifikat penyelesaian bisa diunduh setelah semua kuis di kelas pilihanmu lulus.', link: { label: 'Buka halaman kelas', href: '/e-learning#pilih-kelas' } },
    en: { text: 'Download a certificate of completion after passing every quiz in your chosen class.', link: { label: 'Browse classes', href: '/e-learning#pilih-kelas' } },
  },
  {
    match: /\b(lowongan|karier|karir|magang|loker|lamar|internship|jobs?|careers?)\b/,
    id: { text: 'Lowongan dan magang yang dikurasi bisa dilihat di halaman Karier. Cek status, syarat, dan cara melamar pada tautan sumber tiap posisi.', link: { label: 'Buka info karier', href: '/karier' } },
    en: { text: 'The Careers page lists shared jobs and internships. Open the original listing for status, requirements, and application instructions.', link: { label: 'Browse job listings', href: '/karier' } },
  },
  {
    match: durationQuestion,
    id: { text: 'Jadwal pengerjaan disusun setelah jumlah halaman, fitur, kesiapan konten, dan revisi dibahas. Bagikan target tanggal agar tim Wasla bisa memperkirakan waktunya.', link: { label: 'Bahas jadwal', href: '/kontak#konsultasi-form' } },
    en: { text: 'The schedule depends on page count, features, content readiness, and revisions. Share your target date so the team can prepare an estimate.', link: { label: 'Discuss your timeline', href: '/kontak#konsultasi-form' } },
  },
  {
    match: learningQuestion,
    id: { text: 'Wasla punya kelas coding web, jaringan komputer, dan keamanan siber defensif. Kamu bisa belajar mandiri lewat modul, latihan, dan kuis.', link: { label: 'Lihat kelas IT', href: '/e-learning#pilih-kelas' } },
    en: { text: 'Wasla offers self-paced classes in web coding, computer networking, and defensive cybersecurity with lessons, exercises, and quizzes.', link: { label: 'Browse IT classes', href: '/e-learning#pilih-kelas' } },
  },
  {
    match: /\b(domain|hosting|cms|maintenance|pemeliharaan|revisi)\b/,
    id: { text: 'Paket Company Profile + CMS mencakup dashboard untuk mengelola konten. Domain, hosting, dukungan, dan revisi disesuaikan dalam penawaran project.', link: { label: 'Cek rincian paket', href: '/paket-website' } },
    en: { text: 'The Company Profile + CMS package includes a content dashboard. Domain, hosting, support, and revisions are agreed in the project quote.', link: { label: 'Check package details', href: '/paket-website' } },
  },
  {
    match: /\b(pesan|memesan|order|konsultasi|consultation|penawaran|quotation)\b/,
    id: { text: 'Siapkan tujuan website, fitur utama, kisaran anggaran, dan target waktu. Isi formulir atau lanjutkan lewat WhatsApp agar tim Wasla bisa meninjau kebutuhanmu.', link: { label: 'Mulai konsultasi', href: '/kontak#konsultasi-form' } },
    en: { text: 'Prepare your website goals, priority features, budget range, and target date. Send the form or use WhatsApp so the team can review your project.', link: { label: 'Start a consultation', href: '/kontak#konsultasi-form' } },
  },
  {
    match: /\b(portofolio|portfolio|contoh|klien|clients?|galeri|gallery|karya)\b/,
    id: { text: 'Galeri memuat website dan aplikasi yang sudah dikerjakan Wasla, termasuk project untuk bisnis, sekolah, dan layanan warga. Buka setiap project untuk melihat cuplikan antarmukanya.', link: { label: 'Buka galeri project', href: '/portofolio' } },
    en: { text: 'The gallery features websites and apps built for businesses, schools, and local communities. Open a project to see its screenshots.', link: { label: 'See our work', href: '/portofolio' } },
  },
  {
    match: /\b(lokasi|daerah|alamat|wilayah|bekasi|jabodetabek|where|location)\b/,
    id: { text: 'Wasla melayani pembuatan website untuk bisnis di Bekasi dan wilayah Jabodetabek. Konsultasi awal dapat dimulai secara online.', link: { label: 'Layanan website Bekasi', href: '/jasa-pembuatan-website-bekasi' } },
    en: { text: 'Wasla builds websites for businesses in Bekasi and Greater Jakarta. You can start your consultation online.', link: { label: 'Web development in Bekasi', href: '/jasa-pembuatan-website-bekasi' } },
  },
  {
    match: /\b(layanan|bikin|buat|pembuatan|website|software|aplikasi|fotografi|desain|network|services?|development|app)\b/,
    id: { text: 'Tim Wasla mengerjakan website, aplikasi web, software custom, serta kebutuhan jaringan, desain, dan dokumentasi. Untuk mulai, siapkan tujuan dan fitur yang dibutuhkan.', link: { label: 'Lihat layanan Wasla', href: '/tentang-kami#layanan' } },
    en: { text: 'Wasla works on websites, web apps, custom software, networks, design, and media production. Start with your goals and the features you need.', link: { label: 'Explore Wasla services', href: '/tentang-kami#layanan' } },
  },
]

export function supportAnswer(question: string, locale: Locale, websitePrice: string | null, promoActive: boolean): Reply {
  const en = locale === 'en'
  const query = question.normalize('NFKD').toLowerCase()
  if (/\b(promo|diskon|penawaran akhir tahun|potongan|discount|year.end offer)\b/.test(query)) {
    if (promoActive) return {
      text: en ? 'For the year-end offer, share your goals and budget. Wasla prepares a tailored website quote based on the features you need.' : 'Untuk promo akhir tahun, sebutkan kebutuhan dan kisaran budget. Tim Wasla akan menyusun penawaran website sesuai fitur yang kamu perlukan.',
      link: { label: en ? 'View offer terms' : 'Lihat syarat promo', href: yearEndPromo.termsHref },
    }
    return {
      text: en ? 'The year-end offer has closed. You can still ask Wasla for a website quote based on your budget.' : 'Promo akhir tahun sudah selesai. Kamu tetap bisa meminta penawaran website sesuai kebutuhan dan anggaran.',
      link: { label: en ? 'Request a quote' : 'Minta penawaran', href: '/kontak#konsultasi-form' },
    }
  }
  if (!durationQuestion.test(query) && !learningQuestion.test(query) && priceQuestion.test(query)) return {
    text: websitePrice && !/\b(foto|fotografi|photography|video)\b/.test(query)
      ? en ? `Published website packages start at ${websitePrice}. The final quote depends on the agreed scope and features.` : `Harga paket website yang tercantum mulai ${websitePrice}. Penawaran akhir mengikuti fitur dan lingkup yang disepakati.`
      : en ? 'See the pricing page for available packages. The project quote depends on scope and features.' : 'Lihat halaman paket untuk pilihan yang tersedia. Harga project mengikuti fitur dan lingkup pengerjaan.',
    link: { label: en ? 'Compare plans' : 'Bandingkan paket', href: '/paket-website' },
  }
  const topic = topics.find(({ match }) => match.test(query))
  return topic?.[locale] ?? {
    text: en ? 'Try asking about website pricing, courses, jobs, or examples of our work. For specific questions, choose a Wasla team contact.' : 'Coba tanya harga website, kelas IT, lowongan, atau contoh project. Untuk pertanyaan yang lebih spesifik, pilih salah satu kontak tim Wasla.',
    contact: true,
  }
}
