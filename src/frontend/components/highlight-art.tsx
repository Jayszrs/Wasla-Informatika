import Image from 'next/image'

const art = {
  welcome: '/images/brand/wasla-orbit.webp',
  learning: '/images/campaign/wasla-study.webp',
  career: '/images/campaign/wasla-careers.webp',
  offer: '/images/campaign/wasla-web-offer.webp',
} as const

export type HighlightSubject = keyof typeof art

export function HighlightArt({ subject, className, sizes, priority = false }: { subject: HighlightSubject; className?: string; sizes: string; priority?: boolean }) {
  return <Image src={art[subject]} alt="" width={700} height={630} className={className} sizes={sizes} preload={priority}/>
}
