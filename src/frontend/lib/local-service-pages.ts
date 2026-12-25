import type { Locale } from '@/shared/i18n'

type Copy = Record<Locale, string>
type Detail = { title: Copy; text: Copy }
type Example = Detail & { slug: string }
type LocalService = {
  path: string
  updatedAt: string
  area: { name: string; type: 'City' | 'AdministrativeArea' }
  service: 'website-development' | 'custom-software'
  title: Copy
  description: Copy
  scope: { title: Copy; details: Detail[] }
  examples: Example[]
  preparation: Detail
}

export const localServicePages = {
  websiteJakarta: {
    path: '/jasa-pembuatan-website-jakarta',
    updatedAt: '2026-12-24',
    area: { name: 'DKI Jakarta', type: 'AdministrativeArea' },
    service: 'website-development',
    title: { id: 'Jasa Pembuatan Website Jakarta', en: 'Website Development in Jakarta' },
    description: {
      id: 'Pembuatan website untuk bisnis dan organisasi di Jakarta. Rancang company profile, katalog layanan, dan formulir penawaran yang bisa dikelola tim Anda.',
      en: 'Website development for businesses and organisations in Jakarta. Build a company website, service catalogue, and enquiry forms your team can manage.',
    },
    scope: {
      title: { id: 'Dari pencarian sampai permintaan penawaran', en: 'From search to sales enquiry' },
      details: [
        {
          title: { id: 'Halaman layanan yang menjawab pertanyaan pembeli', en: 'Service pages that answer buyers’ questions' },
          text: {
            id: 'Untuk bisnis B2B, kelompokkan layanan berdasarkan kebutuhan calon pembeli. Sertakan spesifikasi, proyek yang relevan, dan cara meminta penawaran di setiap halaman layanan.',
            en: 'For B2B businesses, organise services around buyers’ needs. Include specifications, relevant projects, and a way to request a quote on each service page.',
          },
        },
        {
          title: { id: 'Formulir yang mengarahkan prospek ke tim yang tepat', en: 'Forms that route enquiries to the right team' },
          text: {
            id: 'Tentukan informasi yang dibutuhkan tim penjualan, misalnya jenis layanan, lokasi, dan target waktu. Untuk bisnis dengan beberapa cabang, jelaskan cakupan tiap cabang agar pertanyaan bisa diteruskan ke penanggung jawabnya.',
            en: 'Decide what sales needs to know, such as the service, location, and timeline. For businesses with several branches, explain what each branch covers so enquiries can reach the right person.',
          },
        },
        {
          title: { id: 'CMS dan pengukuran setelah peluncuran', en: 'Content management and measurement after launch' },
          text: {
            id: 'Petakan siapa yang memperbarui halaman, siapa yang menyetujui publikasi, dan tindakan yang perlu diukur. Contohnya pengiriman formulir atau klik WhatsApp dari halaman layanan.',
            en: 'Agree on who updates pages, who approves publication, and which actions to measure. Examples include form submissions and WhatsApp clicks from service pages.',
          },
        },
      ],
    },
    examples: [
      {
        slug: 'digital-multi-sinergy',
        title: { id: 'Digital Multi Sinergy', en: 'Digital Multi Sinergy' },
        text: { id: 'Demo company profile yang menata katalog solusi, profil perusahaan, karier, dan kontak.', en: 'A company website demo that organises a solutions catalogue, company profile, careers, and contact details.' },
      },
      {
        slug: 'istiqlal-bilingual-school',
        title: { id: 'Istiqlal Bilingual School', en: 'Istiqlal Bilingual School' },
        text: { id: 'Website induk yang memandu orang tua ke profil jenjang, brosur, dan pendaftaran sekolah.', en: 'A central website that guides families to school profiles, brochures, and admissions.' },
      },
    ],
    preparation: {
      title: { id: 'Persiapan sebelum meminta penawaran', en: 'What to prepare before requesting a quote' },
      text: {
        id: 'Siapkan jenis pelanggan yang ingin dijangkau, daftar layanan, contoh pertanyaan yang sering masuk, serta materi yang siap diterbitkan. Biaya mengikuti cakupan halaman, CMS, dan integrasi. Jika website lama masih dipakai, sertakan daftar URL dan informasi siapa yang mengelola domain agar migrasi dapat direncanakan.',
        en: 'Bring a description of your target customers, service list, common enquiries, and publication-ready materials. Costs depend on pages, content management, and integrations. If you have a current site, list its URLs and identify who manages the domain so we can plan the migration.',
      },
    },
  },
  systemsBekasi: {
    path: '/jasa-pembuatan-sistem-bekasi',
    updatedAt: '2026-12-24',
    area: { name: 'Kota Bekasi', type: 'City' },
    service: 'custom-software',
    title: { id: 'Jasa Pembuatan Sistem Bekasi', en: 'Custom Business Systems in Bekasi' },
    description: {
      id: 'Pengembangan sistem untuk bisnis dan organisasi di Bekasi, mulai dari stok dan transaksi hingga persetujuan dokumen serta dashboard operasional.',
      en: 'Custom systems for businesses and organisations in Bekasi, from inventory and transactions to document approvals and operations dashboards.',
    },
    scope: {
      title: { id: 'Prioritaskan alur operasional sehari-hari', en: 'Prioritise day-to-day operations' },
      details: [
        {
          title: { id: 'Persediaan, pembelian, dan penjualan', en: 'Inventory, purchasing, and sales' },
          text: {
            id: 'Mulai dari perpindahan barang yang perlu dicatat, termasuk stok masuk, penjualan, retur, dan penyesuaian hasil stok opname. Tentukan apakah stok harus dipisahkan per gudang, cabang, atau satuan produk.',
            en: 'Start with movements to record, including receipts, sales, returns, and stocktake adjustments. Decide whether stock should be tracked by warehouse, branch, or product unit.',
          },
        },
        {
          title: { id: 'Persetujuan dokumen dan riwayat status', en: 'Document approvals and status history' },
          text: {
            id: 'Tentukan siapa yang mengajukan, memeriksa, menyetujui, dan menerima hasil. Catatan revisi dan riwayat status membantu petugas melanjutkan pekerjaan saat tanggung jawab berpindah.',
            en: 'Decide who submits, checks, approves, and receives the result. Revision notes and status history help staff continue the work when responsibility changes hands.',
          },
        },
        {
          title: { id: 'Pemindahan data dari spreadsheet', en: 'Moving data from spreadsheets' },
          text: {
            id: 'Uji impor pada satu contoh data master dan satu periode transaksi. Cocokkan saldo awal dan stok sebelum menetapkan tanggal perpindahan operasional.',
            en: 'Test the import with one master dataset and one period of transactions. Reconcile opening balances and stock before setting a cutover date.',
          },
        },
      ],
    },
    examples: [
      {
        slug: 'mahameru-erp',
        title: { id: 'Demo ERP Mahameru Baja', en: 'Mahameru Baja ERP demo' },
        text: { id: 'Contoh ruang kerja untuk transaksi, persediaan, data master, dan laporan pemasok baja di Bekasi.', en: 'An example workspace for transactions, inventory, master data, and reporting for a steel supplier in Bekasi.' },
      },
      {
        slug: 'surat-pengantar-digital-cimuning',
        title: { id: 'Surat Pengantar Digital Cimuning', en: 'Cimuning Digital Referral Letters' },
        text: { id: 'Portal pengajuan surat yang memperlihatkan pemeriksaan berjenjang, catatan revisi, dan hasil siap cetak.', en: 'A referral-letter portal showing staged reviews, revision notes, and printable results.' },
      },
    ],
    preparation: {
      title: { id: 'Ruang lingkup dan cara kerja di Bekasi', en: 'Scope and coordination in Bekasi' },
      text: {
        id: 'Bawa diagram alur kerja sederhana, contoh laporan dengan data samaran, dan daftar peran pengguna. Untuk kegiatan gudang atau toko, sebutkan perangkat yang tersedia, kebutuhan cetak atau pemindai, serta kondisi internet. Lingkup pengujian, pelatihan, dan pendampingan disepakati saat konsultasi.',
        en: 'Bring a simple workflow diagram, a report with sample data, and a list of user roles. For warehouse or retail work, identify available devices, printing or scanning needs, and internet conditions. Testing, training, and support are agreed during consultation.',
      },
    },
  },
  systemsJakarta: {
    path: '/jasa-pembuatan-sistem-jakarta',
    updatedAt: '2026-12-24',
    area: { name: 'DKI Jakarta', type: 'AdministrativeArea' },
    service: 'custom-software',
    title: { id: 'Jasa Pembuatan Sistem Jakarta', en: 'Custom Business Systems in Jakarta' },
    description: {
      id: 'Pembuatan sistem internal untuk perusahaan di Jakarta. Bahas aplikasi persetujuan, portal karyawan, dashboard lintas cabang, dan integrasi dengan software yang sudah Anda pakai.',
      en: 'Internal systems for companies in Jakarta. Discuss approval workflows, employee portals, multi-branch dashboards, and integrations with your current software.',
    },
    scope: {
      title: { id: 'Sistem untuk kerja lintas divisi dan cabang', en: 'Systems for work across teams and branches' },
      details: [
        {
          title: { id: 'Persetujuan dengan batas wewenang yang jelas', en: 'Approvals with clear authority limits' },
          text: {
            id: 'Untuk pengadaan, pengeluaran, atau permintaan operasional, petakan batas nilai dan pengganti saat pemberi persetujuan berhalangan. Sepakati rincian yang perlu disimpan agar keputusan bisa diperiksa kembali.',
            en: 'For procurement, expenses, or operations requests, map approval thresholds and backup approvers. Agree which details to retain so decisions can be reviewed later.',
          },
        },
        {
          title: { id: 'Portal karyawan dan dasbor menurut peran', en: 'Employee portals and role-based dashboards' },
          text: {
            id: 'Tentukan data yang boleh dilihat atau diubah oleh staf, manajer, dan kantor pusat. Laporan bisa dirancang mengikuti struktur cabang, periode, serta indikator yang benar-benar dipakai saat rapat operasional.',
            en: 'Decide what employees, managers, and head office can view or change. Reports can follow branch structures, reporting periods, and the metrics used in operations meetings.',
          },
        },
        {
          title: { id: 'Integrasi dan uji coba pada satu tim', en: 'Integration and a pilot with one team' },
          text: {
            id: 'Tentukan sistem mana yang menjadi sumber utama data karyawan atau transaksi. Mulai dari satu alur kerja dan satu tim, lalu uji kasus gagal sinkron, data ganda, dan hasil laporan sebelum memperluas penggunaan.',
            en: 'Identify the authoritative source for employee or transaction data. Start with one workflow and one team, then test failed syncs, duplicates, and report output before expanding use.',
          },
        },
      ],
    },
    examples: [
      {
        slug: 'penggajian-wasla',
        title: { id: 'Demo Sistem Penggajian Wasla', en: 'Wasla Payroll System demo' },
        text: { id: 'Portal administrator untuk periode penggajian dan akses mandiri karyawan untuk melihat slip.', en: 'An administrator portal for payroll periods and an employee self-service view for payslips.' },
      },
      {
        slug: 'cbt-multi-sekolah',
        title: { id: 'CBT Multi-Sekolah', en: 'Multi-School Computer-Based Testing' },
        text: { id: 'Contoh panel pusat untuk mengatur akses tiap unit, dengan portal tersendiri bagi admin sekolah dan peserta.', en: 'An example central console for managing access by unit, with dedicated portals for school staff and participants.' },
      },
    ],
    preparation: {
      title: { id: 'Yang dibutuhkan untuk estimasi', en: 'What we need to estimate the work' },
      text: {
        id: 'Siapkan daftar divisi dan cabang yang terlibat, tabel peran, contoh dokumen, serta nama aplikasi yang perlu terhubung. Estimasi mengikuti jumlah alur, kedalaman integrasi, dan tahapan rilis. Tentukan sejak awal siapa yang menyetujui perubahan dan siapa yang menangani sistem setelah serah terima.',
        en: 'Prepare a list of teams and branches, a role matrix, sample documents, and the systems that need to connect. Estimates depend on workflows, integration depth, and release stages. Identify who approves changes and who supports the system after handover.',
      },
    },
  },
  websiteBandung: {
    path: '/jasa-pembuatan-website-bandung',
    updatedAt: '2026-12-25',
    area: { name: 'Bandung Raya', type: 'AdministrativeArea' },
    service: 'website-development',
    title: { id: 'Jasa Pembuatan Website Bandung', en: 'Website Development in Bandung' },
    description: {
      id: 'Pembuatan website jarak jauh untuk bisnis Bandung Raya yang butuh katalog produk, halaman pemesanan, atau profil usaha dengan CMS.',
      en: 'Remote website development for Greater Bandung businesses that need a product catalogue, booking page, or company website with a CMS.',
    },
    scope: {
      title: { id: 'Website untuk katalog produk dan reservasi', en: 'Websites for catalogues and bookings' },
      details: [
        {
          title: { id: 'Katalog untuk brand dan produsen', en: 'Catalogues for brands and manufacturers' },
          text: {
            id: 'Kelompokkan produk menurut kategori dan varian. Kalau stok dan harga sering berubah, tentukan siapa yang memperbaruinya lewat CMS. Gunakan formulir penawaran jika harga bergantung pada jumlah pesanan.',
            en: 'Group products by category and variant. If stock and pricing change often, assign someone to update them in the CMS. Use an enquiry form when prices depend on the order quantity.',
          },
        },
        {
          title: { id: 'Reservasi untuk layanan dan tempat usaha', en: 'Bookings for services and venues' },
          text: {
            id: 'Tuliskan jam operasional, lokasi, kapasitas, dan ketentuan pembatalan. Jika staf harus memeriksa ketersediaan manual, formulir bisa menerima permintaan dengan jadwal pilihan, lalu staf mengonfirmasi lewat kontak resmi.',
            en: 'Publish opening hours, location, capacity, and cancellation terms. If staff check availability manually, let customers request a preferred slot and have staff confirm it through an official contact.',
          },
        },
        {
          title: { id: 'Foto produk yang nyaman dibuka di ponsel', en: 'Product photos that load well on phones' },
          text: {
            id: 'Tentukan foto utama untuk setiap kategori dan siapkan keterangan yang membantu pembeli membedakan varian. Tim Wasla bisa membahas ukuran gambar dan alur unggah agar katalog tetap mudah diperbarui.',
            en: 'Choose a lead photo for each category and captions that help buyers distinguish variants. Wasla can advise on image sizes and the upload workflow so the catalogue stays easy to update.',
          },
        },
      ],
    },
    examples: [
      {
        slug: 'cimuning-e-katalog',
        title: { id: 'Cimuning E-Katalog', en: 'Cimuning E-Catalogue' },
        text: { id: 'Contoh pengelompokan produk dan profil usaha dalam katalog yang dibangun untuk Cimuning.', en: 'An example of organising products and business profiles for the Cimuning catalogue.' },
      },
      {
        slug: 'mahameru-baja-indonesia',
        title: { id: 'Mahameru Baja Indonesia', en: 'Mahameru Baja Indonesia' },
        text: { id: 'Contoh company profile yang menyusun informasi produk dan layanan untuk calon pembeli.', en: 'A company website that organises product and service information for prospective buyers.' },
      },
    ],
    preparation: {
      title: { id: 'Persiapan proyek jarak jauh dari Bandung Raya', en: 'Preparing a remote project from Greater Bandung' },
      text: {
        id: 'Kami melayani konsultasi online dari Kota Bandung, Cimahi, Kabupaten Bandung, dan Bandung Barat. Siapkan contoh katalog, foto, area pengiriman atau layanan, dan alur pemesanan. Bahas pengelolaan pembayaran atau sinkronisasi stok sejak awal jika memang diperlukan.',
        en: 'We consult online with businesses in Bandung, Cimahi, Bandung Regency, and West Bandung. Bring a sample catalogue, photos, delivery or service areas, and your ordering process. Discuss payments or stock synchronisation early if needed.',
      },
    },
  },
  systemsSurabaya: {
    path: '/jasa-pembuatan-sistem-surabaya',
    updatedAt: '2026-12-25',
    area: { name: 'Surabaya', type: 'City' },
    service: 'custom-software',
    title: { id: 'Jasa Pembuatan Sistem Surabaya', en: 'Custom Business Systems in Surabaya' },
    description: {
      id: 'Pengembangan software jarak jauh untuk tim distribusi dan operasional di Surabaya. Bahas alur pesanan, pengiriman, retur, dan laporan antar lokasi.',
      en: 'Remote software development for distribution and operations teams in Surabaya. Plan order processing, dispatch, returns, and reporting across locations.',
    },
    scope: {
      title: { id: 'Alur distribusi dari pesanan sampai retur', en: 'Distribution workflows from orders to returns' },
      details: [
        {
          title: { id: 'Pesanan, stok yang dipesan, dan pengiriman parsial', en: 'Orders, stock reservations, and partial dispatch' },
          text: {
            id: 'Sepakati kapan barang dianggap dipesan, kapan stok berkurang, dan apa yang terjadi jika satu pesanan dikirim dalam beberapa tahap. Tentukan bagaimana petugas menangani selisih jumlah sebelum membuat laporan.',
            en: 'Agree when stock is reserved, when it is deducted, and how partial dispatch works. Decide how staff handle quantity discrepancies before defining reports.',
          },
        },
        {
          title: { id: 'Bukti pengiriman dan pemeriksaan retur', en: 'Proof of delivery and returns checks' },
          text: {
            id: 'Tentukan bukti yang dapat diterima, siapa yang berwenang mengubah status, dan kondisi barang yang dikembalikan. Barang yang perlu diperiksa atau rusak dapat dicatat terpisah dari stok siap jual.',
            en: 'Define what counts as proof, who can change statuses, and what condition returned goods are in. Record goods awaiting inspection or damaged goods separately from sellable stock.',
          },
        },
        {
          title: { id: 'Laporan antar gudang dan pergantian sistem', en: 'Multi-warehouse reporting and migration' },
          text: {
            id: 'Bandingkan laporan lama dan baru dengan data contoh. Uji transaksi lintas gudang, pencatatan pesanan ganda, dan selisih stok sebelum mencoba alur baru pada satu lokasi.',
            en: 'Compare old and new reports with sample data. Test inter-warehouse transactions, duplicate orders, and stock discrepancies before piloting the new workflow at one location.',
          },
        },
      ],
    },
    examples: [
      {
        slug: 'mahameru-erp',
        title: { id: 'Demo ERP Mahameru Baja', en: 'Mahameru Baja ERP demo' },
        text: { id: 'Demo pencatatan persediaan, transaksi, dan data operasional untuk pemasok baja.', en: 'A demo covering inventory, transactions, and operational data for a steel supplier.' },
      },
      {
        slug: 'dh-operation-command-center',
        title: { id: 'Demo DH Operation Command Center', en: 'DH Operation Command Center demo' },
        text: { id: 'Contoh dashboard untuk melihat pekerjaan dan status operasional dalam satu tampilan.', en: 'An example dashboard for viewing tasks and operational statuses together.' },
      },
    ],
    preparation: {
      title: { id: 'Persiapan konsultasi untuk tim Surabaya dan sekitarnya', en: 'Preparing a consultation for teams in and around Surabaya' },
      text: {
        id: 'Konsultasi bisa dilakukan online dari Surabaya, Sidoarjo, dan Gresik. Siapkan contoh surat jalan, daftar status pesanan, serta laporan stok yang sudah disamarkan. Sebutkan jika gudang memakai pemindai, pencetak label, atau software akuntansi yang perlu terhubung.',
        en: 'Consult online from Surabaya, Sidoarjo, or Gresik. Prepare a sample dispatch note, order status list, and anonymised stock reports. Mention any scanners, label printers, or accounting systems the warehouse needs to connect.',
      },
    },
  },
} satisfies Record<string, LocalService>

export type LocalServicePage = keyof typeof localServicePages
