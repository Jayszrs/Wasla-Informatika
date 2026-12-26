import { accountingConsulting } from '@/shared/accounting-consulting'
import type { Locale } from '@/shared/i18n'
import { websitePackages, type WebsitePackage } from '@/shared/website-packages'
import { supportAnswer } from './support-answers'

const websiteSlugs = ['landing-page', 'company-profile-cms', 'web-application'] as const
type PlanSlug = typeof websiteSlugs[number]
export type SupportPlan = Pick<WebsitePackage, 'name'> & { slug: PlanSlug }
export type NaraReply = ReturnType<typeof supportAnswer> & { plan?: PlanSlug; recipient?: 'jaelani' | 'amat' }

export function supportPlans(plans: WebsitePackage[] | null | undefined): SupportPlan[] {
  return websiteSlugs.flatMap(slug => {
    const plan = (plans ?? websitePackages).find(candidate => candidate.slug === slug)
    return plan ? [{ slug, name: plan.name }] : []
  })
}

function planFrom(text: string): PlanSlug | undefined {
  if (/\b(landing\s?page|halaman promosi|satu halaman)\b/.test(text)) return 'landing-page'
  if (/\b(company\s?profi?le?|company website|profil (?:perusahaan|usaha|bisnis)|compro|cms)\b/.test(text)) return 'company-profile-cms'
  if (/\b(aplikasi web|web app(?:lication)?|aplikasi bisnis)\b/.test(text)) return 'web-application'
}

export function naraReply(question: string, locale: Locale, promoActive: boolean, plans: SupportPlan[], previous?: NaraReply): NaraReply {
  const en = locale === 'en'
  const text = question.toLowerCase().replace(/\b(harga|biaya)\s+nya\b/g, '$1nya')
  const namedPlan = planFrom(text)
  const reply = supportAnswer(text, locale, promoActive, previous?.intent)
  const budget = text.match(/\b(?:rp\s*)?\d{1,3}(?:[,.]\d{1,2})?\s*(?:jt|juta|ribu|rb)\b/)?.[0]
  const chosenPlan = namedPlan ?? (budget || reply.intent === 'price' || reply.intent === 'hosting' || reply.intent === 'timeline' || /^(?:kalau |kalo |dan )?yang (?:itu|tadi)\b/.test(text) ? previous?.plan : undefined)
  const plan = plans.find(item => item.slug === chosenPlan)
  const catalog = { label: en ? 'See packages' : 'Lihat rincian paket', href: '/paket-website' }
  const consultation = { label: en ? 'Discuss my project' : 'Bahas proyek saya', href: '/kontak#konsultasi-form' }
  const asksPrice = /\b(harga(?:nya)?|biaya(?:nya)?|budget|estimasi|ongkos(?:nya)?|tarif|berapa duit|berapa juta|cost|price|pricing|how much)\b/.test(text)

  if (/^(?:halo|hai|hi|hello|hey|pagi|siang|malam|permisi)[!.,\s]*$/.test(text)) return {
    text: en ? 'Hi, I’m Nara. What are you working on?' : 'Halo, aku Nara. Lagi mau bikin sesuatu atau ada yang ingin ditanyain tentang Wasla?',
  }
  if (/^(?:makasih|terima kasih|thanks|thank you|oke makasih)[!.,\s]*$/.test(text)) return {
    text: en ? 'You’re welcome! I’m here if anything else comes up.' : 'Sama-sama! Kalau nanti ada yang mau dibahas lagi, tanya aku aja.',
  }
  if (/\b(nomor|hubung\w*|chat|whatsapp|wa|contact|call|bicara)\b/.test(text)) {
    const recipient = /\bjaelani\b/.test(text) ? 'jaelani' : /\b(amat|ahmad|suroso)\b/.test(text) ? 'amat' : undefined
    if (recipient) return {
      text: recipient === 'jaelani'
        ? (en ? 'Here’s Jaelani’s WhatsApp for technical questions.' : 'Ini WhatsApp Jaelani. Kamu bisa langsung bahas fitur, integrasi, atau kebutuhan teknisnya.')
        : (en ? 'Here’s Pak Amat’s WhatsApp for project and budget questions.' : 'Ini WhatsApp Pak Amat. Kamu bisa langsung cerita soal proyek dan kisaran anggaranmu.'),
      intent: 'contact', contact: true, recipient,
    }
  }
  if (/\b(akuntansi|accounting|pembukuan|saldo awal|laporan keuangan|jurnal transaksi|accurate|zahir|chart of accounts)\b/.test(text)) return {
    text: asksPrice
      ? (en ? 'Pak Marhakim can help scope the work. Which accounting system do you use today, and will any existing data need to move?' : 'Untuk estimasinya, Pak Marhakim perlu tahu aplikasi yang sekarang dipakai dan apakah data lamanya perlu dipindahkan. Sekarang pencatatannya masih di Excel atau sudah pakai aplikasi?')
      : (en ? 'Pak Marhakim handles accounting software implementation. We can discuss your current records, who needs access, and what reports your team uses. What are you working with today?' : 'Bisa dibahas bareng Pak Marhakim. Biasanya kita mulai dari cara kamu mencatat transaksi sekarang, siapa yang perlu akses, dan laporan apa yang dipakai tim. Saat ini sudah pakai aplikasi apa?'),
    link: { label: en ? 'Accounting implementation' : 'Layanan aplikasi akuntansi', href: accountingConsulting.path },
    intent: 'consult',
  }
  if (plan && (asksPrice || budget) && !/\b(promo|diskon|discount)\b/.test(text)) {
    const scope = plan.slug === 'company-profile-cms'
      ? (en ? 'That includes a CMS so your team can update the site.' : 'Sudah termasuk CMS, jadi tim kamu bisa update konten sendiri.')
      : plan.slug === 'landing-page'
        ? (en ? 'It’s designed for one offer or campaign.' : 'Paket ini pas kalau fokusnya satu layanan, produk, atau kampanye.')
        : (en ? 'Features and integrations are scoped with your team.' : 'Fitur dan integrasinya kita tentukan sesuai alur kerja tim kamu.')
    return {
      text: budget && !en
        ? `Kalau budget kamu ${budget}, tim bisa bantu tentukan apa saja yang masuk cakupan ${plan.name}. Kamu sudah punya bahan seperti logo, foto, dan profil usaha?`
        : en
          ? `For ${plan.name}, the quote depends on the pages and features you need. ${scope} Do you already know what you want included?`
          : `Kalau untuk ${plan.name}, harganya mengikuti halaman dan fitur yang kamu butuhkan. ${scope} Kira-kira kamu sudah punya daftar halaman yang mau dibuat?`,
      link: budget ? consultation : catalog, plan: plan.slug, intent: 'price',
    }
  }
  if (reply.intent === 'price' && plans.length && !chosenPlan) {
    return {
      ...reply, link: catalog,
      text: en
        ? 'We can adapt the project scope to your budget. Is the website for a campaign, a company profile, or something your team will use for daily operations?'
        : 'Bisa disesuaikan sama budget kamu. Websitenya buat promosi satu layanan, profil usaha, atau dipakai tim untuk kerja sehari-hari? Dari situ kita bisa pilih paket yang paling dekat.',
    }
  }
  if (/\b(cms|dashboard konten)\b/.test(text) && /\b(artinya|maksudnya|apa itu|apa sih|what is)\b/.test(text)) return {
    ...reply, plan: chosenPlan,
    text: en
      ? 'A CMS is a dashboard for editing your website. For example, your team can update service descriptions, photos, or posts through it.'
      : 'CMS itu dashboard buat ngedit isi website. Misalnya, kamu bisa ganti foto, deskripsi layanan, atau artikel sendiri tanpa perlu buka kode.',
  }
  if (reply.intent === 'hosting' && /\b(domain|hosting)\b/.test(text)) return {
    ...reply, plan: chosenPlan,
    text: en
      ? 'We confirm domain and hosting in the quote. If you already have them, share the provider with the team so we can discuss whether to keep them.'
      : 'Domain dan hosting dicek di penawaran proyek. Kalau kamu sudah punya domain, kasih tahu nama penyedianya. Tim bisa cek apakah setup yang sekarang bisa dipakai.',
  }
  if (/\b(bisa|can you|do you)\b/.test(text) && /\b(website lama|existing site|existing website|sistem lama|lanjutin|lanjutkan|migrasi|redesign|redesain)\b/.test(text)) return {
    text: en
      ? 'We can review what you have. Share the public URL and tell us which part needs fixing. The team can then check the current setup before estimating.'
      : 'Boleh, kita cek dulu yang sudah ada. Kirim alamat website publiknya dan bagian mana yang pengin kamu benahi. Dari situ tim bisa lihat lingkupnya sebelum kasih estimasi.',
    link: consultation, intent: 'consult',
  }
  if (reply.intent === 'region') return {
    ...reply,
    text: en
      ? 'Yes, we work online across Indonesia. We can discuss your requirements and review the work together remotely. What are you planning to build?'
      : 'Bisa. Kita biasa koordinasi online untuk website, aplikasi, software custom, dan konsultasi IT di seluruh Indonesia. Kamu lagi mau bikin apa?',
  }
  if (reply.intent === 'website' && plan) return {
    ...reply, plan: plan.slug,
    text: en
      ? `We can discuss a ${plan.name} for your business. Is there an existing site or material you’d like to use?`
      : `Bisa kita bahas paket ${plan.name}. Kamu sudah punya website atau bahan seperti logo dan profil usaha, atau mau mulai dari awal?`,
  }
  if (reply.intent === 'timeline') return {
    ...reply, plan: chosenPlan,
    text: en
      ? 'We can estimate that once we know the pages, features, and what content is ready. Do you have a launch date in mind?'
      : 'Perkiraannya baru kelihatan setelah tim tahu jumlah halaman, fitur, dan kesiapan konten. Ada tanggal tertentu yang kamu kejar?',
  }
  if (reply.intent === 'consult' && reply.contact) return {
    ...reply,
    text: en
      ? 'Sure, tell me what you’re working on. What would you like the website or app to help with?'
      : 'Boleh, ceritain dulu kebutuhanmu. Bagian apa yang pengin kamu permudah lewat website atau aplikasi?',
  }
  if (!reply.intent && reply.contact) return {
    ...reply,
    text: en
      ? 'I couldn’t find an answer in my Wasla help topics. If this is about a project or a service, tell me a little more and I’ll try again.'
      : 'Aku belum menemukan jawaban yang cocok. Kalau ini soal proyek atau layanan Wasla, boleh ceritain sedikit konteksnya?',
  }
  return { ...reply, plan: chosenPlan }
}
