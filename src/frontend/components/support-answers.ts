import { indonesiaIT } from '@/shared/it-service-area'
import type { Locale } from '@/shared/i18n'
import { yearEndPromo } from '@/shared/year-end-promo'

type Copy = Record<Locale, string>
type Topic = {
  examples: string
  text: Copy
  link?: { href: string; label: Copy }
  contact?: boolean
}

const topics = {
  price: {
    examples: 'berapa harga website|harga|harganya|pricing|paket website|kisaran biaya|bikin web habis berapa|budget|anggaran|tarif|ongkos|biayanya berapa|cost|how much does a website cost|how much|quote estimate',
    text: {
      id: 'Biaya mengikuti jenis website, jumlah halaman, CMS, dan integrasi. Bandingkan paket yang tersedia, lalu sampaikan kisaran budget untuk mendapat estimasi sesuai kebutuhan.',
      en: 'Costs depend on the type of website, page count, CMS, and integrations. Compare the available packages, then share your budget for a tailored estimate.',
    },
    link: { href: '/paket-website', label: { id: 'Bandingkan paket', en: 'Compare packages' } },
  },
  timeline: {
    examples: 'berapa lama pengerjaan|durasi|jadwal pengerjaan|kapan jadi|kelar berapa hari|butuh waktu|deadline|jadinya kapan|bisa selesai minggu ini|how long does it take|turnaround|delivery time|timeline',
    text: {
      id: 'Jadwal bergantung pada jumlah halaman, fitur, kesiapan konten, dan revisi. Sampaikan tanggal yang Anda incar supaya tim bisa mengecek perkiraannya.',
      en: 'The schedule depends on page count, features, content readiness, and revisions. Share your target date so our team can check what is feasible.',
    },
    link: { href: '/kontak#konsultasi-form', label: { id: 'Bahas jadwal', en: 'Discuss your timeline' } },
  },
  region: {
    examples: 'cakupan wilayah|wilayah|lokasi|alamat|bekasi|jabodetabek|bandung|surabaya|medan|makassar|bali|yogyakarta|semarang|papua|kalimantan|sumatera|sulawesi|luar kota|beda pulau|melayani daerah mana|bisa online|pengerjaan online|remote|luar bekasi|bisa dari luar jawa|konsultasi jarak jauh|nationwide|service areas|where are you based|do you work remotely|remote projects',
    text: {
      id: 'Tim Wasla berbasis di Bekasi. Konsultasi IT, pembuatan website, aplikasi web, dan software custom bisa dikoordinasikan online dari seluruh Indonesia. Jika butuh pekerjaan di lokasi, sampaikan kota dan kebutuhannya saat konsultasi.',
      en: 'Wasla is based in Bekasi. We coordinate IT consulting, website development, web apps, and custom software online across Indonesia. Tell us your city and requirements if you need on-site work.',
    },
    link: { href: indonesiaIT.path, label: { id: 'Lihat layanan IT se-Indonesia', en: 'Explore IT services across Indonesia' } },
  },
  consult: {
    examples: 'saya ingin konsultasi|konsultasi IT|mau konsultasi|saya ingin melakukan konsultasi terkait kebutuhan saya|bisa ngobrol dulu|bagaimana cara pesan|minta penawaran|mulai project|booking|cara order|diskusi kebutuhan|IT consulting|start a project|book a consultation|request a quote',
    text: {
      id: 'Untuk mulai konsultasi, ceritakan tujuan, kendala saat ini, fitur utama, anggaran, dan target waktu. Anda bisa isi formulir atau langsung berbicara dengan tim lewat WhatsApp.',
      en: 'To get started, share your goals, current challenges, priority features, budget, and timeline. You can use the form or talk to our team on WhatsApp.',
    },
    link: { href: '/kontak#konsultasi-form', label: { id: 'Mulai konsultasi', en: 'Start a consultation' } },
    contact: true,
  },
  contact: {
    examples: 'kontak|hubungi admin|hubungin orangnya|nomor|wa|nomor whatsapp|whatsapp|bicara sama orang|cs manusia|boleh bicara dengan tim|jaelani|suroso|pak amat|talk to someone|human agent|phone|contact the team',
    text: {
      id: 'Pilih Jaelani untuk konsultasi teknis, atau Pak Amat untuk kebutuhan proyek dan anggaran.',
      en: 'Choose Jaelani for technical questions or Ahmad Suroso to discuss project requirements and budget.',
    },
    contact: true,
  },
  website: {
    examples: 'bikin web|pembuatan website|jasa website|website|situs|situs perusahaan|landing page|company profile|profil bisnis|katalog online|website sekolah|buat web untuk usaha kecil|web development|build a website|business website|website services',
    text: {
      id: 'Wasla membuat landing page, website company profile, dan situs dengan CMS. Ceritakan siapa pengunjungnya dan apa yang perlu mereka lakukan, misalnya lihat katalog, isi formulir, atau chat WhatsApp.',
      en: 'Wasla builds landing pages, company websites, and sites with a CMS. Tell us who will use it and what they should be able to do, such as browse a catalogue, submit a form, or contact you on WhatsApp.',
    },
    link: { href: '/layanan/website-development', label: { id: 'Lihat layanan website', en: 'Explore website development' } },
  },
  software: {
    examples: 'aplikasi|software|aplikasi buat gudang|gudang|sistem inventaris|stok|aplikasi stok barang|dashboard|erp|sistem internal|penggajian|sistem absensi|integrasi data|otomasi|alur persetujuan|aplikasi web|custom software|inventory system|track warehouse inventory|payroll system|workflow automation',
    text: {
      id: 'Wasla membuat aplikasi web dan software custom untuk stok, transaksi, persetujuan, dashboard, serta integrasi data. Siapkan contoh alur kerja dan daftar peran pengguna untuk membahas versi awal.',
      en: 'Wasla builds web apps and custom software for inventory, transactions, approvals, reporting, and data integration. Bring an example workflow and a user-role list to scope the first version.',
    },
    link: { href: '/layanan/custom-software', label: { id: 'Lihat layanan software', en: 'Explore custom software' } },
  },
  networking: {
    examples: 'jaringan komputer kantor|jaringan|server|firewall|wifi kantor|keamanan siber|cyber security|keamanan data|vpn kantor|backup|network security|networking|secure office network',
    text: {
      id: 'Wasla membantu merencanakan jaringan kantor, firewall, VPN, pengamanan server, dan kontrol akses. Saat konsultasi, sebutkan jumlah lokasi, perangkat, dan pengguna yang perlu akses.',
      en: 'Wasla helps plan office networks, firewalls, VPNs, server hardening, and access controls. Bring the number of locations, devices, and users that need access.',
    },
    link: { href: '/layanan/network-cyber-security', label: { id: 'Lihat layanan jaringan dan keamanan', en: 'Explore network and security services' } },
  },
  hosting: {
    examples: 'domain|hosting|maintenance|cms|nama domain|pemeliharaan|revisi|website sudah punya domain|pindah hosting|bisa edit sendiri|update konten|dukungan setelah tayang|support after launch|manage content|web hosting',
    text: {
      id: 'Paket Company Profile + CMS menyediakan dashboard untuk mengelola konten. Domain, hosting, revisi, dan dukungan setelah rilis dibahas dalam penawaran sesuai cakupan proyek.',
      en: 'The Company Profile + CMS package includes a content dashboard. Domain, hosting, revisions, and support after launch are agreed in the project quote.',
    },
    link: { href: '/paket-website', label: { id: 'Cek rincian paket', en: 'Check package details' } },
  },
  portfolio: {
    examples: 'lihat contoh project|contoh|project|portfolio|portofolio|proyek sebelumnya|hasil kerja|klien|galeri|karya|demo|lihat pekerjaan kalian|show me your portfolio|examples of your work|case studies',
    text: {
      id: 'Galeri memuat contoh website bisnis dan sekolah, serta aplikasi dan layanan untuk warga. Buka proyek yang mendekati kebutuhan Anda untuk melihat cuplikan dan rinciannya.',
      en: 'The gallery includes business and school websites, apps, and community services. Open a project similar to yours for screenshots and details.',
    },
    link: { href: '/portofolio', label: { id: 'Buka galeri proyek', en: 'See our work' } },
  },
  learning: {
    examples: 'kelas IT apa saja|kelas|kursus|belajar|coding|e learning|pemrograman|belajar pemula|daftar kelas|mau latihan bikin web|learning|courses|training|learn to code|what IT classes can I take',
    text: {
      id: 'Wasla punya kelas mandiri tentang coding web, jaringan komputer, dan keamanan siber defensif. Pilih kelas untuk melihat modul, latihan, dan kuis.',
      en: 'Wasla offers self-paced courses in web coding, computer networking, and defensive cybersecurity. Open a course to see its lessons, exercises, and quizzes.',
    },
    link: { href: '/e-learning#pilih-kelas', label: { id: 'Lihat kelas IT', en: 'Browse IT classes' } },
  },
  certificate: {
    examples: 'sertifikat|cara dapat sertifikat|ambil sertifikat|unduh sertifikat|kelulusan kelas|certificate|download completion certificate',
    text: {
      id: 'Sertifikat penyelesaian bisa diunduh setelah Anda lulus semua kuis di kelas yang dipilih.',
      en: 'Download a certificate of completion after passing every quiz in your chosen class.',
    },
    link: { href: '/e-learning#pilih-kelas', label: { id: 'Buka halaman kelas', en: 'Browse classes' } },
  },
  jobs: {
    examples: 'ada info lowongan|lowongan|karier|karir|magang|loker|lamar|rekrutmen|internship|job|careers|where can I find job listings',
    text: {
      id: 'Cek lowongan dan magang yang dikurasi di halaman Karier. Status, persyaratan, dan cara melamar tersedia di tautan sumber tiap posisi.',
      en: 'The Careers page lists curated jobs and internships. Open the original listing for status, requirements, and application instructions.',
    },
    link: { href: '/karier', label: { id: 'Buka info karier', en: 'Browse job listings' } },
  },
  services: {
    examples: 'layanan|layanan apa saja|bisa bantu apa|fotografi|dokumentasi acara|video editing|desain grafis|photography|what services do you offer|media production',
    text: {
      id: 'Tim Wasla menangani website, aplikasi, software custom, jaringan, desain, dan dokumentasi. Buka daftar layanan untuk melihat cakupan dan kontak yang sesuai.',
      en: 'Wasla works on websites, apps, custom software, networks, design, and media production. See the service list for scope and contact options.',
    },
    link: { href: '/tentang-kami#layanan', label: { id: 'Lihat layanan Wasla', en: 'Browse Wasla services' } },
  },
} satisfies Record<string, Topic>

type Intent = keyof typeof topics
type Reply = { text: string; link?: { label: string; href: string }; contact?: boolean; intent?: Intent }

const stopWords = new Set('ada aja akan aku apa apakah atau bagi bisa bu buat can cara dari dan dengan di do dong for from gimana gua gw how i ingin in it itu jadi kak kalian kalau kalo kami ke lo mau me nih of pak pengen pengin please saya sy the to untuk wasla would ya yang you your'.split(' '))

// Compare typed questions with labelled examples. Word and phrase matches carry
// more weight than character fragments, which help with typos and word endings.
function vector(text: string) {
  const words = (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter(word => !stopWords.has(word))
  const features = new Map<string, number>()
  words.forEach((word, index) => {
    features.set(`word:${word}`, 2)
    if (index) features.set(`phrase:${words[index - 1]} ${word}`, 2)
    const padded = `^${word}$`
    for (let i = 0; i < padded.length - 2; i++) features.set(`fragment:${padded.slice(i, i + 3)}`, 0.45)
  })
  const norm = Math.hypot(...features.values())
  for (const [feature, weight] of features) features.set(feature, weight / norm)
  return features
}

let examples: { intent: Intent; vector: ReturnType<typeof vector> }[] | undefined

function classify(question: string, omitPrice = false): Intent | undefined {
  const input = vector(question)
  if (!input.size) return
  examples ??= (Object.keys(topics) as Intent[]).flatMap(intent =>
    topics[intent].examples.split('|').map(text => ({ intent, vector: vector(text) })))
  const scores = new Map<Intent, number>()
  for (const example of examples) {
    if (omitPrice && example.intent === 'price') continue
    let score = 0
    let coverage = 0
    let exactWord = false
    for (const [feature, weight] of example.vector) {
      const match = input.get(feature)
      if (!match) continue
      score += weight * match
      coverage += weight ** 2
      if (feature.startsWith('word:')) exactWord = true
    }
    if (exactWord) score = score * 0.72 + coverage * 0.28
    scores.set(example.intent, Math.max(score, scores.get(example.intent) ?? 0))
  }
  const [best, next] = [...scores.entries()].sort((a, b) => b[1] - a[1])
  if (best[1] >= 0.44 && best[1] - next[1] >= 0.04) return best[0]
}

function replyFor(intent: Intent, locale: Locale): Reply {
  const topic: Topic = topics[intent]
  return {
    text: topic.text[locale],
    ...(topic.link && { link: { href: topic.link.href, label: topic.link.label[locale] } }),
    ...(topic.contact && { contact: true }),
    intent,
  }
}

export function supportAnswer(question: string, locale: Locale, promoActive: boolean, previous?: Intent): Reply {
  const en = locale === 'en'
  const query = question.toLowerCase()
  if (/\b(promo|diskon|potongan|discount|year.end offer)\b/.test(query)) {
    return promoActive ? {
      text: en ? 'Share your goals and budget to discuss a tailored quote under the year-end offer.' : 'Untuk promo akhir tahun, sebutkan kebutuhan dan budget agar tim Wasla bisa menyiapkan penawaran.',
      link: { label: en ? 'View offer terms' : 'Lihat syarat promo', href: yearEndPromo.termsHref },
    } : {
      text: en ? 'The year-end offer has closed. You can still request a quote for your project.' : 'Promo akhir tahun sudah selesai. Anda tetap bisa meminta penawaran sesuai kebutuhan proyek.',
      link: { label: en ? 'Request a quote' : 'Minta penawaran', href: '/kontak#konsultasi-form' },
    }
  }

  const asksPrice = /\b(harga(?:nya)?|biaya(?:nya)?|budget|tarif|anggaran|ongkos(?:nya)?|pricing|price|cost|how much)\b/.test(query)
  const asksTime = /\b(berapa lama|berapa hari|berapa minggu|kapan jadi|deadline|how long|turnaround)\b/.test(query)
  const followUp = (asksPrice || asksTime) && /^(?:(?:trus|terus|sama|dan|kalau|kalo|and|what about)\s+)?(?:harga(?:nya)?|biaya(?:nya)?|budget|tarif|anggaran|berapa (?:lama|hari|minggu)|deadline|price|pricing|cost|how much|how long)(?:\s+(?:berapa|gimana|ya|kak|pak|bu|dong|is it|does it take))*[?.!\s]*$/.test(query)
  const matched = classify(query, asksPrice)
  const subject = followUp ? previous : matched

  if (asksPrice && subject === 'learning') return replyFor('learning', locale)
  if (asksPrice && (subject === 'software' || subject === 'networking' || subject === 'consult')) {
    return {
      text: en ? 'The estimate depends on the scope and requirements. Share what you need and your budget so Wasla can prepare a quote.' : 'Estimasi mengikuti lingkup dan kebutuhan. Ceritakan kebutuhan dan kisaran anggaran agar tim Wasla bisa menyiapkan penawaran.',
      link: { label: en ? 'Request an estimate' : 'Minta estimasi', href: '/kontak#konsultasi-form' },
      intent: subject,
    }
  }
  if (asksTime) return { ...replyFor('timeline', locale), intent: followUp ? previous ?? 'timeline' : subject ?? 'timeline' }
  if (asksPrice) return { ...replyFor('price', locale), intent: subject ?? 'price' }
  if (/\b(?:di|dari|from) [a-z][a-z ]{2,40}[, ]+\s*(?:apakah\s+)?(?:bisa|dilayani|available)\b/.test(query)) return replyFor('region', locale)
  if (matched) return replyFor(matched, locale)

  return {
    text: en ? 'I couldn’t match that question to Wasla’s help topics. Try describing what you need or ask our team directly.' : 'Saya belum menemukan jawaban yang pas. Coba jelaskan kebutuhan Anda sedikit lagi atau hubungi tim Wasla.',
    contact: true,
  }
}
