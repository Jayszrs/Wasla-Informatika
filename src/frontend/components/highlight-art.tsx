import Image from 'next/image'
import welcome from '../../../public/images/brand/wasla-orbit.webp'
import learning from '../../../public/images/campaign/wasla-study.webp'
import career from '../../../public/images/campaign/wasla-careers.webp'
import offer from '../../../public/images/campaign/wasla-web-offer.webp'

const art = { welcome, learning, career, offer } as const

export type HighlightSubject = keyof typeof art

export function HighlightArt({ subject, className, sizes, priority = false }: { subject: HighlightSubject; className?: string; sizes: string; priority?: boolean }) {
  return <Image src={art[subject]} alt="" quality={90} className={className} sizes={sizes} preload={priority}/>
}
