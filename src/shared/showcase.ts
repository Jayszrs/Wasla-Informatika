import type { Project } from './content-types'

type Copy = [indonesian: string, english: string]
type Showcase = {
  slug: string
  title: string
  category: string
  externalLink: string
  excerpt: Copy
  challenge: Copy
  solution: Copy
  results: Copy
  article: Copy
  technologies?: string[]
  articleSlug?: string
}

export const showcases: Showcase[] = [
  {
    slug: 'mahameru-baja-indonesia', title: 'Mahameru Baja Indonesia', category: 'Company Profile',
    externalLink: 'https://mahamerubaja.com/',
    excerpt: ['Website resmi pemasok besi dan baja Bekasi dengan katalog produk, layanan laser cutting, dan permintaan penawaran.', 'The official website of a Bekasi steel supplier, featuring a product catalogue, laser cutting services, and quote requests.'],
    challenge: ['Pelanggan datang dengan kebutuhan berbeda, mulai dari pembelian retail hingga pengadaan material dan pemotongan plat. Informasi tentang produk, spesifikasi, lokasi, dan kontak perlu mudah ditemukan dari Google maupun dari halaman utama.', 'Customers arrive with different needs, from retail orders to project procurement and plate cutting. Products, specifications, branches, and contacts need to be easy to find from search and from the homepage.'],
    solution: ['Website di mahamerubaja.com mengarahkan pengunjung ke retail Tambun, trading proyek, atau laser cutting. Katalog, halaman layanan, galeri pekerjaan, dan permintaan penawaran memberi calon pembeli jalur untuk mengecek kebutuhan material sebelum menghubungi tim. Halaman layanan juga memberi Google tujuan yang lebih relevan untuk pencarian lokal.', 'The website at mahamerubaja.com routes visitors to Tambun retail, project trading, or laser cutting. Its catalogue, service pages, work gallery, and quote request help buyers check their material needs before contacting the team. The service pages also give Google more relevant destinations for local searches.'],
    results: ['Pada tangkapan hasil penelusuran yang didokumentasikan tim, mahamerubaja.com tampil sebagai hasil organik pertama yang terlihat untuk “mahameru baja bekasi”, di bawah panel bisnis Google. Posisi ini merupakan cuplikan untuk kueri tersebut dan dapat berubah menurut lokasi dan waktu pencarian.', 'In the search screenshot documented by the team, mahamerubaja.com appeared as the first visible organic result for “mahameru baja bekasi”, below the Google business panel. This is a snapshot for that query and rankings can change by location and time.'],
    article: ['Mahameru Baja Indonesia memakai domain .com dan memperkuat visibilitas di Bekasi', 'Mahameru Baja Indonesia moves to .com and improves its visibility in Bekasi'],
    technologies: ['Next.js', 'React', 'PostgreSQL'],
  },
  {
    slug: 'siak-mutiara-hikmah', title: 'SIAK Mutiara Hikmah', category: 'Aplikasi Web',
    externalLink: 'https://siakmh.infinityfreeapp.com/',
    excerpt: ['Sistem akademik Yayasan Mutiara Hikmah untuk SD, SMP, dan SMA dengan dashboard sesuai unit dan peran.', 'Mutiara Hikmah Foundation’s academic system for elementary, junior, and senior high school, with dashboards by school and role.'],
    challenge: ['Kebutuhan pelaporan yayasan perlu berjalan bersama cara kerja tiap jenjang. Guru mengelola jadwal, kehadiran, dan nilai. Kepala sekolah meninjau laporan, sedangkan siswa dan orang tua perlu mengakses informasi yang berkaitan dengan akun mereka.', 'Foundation reporting needs to work alongside each school’s processes. Teachers manage schedules, attendance, and grades. School leaders review reports, and students and parents need access to information linked to their accounts.'],
    solution: ['Satu halaman masuk mengarahkan pengguna ke unit SD, SMP, atau SMA dan dashboard perannya. Sistem menggabungkan jadwal, absensi, jurnal, tahfidz, buku nilai, CBT, dan rapor. SD punya aturan nilai sumatif sendiri dan portalnya dapat dipasang dari browser, sementara SMP dan SMA mendukung peninjauan serta penerbitan rapor oleh kepala sekolah.', 'One sign-in directs users to their school and role dashboard. The system brings together timetables, attendance, journals, tahfidz, grading, computer-based tests, and report cards. Elementary school has its own grading rules and an installable portal. Junior and senior high school support school-leader review and publication of report cards.'],
    results: ['Yayasan dapat berpindah unit dari satu dashboard, sementara pengguna melihat kelas dan data sesuai izin akun. Galeri dashboard memakai akun dan data demo lokal untuk mendokumentasikan tiap jenjang.', 'The foundation can switch among schools in one dashboard while users see classes and data within their permissions. The dashboard gallery documents each level with local demo accounts and data.'],
    article: ['SIAK Mutiara Hikmah menyatukan administrasi akademik tiga jenjang', 'SIAK Mutiara Hikmah brings together administration across three school levels'],
    technologies: ['PHP', 'JavaScript', 'MariaDB', 'Docker'],
  },
  {
    slug: 'surat-pengantar-digital-cimuning', title: 'Surat Pengantar Digital Cimuning', category: 'Komunitas',
    externalLink: 'https://spdcimuning.wuaze.com/?i=1',
    excerpt: ['Portal warga dan pengurus RT/RW untuk mengajukan, memeriksa, dan mencetak surat pengantar.', 'A portal for residents and neighborhood officers to request, review, and print referral letters.'],
    challenge: ['Warga sering perlu memeriksa persyaratan, mengisi data berulang, dan menanyakan status surat kepada pengurus. RT dan RW juga perlu tahu siapa yang menangani pengajuan dan apa yang perlu diperbaiki.', 'Residents often need to check requirements, re-enter their details, and ask officers for updates. RT and RW officers also need to know which submissions are being handled and what needs correction.'],
    solution: ['Warga memilih jenis surat, melengkapi profil, dan mengunggah berkas melalui formulir bertahap. RT memeriksa data sebelum meneruskan pengajuan ke RW. Catatan revisi dan perubahan status tersimpan di riwayat, lalu warga bisa membuka tampilan cetak setelah proses selesai.', 'Residents choose a letter type, complete their profile, and upload files through a stepped form. RT officers review the information before forwarding it to RW. Revision notes and status changes stay in the history, and residents can open a printable version when the process is complete.'],
    results: ['Portal publik melayani RT 01–04 di RW 019, Cimuning. Galeri menyertakan antarmuka warga, pemeriksaan pengurus, dan contoh keluaran surat dari lingkungan uji.', 'The public portal serves RT 01–04 in RW 019, Cimuning. The gallery includes resident and officer screens and a sample letter from the test environment.'],
    article: ['Dari rumah ke RT dan RW lewat Surat Pengantar Digital Cimuning', 'From home to RT and RW through Cimuning’s digital referral letters'],
    technologies: ['PHP', 'MySQL', 'JavaScript'],
  },
  {
    slug: 'cbt-multi-sekolah', title: 'CBT Multi-Sekolah', category: 'Pendidikan',
    externalLink: 'https://script.google.com/a/~/macros/s/AKfycbwZ6vDz9Czb1Pyo0Z63NuOJAbGg3oqRb4BZrDIZ9DFI9ngBC36GehCaUY3_iHDqtDlL6A/exec',
    excerpt: ['Platform ujian berbasis komputer dengan panel pusat dan portal ujian untuk sekolah peserta.', 'A computer-based testing platform with a central console and exam portals for participating schools.'],
    challenge: ['Pengelola membutuhkan satu titik pengaturan akses sekolah. Di tiap sekolah, panitia tetap perlu mengatur siswa, pelajaran, bank soal, jadwal ujian, dan hasil sesuai unitnya.', 'The operators need a central place to manage school access. Each school still needs its own workflow for students, subjects, question banks, exam schedules, and results.'],
    solution: ['Panel admin pusat mengelompokkan akses menurut sekolah. Portal admin sekolah menyiapkan peserta, soal, ujian, dan nilai, sementara portal siswa menyediakan antarmuka untuk masuk dan mengerjakan ujian. Direktori paket proyek mendokumentasikan sekolah yang disiapkan untuk platform ini.', 'The central admin console groups access by school. School admins prepare participants, questions, exams, and results, and students have their own sign-in and testing interface. The project directory records the schools prepared for this platform.'],
    results: ['Panel admin pusat yang didokumentasikan memuat 60 entri sekolah. Nama “CBT 58 Sekolah” masih tampil pada judul Google Apps Script. Galeri memperlihatkan seluruh entri sekolah, dengan akses dan data akun disamarkan.', 'The documented central console lists 60 school entries, while “CBT 58 Sekolah” still appears in the Google Apps Script title. The gallery shows all school entries with account and access details masked.'],
    article: ['Satu sistem CBT untuk pengelola dan sekolah peserta', 'One CBT system for operators and participating schools'],
    technologies: ['Google Apps Script', 'JavaScript'],
  },
  {
    slug: 'istiqlal-bilingual-school', title: 'Istiqlal Bilingual School', category: 'Pendidikan',
    externalLink: 'https://istqlalbilingualschool.wuaze.com/?i=1',
    excerpt: ['Website sekolah dan portal PPDB 2027/2028 untuk SDIT, SMPIT, dan SMAIT.', 'A school website and 2027/2028 admissions portal for elementary, junior, and senior high school.'],
    challenge: ['Orang tua perlu membandingkan program dan jenjang, menemukan brosur, serta memahami proses pendaftaran sebelum mengisi data calon siswa.', 'Parents need to compare school levels and programmes, find brochures, and understand admissions before entering student information.'],
    solution: ['Beranda mengarahkan orang tua ke situs unit SDIT, SMPIT, dan SMAIT. Profil sekolah, galeri, berita, dan brosur memberi konteks tentang kurikulum dan kegiatan, sementara halaman PPDB memandu orang tua ke formulir sesuai kebutuhan pendaftaran.', 'The homepage directs families to the elementary, junior high, and senior high websites. The school profile, gallery, news, and brochures describe curricula and activities, while admissions pages guide families to the appropriate forms.'],
    results: ['Informasi untuk tiga jenjang, situs unit, dan pendaftaran tersedia lewat satu situs induk. Galeri mendokumentasikan situs publik dan formulir kosong.', 'Families can reach information, unit websites, and admissions for all three levels through the main site. The gallery documents public pages and blank forms.'],
    article: ['Istiqlal Bilingual School memandu calon orang tua dari profil sekolah ke PPDB', 'Istiqlal Bilingual School guides families from the school profile to admissions'],
    technologies: ['PHP', 'MySQL', 'JavaScript'],
  },
  {
    slug: 'mahameru-erp', title: 'ERP Mahameru Baja', category: 'Aplikasi Web',
    externalLink: 'https://trend-purse-49803698.figma.site/',
    excerpt: ['Demo ruang kerja operasional untuk transaksi, persediaan, data master, dan laporan Mahameru Baja.', 'An operations workspace demo for Mahameru Baja transactions, inventory, master data, and reporting.'],
    challenge: ['Tim operasional perlu melihat hubungan antara penjualan, pembelian, kas, dan stok tanpa membuka catatan terpisah setiap kali meninjau kegiatan toko.', 'Operations teams need to see how sales, purchasing, cash, and stock relate without opening separate records whenever they review store activity.'],
    solution: ['Dasbor harian merangkum transaksi dan kondisi stok. Navigasi memisahkan transaksi, data master, laporan, dan pengaturan. Operator dapat mengikuti transaksi dari ringkasan ke tampilan yang lebih rinci sesuai tugasnya.', 'The daily dashboard summarises transactions and stock. Navigation separates transactions, master data, reports, and settings. Operators can review a summary and open more detailed views as their work requires.'],
    results: ['Demo memperlihatkan jalur kerja operator dan tampilan laporan. Angka dan data operasional pada layar dokumentasi disamarkan.', 'The demo shows the operator workflow and reporting views. Operational data and values in the screenshots are masked.'],
    article: ['ERP Mahameru Baja merangkum transaksi dan persediaan dalam satu ruang kerja', 'Mahameru Baja ERP brings transactions and inventory into one workspace'],
  },
  {
    slug: 'warta-id', title: 'WARTA.ID', category: 'Portal Berita',
    externalLink: 'https://yellow-card-70440440.figma.site/',
    excerpt: ['Demo portal berita dengan sorotan editorial, kanal topik, indeks, pencarian, dan halaman artikel.', 'A news portal demo with editorial highlights, sections, an index, search, and article pages.'],
    challenge: ['Pembaca perlu membedakan berita utama, kabar terkini, dan liputan menurut topik tanpa kehilangan arah di halaman yang padat konten.', 'Readers need to distinguish top stories, recent coverage, and topics without getting lost on content-heavy pages.'],
    solution: ['Hierarki beranda memberi ruang untuk berita utama, sorotan, dan berita terkini. Kanal, indeks, dan pencarian membantu menemukan liputan. Halaman artikel membawa pembaca dari ringkasan ke isi, metadata, dan konten terkait.', 'The homepage hierarchy makes room for a lead story, highlights, and latest news. Sections, the index, and search make coverage easier to find. Article pages lead from the summary to the story, its metadata, and related coverage.'],
    results: ['Prototipe bisa dijelajahi lewat kanal dan artikel simulasi, termasuk tampilan ponsel. Naskah pada portal berfungsi sebagai konten contoh.', 'The prototype can be explored through its sections and sample stories, including on mobile. The portal uses demonstration articles.'],
    article: ['Hierarki editorial dan pencarian pada demo portal berita WARTA.ID', 'Editorial hierarchy and search in the WARTA.ID news portal demo'],
  },
  {
    slug: 'digital-multi-sinergy', title: 'Digital Multi Sinergy', category: 'Company Profile',
    externalLink: 'https://armor-olive-19544785.figma.site/',
    excerpt: ['Company profile digital untuk perusahaan solusi teknologi dan konektivitas.', 'A digital company profile for a technology and connectivity solutions business.'],
    challenge: ['Calon pelanggan perlu memahami profil, produk, dan jalur komunikasi perusahaan secara cepat. Kandidat juga membutuhkan akses langsung ke informasi karier.', 'Potential customers need quick access to the company profile, products, and contact channels. Job candidates also need a clear route to career information.'],
    solution: ['Beranda memberi gambaran tentang teknologi dan konektivitas. Navigasi mengarahkan pengunjung ke profil, katalog solusi, berita, karier, dan kontak dengan pola visual yang konsisten.', 'The homepage introduces the technology and connectivity offer. Navigation leads to the profile, solutions, news, careers, and contact using a consistent visual pattern.'],
    results: ['Demo menampilkan alur penelusuran company profile di desktop dan ponsel, dari pengenalan perusahaan hingga halaman kontak.', 'The demo shows the company profile journey on desktop and mobile, from the business introduction to the contact page.'],
    article: ['Digital Multi Sinergy menata katalog solusi dan informasi perusahaan', 'Digital Multi Sinergy organises its solutions and company information'],
  },
  {
    slug: 'kbihu-bani-saleh', title: 'KBIHU Bani Saleh', category: 'Company Profile',
    externalLink: 'https://ozone-stuck-39860459.figma.site/',
    excerpt: ['Website informasi haji dan umroh dengan program, jadwal, panduan, dan jalur konsultasi jamaah.', 'A Hajj and Umrah information website with programmes, schedules, guides, and a consultation route.'],
    challenge: ['Calon jamaah sering perlu mencari jadwal, membaca persiapan manasik, dan memahami jenis program sebelum menghubungi penyelenggara.', 'Prospective pilgrims often need to find dates, read preparation guides, and understand programme options before contacting an organiser.'],
    solution: ['Situs mengatur paket umroh dan bimbingan haji dalam navigasi terpisah. Detail program, jadwal, panduan jamaah, dan informasi kontak membantu pengguna mempersiapkan pertanyaan sebelum berkonsultasi.', 'The website separates Umrah packages and Hajj guidance in its navigation. Programme details, schedules, guides, and contact information help users prepare their questions before a consultation.'],
    results: ['Pengunjung dapat menelusuri program, membaca detail, serta menemukan informasi persiapan dan jalur konsultasi dari satu tempat.', 'Visitors can browse programmes, read their details, and find preparation information and consultation routes in one place.'],
    article: ['KBIHU Bani Saleh menata informasi perjalanan dan bimbingan jamaah', 'KBIHU Bani Saleh organises travel and guidance information for pilgrims'],
  },
  {
    slug: 'penggajian-wasla', title: 'Sistem Penggajian Wasla', category: 'Aplikasi Web',
    externalLink: 'https://wasla.site.je/',
    excerpt: ['Demo sistem penggajian dengan portal administrator dan akses mandiri untuk slip gaji karyawan.', 'A payroll system demo with an administrator portal and employee self-service for payslips.'],
    challenge: ['Tim administrasi perlu mengelola data, transaksi, dan ringkasan penggajian. Karyawan perlu memeriksa slipnya sendiri tanpa bertukar berkas lewat jalur manual.', 'Payroll administrators need to manage data, transactions, and summaries. Employees need to check their own payslips without relying on manual file sharing.'],
    solution: ['Administrator membuka dasbor, filter periode, transaksi, dan laporan di ruang kerja penggajian. Portal karyawan menyediakan riwayat periode, rincian komponen, cetak, dan unduh slip PDF.', 'Administrators use a dashboard, period filters, transactions, and reports in the payroll workspace. Employees can view periods, inspect pay components, and print or download their slips as PDFs.'],
    results: ['Kedua portal tersedia pada instalasi demo. Galeri mendokumentasikan alur admin serta pengalaman melihat slip dari komputer dan ponsel dengan data dummy.', 'Both portals are available in the demo installation. The gallery documents admin workflows and payslip access on desktop and mobile using dummy data.'],
    article: ['Dua portal untuk administrasi gaji dan akses slip karyawan', 'Two portals for payroll administration and employee payslips'],
    technologies: ['PHP', 'MySQL', 'Bootstrap', 'Chart.js'],
  },
]

export const showcaseSlugs = new Set(showcases.map(project => project.slug))
export const showcaseArticleSlug = (slug: string) => showcases.find(project => project.slug === slug)?.articleSlug || 'studi-kasus-' + slug

export const showcaseCreditsUpdatedAt = '2026-12-13T22:34:00+07:00'
export const showcaseDeveloper = { name: 'Jaelani Surya Saputra', path: '/tentang-kami/jaelani-surya-saputra' }

const developerNotes: Record<string, Copy> = {
  'siak-mutiara-hikmah': [
    'mengembangkan sistem akademik Mutiara Hikmah bersama Wasla Informatika. Tantangannya adalah menyatukan akses SD, SMP, dan SMA tanpa menghilangkan cara kerja tiap jenjang, dari pencatatan kelas hingga pengelolaan rapor.',
    'developed the Mutiara Hikmah academic system with Wasla Informatika. The challenge was to give the elementary, junior high, and senior high schools a shared point of access while preserving each school’s classroom records and report card workflows.',
  ],
  'surat-pengantar-digital-cimuning': [
    'mengembangkan aplikasi Surat Pengantar Digital Cimuning bersama Wasla Informatika. Alurnya menghubungkan pengajuan dari warga dengan pemeriksaan RT, tindak lanjut RW, dan dokumen yang bisa dicetak setelah proses selesai.',
    'developed Cimuning’s digital referral letter application with Wasla Informatika. The workflow connects a resident’s request to RT review, RW follow-up, and a printable document at the end of the process.',
  ],
  'cbt-multi-sekolah': [
    'mengembangkan platform CBT Multi-Sekolah bersama Wasla Informatika. Platform ini memberi pengelola pusat satu tempat untuk mengatur akses sambil menyediakan ruang kerja tiap sekolah untuk peserta, soal, jadwal, dan hasil ujian.',
    'developed the multi-school testing platform with Wasla Informatika. It gives central operators one place to manage access while each school has its own workspace for participants, questions, schedules, and results.',
  ],
  'istiqlal-bilingual-school': [
    'mengembangkan website dan alur pendaftaran Istiqlal Bilingual School bersama Wasla Informatika. Situs induk menghubungkan informasi SDIT, SMPIT, dan SMAIT dengan halaman PPDB, agar calon orang tua bisa menelusuri jenjang dan langkah pendaftaran dari satu tempat.',
    'developed the Istiqlal Bilingual School website and admissions workflow with Wasla Informatika. The main site connects information for all three school levels to admissions so families can explore programmes and registration steps in one place.',
  ],
}

export function showcaseDeveloperNote(projectSlug: string) {
  return developerNotes[projectSlug]
}

export function showcaseArticleModified(slug: string, updatedAt: string) {
  const assignment = showcases.find(project => (project.articleSlug || 'studi-kasus-' + project.slug) === slug)
  return assignment && developerNotes[assignment.slug] && Date.parse(updatedAt) < Date.parse(showcaseCreditsUpdatedAt)
    ? showcaseCreditsUpdatedAt : updatedAt
}

export const showcaseEnglish = Object.fromEntries(showcases.flatMap(project => [
  project.excerpt, project.challenge, project.solution, project.results, project.article,
]))

export function showcaseOrder(a: Project, b: Project) {
  return Number(showcaseSlugs.has(b.slug)) - Number(showcaseSlugs.has(a.slug)) ||
    Date.parse(b.updatedAt) - Date.parse(a.updatedAt) || b.id - a.id
}
