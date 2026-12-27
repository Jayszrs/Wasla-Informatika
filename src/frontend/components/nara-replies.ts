import { accountingConsulting } from '@/shared/accounting-consulting'
import type { Locale } from '@/shared/i18n'
import { formatRupiah, hasPublicPackagePrice, websitePackages, type WebsitePackage } from '@/shared/website-packages'
import { supportAnswer } from './support-answers'

const websiteSlugs = ['landing-page', 'company-profile-cms', 'web-application', 'undangan-digital'] as const
type PlanSlug = typeof websiteSlugs[number]
export type SupportPlan = Pick<WebsitePackage, 'name' | 'startingPrice'> & { slug: PlanSlug; price?: number }
export type NaraReply = ReturnType<typeof supportAnswer> & { plan?: PlanSlug; recipient?: 'jaelani' | 'amat' }

export function supportPlans(plans: WebsitePackage[] | null | undefined): SupportPlan[] {
  return websiteSlugs.flatMap(slug => {
    const plan = (plans ?? websitePackages).find(candidate => candidate.slug === slug)
    return plan ? [{ slug, name: plan.name, price: hasPublicPackagePrice(plan) ? plan.price : undefined, startingPrice: plan.startingPrice }] : []
  })
}

function planFrom(text: string): PlanSlug | undefined {
  if (/\b(undangan (?:digital|online|nikah|pernikahan)|digital invitation|wedding invitation)\b/.test(text)) return 'undangan-digital'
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
  const project = /\b(?:rw\s*0{0,2}(7|24)|danau\s+cipeucang|cipeucang\s+lake|kiyometa)\b/.exec(text)

  if (project && !asksPrice) {
    const rw = project[1]?.padStart(3, '0')
    const danau = project[0].includes('cipeucang')
    const slug = rw ? `rw-${rw}-cimuning` : danau ? 'danau-cipeucang' : 'kiyometa'
    const description = rw
      ? (en ? `RW ${rw} Cimuning is a demo neighbourhood website with residents’ guides, a management directory, facilities, and a gallery.` : `Profil RW ${rw} Cimuning adalah rancangan website warga dengan panduan layanan, daftar pengurus, fasilitas, dan galeri.`)
      : danau
        ? (en ? 'The Danau Cipeucang profile includes visitor information, a map, and a gallery of illustrations.' : 'Profil Danau Cipeucang memuat informasi kunjungan, peta, dan galeri ilustrasi.')
        : (en ? 'The Kiyometa company profile showcases its brand, services, and contact information.' : 'Company profile Kiyometa memperkenalkan merek, layanan, dan kontak perusahaan.')
    return { text: description, intent: 'portfolio', link: { label: en ? 'Open project' : 'Lihat proyek', href: `/portofolio/${slug}` } }
  }
  if (/\b(ubuntu|mikrotik|wireshark|pfsense|wireguard|tools jaringan|network tools)\b/.test(text) && /\b(pakai|tools|teknologi|wasla|stack|use)\b/.test(text)) return {
    text: en ? 'We use tools such as Ubuntu Server for server administration, MikroTik RouterOS for routing, Wireshark for diagnostics, and WireGuard for remote access.' : 'Contoh perangkat yang kami gunakan antara lain Ubuntu Server untuk administrasi server, MikroTik RouterOS untuk routing, Wireshark untuk diagnostik, dan WireGuard untuk akses jarak jauh.',
    link: { label: en ? 'See our network tools' : 'Lihat teknologi jaringan', href: '/tentang-kami#teknologi-tim' }, intent: 'networking',
  }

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
  if (plan?.price !== undefined && (asksPrice || budget || plan.slug === 'undangan-digital')) {
    const price = formatRupiah(plan.price)
    const amount = plan.startingPrice ? (en ? `starts at ${price}` : `mulai ${price}`) : price
    const invitation = plan.slug === 'undangan-digital'
    return {
      text: invitation
        ? (en ? `A digital invitation is ${amount} per invitation. You get a template, event details, and a shareable link.` : `Undangan digital ${amount} per undangan. Kamu bisa memilih tema, menambahkan detail acara, dan membagikan tautannya.`)
        : (en ? `A landing page ${amount}. It works well for promoting one service or product. What do you want visitors to do on the page?` : `Landing page ${amount}, cocok untuk promosi satu layanan atau produk. Kamu ingin pengunjung lihat katalog, isi formulir, atau langsung chat?`),
      link: catalog, plan: plan.slug, intent: 'price',
    }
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
  if (asksPrice && reply.link?.href === '/paket-website' && plans.length && !chosenPlan) {
    const from = plans.find(item => item.slug === 'landing-page')?.price
    const starting = from === undefined ? '' : en ? `A landing page starts at ${formatRupiah(from)}. ` : `Landing page mulai ${formatRupiah(from)}. `
    return {
      ...reply, link: catalog,
      text: en
        ? `${starting}Is the website for a campaign, a company profile, or something your team will use for daily operations?`
        : `${starting}Websitenya buat promosi, profil usaha, atau dipakai tim untuk kerja sehari-hari? Dari situ kita bisa pilih paket yang sesuai.`,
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
