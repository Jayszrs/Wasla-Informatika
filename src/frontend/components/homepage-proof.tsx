import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import type { Project, Testimonial } from '@/shared/content-types'
import { mediaSource } from '@/shared/media'
import { localizedPath } from '@/shared/i18n'
import { TestimonialRail } from './testimonial-rail'
import { InstitutionRail } from './institution-rail'
import styles from './homepage-proof.module.css'

type Locale = 'id' | 'en'
type BrandMark = { id: string; name: string; src?: string; width?: number; height?: number }

const marks: Record<string, BrandMark> = {
  'catatan-mengaji-bani-saleh': { id: 'bani-saleh', name: 'SD Islam Labschool Bani Saleh', src: '/images/clients/bani-saleh.webp', width: 735, height: 746 },
  'ipnu-kota-bekasi': { id: 'ipnu-kota-bekasi', name: 'IPNU IPPNU Kota Bekasi', src: '/images/clients/ipnu-kota-bekasi.webp', width: 732, height: 331 },
  'batu-alam-supplier': { id: 'fazma-stone', name: 'Fazma Stone', src: '/images/clients/fazma-stone.webp', width: 324, height: 183 },
  'fazma-stone': { id: 'fazma-stone', name: 'Fazma Stone', src: '/images/clients/fazma-stone.webp', width: 324, height: 183 },
  'cimuning-e-katalog': { id: 'cimuning', name: 'Cimuning Digital Hub', src: '/images/clients/cimuning.webp', width: 351, height: 379 },
  'mahameru-baja-indonesia': { id: 'mahameru-baja', name: 'Mahameru Baja Indonesia', src: '/images/clients/mahameru-baja.webp', width: 820, height: 667 },
  'sit-permata-hati-bekasi': { id: 'sit-permata-hati', name: 'SIT Permata Hati Bekasi', src: '/images/clients/sit-permata-hati.webp', width: 820, height: 815 },
  'siak-mutiara-hikmah': { id: 'mutiara-hikmah', name: 'Yayasan Mutiara Hikmah', src: '/images/clients/mutiara-hikmah.webp', width: 264, height: 264 },
  'istiqlal-bilingual-school': { id: 'istiqlal-bilingual', name: 'Istiqlal Bilingual School', src: '/images/clients/istiqlal-bilingual.webp', width: 457, height: 274 },
  'surat-pengantar-digital-cimuning': { id: 'rw-019-cimuning', name: 'RW 019 Cimuning' },
  'rw-007-cimuning': { id: 'rw-007-cimuning', name: 'RW 007 Cimuning' },
  'rw-024-cimuning': { id: 'rw-024-cimuning', name: 'RW 024 Cimuning' },
  'danau-cipeucang': { id: 'danau-cipeucang', name: 'Danau Cipeucang' },
  'kiyometa': { id: 'kiyometa', name: 'Kiyometa', src: '/images/clients/kiyometa.webp', width: 820, height: 820 },
  'dh-operation-command-center': { id: 'darma-henwa', name: 'Darma Henwa', src: '/images/clients/darma-henwa.webp', width: 492, height: 195 },
}

const creativePartners = [
  { mark: { id: 'sman-71-jakarta', name: 'SMAN 71 Jakarta', src: '/images/clients/sman-71-jakarta.webp', width: 480, height: 462 }, href: '/portofolio#work-xv0e0pkjdpc' },
  { mark: { id: 'fulday', name: 'Fulday', src: '/images/clients/fulday.webp', width: 189, height: 261 }, href: '/portofolio#work-channel-work-1' },
]

const institutionOrder = ['mahameru-baja', 'kiyometa', 'darma-henwa', 'sman-71-jakarta', 'fulday', 'mutiara-hikmah', 'istiqlal-bilingual', 'sit-permata-hati', 'bani-saleh', 'ipnu-kota-bekasi', 'cimuning', 'rw-007-cimuning', 'rw-019-cimuning', 'rw-024-cimuning', 'danau-cipeucang', 'fazma-stone']

function projectBrands(projects: Project[]) {
  const brands = new Map<string, { mark?: BrandMark; name: string; title: string; href: string }>()
  for (const project of projects.filter(item => !item.isConcept && (marks[item.slug] || item.client?.trim()))) {
    const uploaded = typeof project.clientLogo === 'object' && project.clientLogo?.url ? project.clientLogo : null
    const preset = marks[project.slug]
    const name = preset?.name || project.client?.trim() || project.title
    const key = preset?.id || name.toLowerCase()
    const mark = uploaded?.url && (!preset?.src || (uploaded.width ?? 0) >= (preset.width ?? 0))
      ? { id: key, name, src: mediaSource(uploaded.url), width: uploaded.width || 256, height: uploaded.height || 160 }
      : preset
    if (!brands.has(key)) brands.set(key, { mark, name, title: project.title, href: `/portofolio/${project.slug}` })
  }
  for (const { mark, href } of creativePartners) {
    if (!brands.has(mark.id)) brands.set(mark.id, { mark, name: mark.name, title: mark.name, href })
  }
  const order = (key: string) => {
    const index = institutionOrder.indexOf(key)
    return index < 0 ? institutionOrder.length : index
  }
  return [...brands.entries()].sort(([a], [b]) => order(a) - order(b)).map(([, brand]) => brand)
}

export function ProjectInstitutions({ projects, locale = 'id' }: { projects: Project[]; locale?: Locale }) {
  const brands = projectBrands(projects)
  const english = locale === 'en'
  const list = (copy: boolean) => brands.map(brand => {
    const width = brand.mark?.width ?? 248
    const maximum = Math.min(238, Math.floor(width / 2))
    return <li key={brand.href} className={styles.brand}>
    <Link href={localizedPath(brand.href, locale)} tabIndex={copy ? -1 : undefined} aria-label={`${english ? 'View work' : 'Lihat karya'} ${brand.title}`}>
      <span className={styles.mark}>{brand.mark?.src ? <Image src={brand.mark.src} alt="" width={width} height={brand.mark.height || 152} quality={90} style={{ '--logo-max-width': `${maximum}px` } as CSSProperties} sizes={`(max-width: 680px) ${Math.min(150, maximum)}px, ${maximum}px`}/> : <span className={styles.wordmark}>{brand.name}</span>}</span>
      <span className={styles.brandName}>{brand.name}</span>
    </Link>
    </li>
  })
  return <>
    {!!brands.length && <section className={styles.brands} aria-labelledby="project-brands-title"><div className="wrap">
      <div className={styles.heading}>
        <h2 id="project-brands-title">{english ? <>Organisations<br/> <span>we’ve worked with.</span></> : <>Instansi dan bisnis<br/> <span>rekan Wasla.</span></>}</h2>
        <p>{english ? 'Explore our work with schools, public-service teams, and businesses. Select a partner to see the website, application, or video.' : 'Dari sekolah dan layanan warga hingga bisnis lokal. Pilih rekan untuk melihat website, aplikasi, atau video yang kami kerjakan.'}</p>
      </div>
      <InstitutionRail duplicate={list(true)}>{list(false)}</InstitutionRail>
    </div></section>}
  </>
}

export function HomepageProof({ projects, testimonials, locale = 'id' }: { projects: Project[]; testimonials: Testimonial[]; locale?: Locale }) {
  return <><ProjectInstitutions projects={projects} locale={locale}/><TestimonialRail testimonials={testimonials} locale={locale}/></>
}
