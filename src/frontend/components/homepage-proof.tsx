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
}

const institutionOrder = ['mahameru-baja', 'mutiara-hikmah', 'istiqlal-bilingual', 'sit-permata-hati', 'bani-saleh', 'ipnu-kota-bekasi', 'cimuning', 'rw-019-cimuning', 'fazma-stone']

function projectBrands(projects: Project[]) {
  const brands = new Map<string, { mark?: BrandMark; name: string; projects: Project[] }>()
  for (const project of projects.filter(item => !item.isConcept && (marks[item.slug] || item.client?.trim()))) {
    const uploaded = typeof project.clientLogo === 'object' && project.clientLogo?.url ? project.clientLogo : null
    const preset = marks[project.slug]
    const name = preset?.name || project.client?.trim() || project.title
    const key = preset?.id || name.toLowerCase()
    const mark = uploaded?.url && (!preset?.src || (uploaded.width ?? 0) >= (preset.width ?? 0))
      ? { id: key, name, src: mediaSource(uploaded.url), width: uploaded.width || 256, height: uploaded.height || 160 }
      : preset
    const group = brands.get(key)
    if (group) group.projects.push(project)
    else brands.set(key, { mark, name, projects: [project] })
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
    return <li key={brand.mark?.id || brand.projects[0].id} className={styles.brand}>
    <Link href={localizedPath(`/portofolio/${brand.projects[0].slug}`, locale)} tabIndex={copy ? -1 : undefined} aria-label={`${english ? 'View project' : 'Lihat project'} ${brand.projects[0].title}`}>
      <span className={styles.mark}>{brand.mark?.src ? <Image src={brand.mark.src} alt="" width={width} height={brand.mark.height || 152} quality={90} style={{ '--logo-max-width': `${maximum}px` } as CSSProperties} sizes={`(max-width: 680px) ${Math.min(150, maximum)}px, ${maximum}px`}/> : <span className={styles.wordmark}>{brand.name}</span>}</span>
      <span className={styles.brandName}>{brand.name}</span>
    </Link>
    </li>
  })
  return <>
    {!!brands.length && <section className={styles.brands} aria-labelledby="project-brands-title"><div className="wrap">
      <div className={styles.heading}>
        <h2 id="project-brands-title">{english ? <>Organisations<br/> <span>we’ve worked with.</span></> : <>Instansi dan bisnis<br/> <span>rekan Wasla.</span></>}</h2>
        <p>{english ? 'Explore our work with schools, public-service teams, and local businesses. Select an organisation to see its project.' : 'Dari sekolah dan layanan warga hingga bisnis lokal. Pilih instansi untuk melihat website atau aplikasi yang kami kerjakan.'}</p>
      </div>
      <InstitutionRail duplicate={list(true)}>{list(false)}</InstitutionRail>
    </div></section>}
  </>
}

export function HomepageProof({ projects, testimonials, locale = 'id' }: { projects: Project[]; testimonials: Testimonial[]; locale?: Locale }) {
  return <><ProjectInstitutions projects={projects} locale={locale}/><TestimonialRail testimonials={testimonials} locale={locale}/></>
}
