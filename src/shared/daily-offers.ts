import { accountingConsulting } from './accounting-consulting'

const project = '/images/projects/showcase/'
const campaign = '/images/campaign/'

export const dailyOffers = [
  {
    id: 'accounting',
    icon: 'ledger',
    desktop: campaign + 'workflow-characters.webp',
    mobile: project + 'mahameru-erp-dasbor.webp',
    path: accountingConsulting.path,
    copy: {
      id: { title: 'Akuntansi lebih tertata.', description: 'Konsultasi pencatatan dan implementasi aplikasi akuntansi untuk tim Anda.', scope: ['Alur pembukuan', 'Migrasi data', 'Pelaporan dan serah terima'] },
      en: { title: 'Bring order to your accounts.', description: 'Consulting on record-keeping and accounting software implementation for your team.', scope: ['Bookkeeping workflows', 'Data migration', 'Reporting and handover'] },
    },
  },
  {
    id: 'website',
    icon: 'website',
    desktop: project + 'digital-multi-sinergy-beranda.webp',
    mobile: campaign + 'website-characters.webp',
    path: '/layanan/website-development',
    copy: {
      id: { title: 'Tampilkan usaha Anda lewat website.', description: 'Buat profil usaha atau halaman promosi yang mudah dibuka dan mudah dihubungi.', scope: ['Company profile', 'Landing page', 'CMS untuk tim Anda'] },
      en: { title: 'Give your business a website.', description: 'Build a company profile or a landing page that people can use to find and contact you.', scope: ['Company website', 'Landing page', 'CMS for your team'] },
    },
  },
  {
    id: 'software',
    icon: 'software',
    desktop: project + 'penggajian-wasla-admin-dashboard.webp',
    mobile: campaign + 'web-studio.webp',
    path: '/layanan/custom-software',
    copy: {
      id: { title: 'Satukan alur kerja tim.', description: 'Rancang aplikasi web dan software sesuai cara tim Anda menangani data dan pekerjaan.', scope: ['Dasbor operasional', 'Persetujuan dan akses pengguna', 'Integrasi data'] },
      en: { title: 'Bring your workflows together.', description: 'Design web apps and custom software around how your team works and handles data.', scope: ['Operations dashboards', 'Approvals and user access', 'Data integration'] },
    },
  },
] as const

const formatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' })

export function dailyOffer(now = new Date()) {
  const parts = formatter.formatToParts(now)
  const date = ['year', 'month', 'day'].map(type => parts.find(part => part.type === type)?.value).join('-')
  const day = (Date.parse(date) - Date.UTC(2026, 11, 26)) / 86_400_000
  const index = (day % dailyOffers.length + dailyOffers.length) % dailyOffers.length
  return { date, offer: dailyOffers[index] }
}
