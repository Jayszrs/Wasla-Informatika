import Image from 'next/image'
import { infrastructureTechnologies, technologies } from '@/frontend/lib/technologies'
import { getLocale } from '@/frontend/lib/locale'
import { Translation } from './locale-provider'

export async function TechnologyLogos() {
  const en = (await getLocale()) === 'en'
  const groups = [
    { label: en ? 'Web and application development' : 'Pengembangan web dan aplikasi', items: technologies },
    { label: en ? 'Networks, servers and monitoring' : 'Jaringan, server, dan pemantauan', items: infrastructureTechnologies },
  ]
  return <Translation>{groups.map(({ label, items }) => <div className="technology-group" key={label}>
    <h3>{label}</h3>
    <div className="technology-logos">{items.map(([slug, name, href]) => <figure key={slug}>
      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${en ? 'Explore' : 'Kenali'} ${name}`}>
        <Image src={`/images/technology/${slug}.svg`} width={52} height={52} alt="" unoptimized/><span>{name}</span>
      </a>
    </figure>)}</div>
  </div>)}</Translation>
}
