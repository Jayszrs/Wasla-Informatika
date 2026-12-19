import Image from 'next/image'

const illustrations = {
  web: { file: 'web-studio.webp', width: 713, height: 574 },
  creative: { file: 'creative-studio.webp', width: 704, height: 635 },
  network: { file: 'network-studio.webp', width: 747, height: 632 },
}

export type StudioSubject = keyof typeof illustrations

export function studioSubjectForService(slug: string): StudioSubject | undefined {
  if (slug === 'website-development') return 'web'
  if (slug === 'photography') return 'creative'
  if (slug === 'network-cyber-security') return 'network'
}

export function StudioIllustration({ subject, className = '', sizes }: { subject: StudioSubject; className?: string; sizes: string }) {
  const { file, width, height } = illustrations[subject]
  return <Image src={`/images/campaign/${file}`} alt="" width={width} height={height} quality={90} className={className} sizes={sizes}/>
}
