import type { Team } from './content-types'
import { subandriExperience } from './network-security'

export function teamSlug(name: string) {
  return name.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export function teamPath(member: Pick<Team, 'id' | 'name'>) {
  return `/tentang-kami/${teamSlug(member.name) || member.id}`
}

const retouchedPortraits: Record<string, string> = {
  'bayu-saputra-linkedin.webp': '/images/team/bayu-saputra-hd.png',
  'adelya-amanda-linkedin.webp': '/images/team/adelya-amanda-hd.png',
  'difa-alfaruq-linkedin.webp': '/images/team/difa-alfaruq-hd.png',
}

export function teamPortrait(member: Team) {
  const photo = typeof member.photo === 'object' ? member.photo : null
  const url = photo?.filename && retouchedPortraits[photo.filename]
  return photo && url ? { ...photo, url, width: 1254, height: 1254 } : photo
}

type ProfileDetails = Pick<Team, 'experience' | 'projects' | 'stack' | 'tools'>
const stack = (...names: string[]) => names.map(name => ({ name }))
const project = (title: string, slug: string, detail?: string) => ({ title, href: `/portofolio/${slug}`, detail })
const payroll = (detail: string) => project('Sistem Penggajian Wasla', 'penggajian-wasla', detail)
const mahameru = () => project('Mahameru Baja Indonesia', 'mahameru-baja-indonesia', 'Kontributor repositori website.')
const profiles: Record<string, ProfileDetails> = {
  subandri: {
    experience: subandriExperience.map(([title, detail]) => ({ title, detail })),
    projects: [
      { title: 'Jaringan hybrid Universitas Bani Saleh', detail: 'Implementasi WAN berbasis cloud, routing, switching, dan segmentasi trafik melalui VLAN.' },
      { title: 'Infrastruktur laboratorium dan server kampus', detail: 'Pemeliharaan perangkat, troubleshooting jaringan, dan pengelolaan layanan server.' },
    ],
    stack: stack('VLAN', 'Routing & switching', 'Cloud WAN'),
    tools: stack('Cisco', 'MikroTik', 'Linux'),
  },
  'jaelani-surya-saputra': {
    projects: [
      project('SIAK Mutiara Hikmah', 'siak-mutiara-hikmah', 'Pengembangan portal akademik lintas unit.'),
      project('Surat Pengantar Digital Cimuning', 'surat-pengantar-digital-cimuning', 'Pengembangan aplikasi warga dan pengurus.'),
      project('CBT Multi-Sekolah', 'cbt-multi-sekolah', 'Pengembangan platform ujian dan panel pengelola sekolah.'),
      project('Istiqlal Bilingual School', 'istiqlal-bilingual-school', 'Pengembangan website dan alur pendaftaran.'),
      mahameru(), payroll('Kontributor repositori aplikasi penggajian.'),
    ],
    stack: stack('PHP', 'JavaScript', 'MySQL', 'Google Apps Script'),
    tools: stack('Git', 'GitHub', 'Playwright', 'Docker'),
  },
  'al-hafiz': {
    projects: [payroll('Kontributor repositori aplikasi penggajian.')],
    stack: stack('PHP', 'MySQL', 'Bootstrap'),
    tools: stack('Git', 'GitHub'),
  },
  laksa: {
    projects: [mahameru(), payroll('Kontributor dan pengelola repositori tim.')],
    stack: stack('PHP', 'MySQL', 'Bootstrap'),
    tools: stack('Git', 'GitHub', 'Laragon'),
  },
  'adelya-amanda': {
    experience: [
      { title: 'App Developer Intern, BCA' },
      { title: 'Pengalaman fungsional, PT Sinergi Informatika Semen Indonesia' },
      { title: 'Asisten pengajar, Fakultas Ilmu Komputer Universitas Indonesia' },
    ],
    projects: [{
      title: '180DC UI Casebook 2025',
      detail: 'Memimpin pengembangan panduan studi kasus bersama tim 180 Degrees Consulting Universitas Indonesia.',
      href: 'https://www.linkedin.com/posts/ova-kiara_proud-to-share-180dc-ui-casebook-2025-activity-7405959197009281024-_KVR',
    }],
    stack: stack('Python', 'Django', 'Java'),
    tools: stack('Replit'),
  },
  'difa-alfaruq': {
    experience: [
      { title: 'Desain UI/UX, Wasla Informatika', detail: 'Perancangan alur pengguna dan struktur antarmuka.' },
      { title: 'Operasional dan administrasi produksi', detail: 'Mendokumentasikan aktivitas operasional, mengolah data, dan membuat laporan persediaan.' },
    ],
    stack: stack('Cisco IOS', 'MikroTik RouterOS', 'Linux Ubuntu', 'Windows'),
    tools: stack('Cisco Packet Tracer', 'Microsoft Excel', 'Microsoft Word', 'Microsoft PowerPoint'),
  },
}

export function teamDetails(member: Team): ProfileDetails {
  const defaults = profiles[teamSlug(member.name)] ??
    (teamSlug(member.name).startsWith('al-hafiz-') ? profiles['al-hafiz'] : teamSlug(member.name).includes('lakchamana') ? profiles.laksa : {})
  return {
    experience: member.experience ?? defaults.experience ?? [{ title: member.role, detail: member.biography }],
    projects: member.projects ?? defaults.projects,
    stack: member.stack ?? defaults.stack,
    tools: member.tools ?? defaults.tools,
  }
}
