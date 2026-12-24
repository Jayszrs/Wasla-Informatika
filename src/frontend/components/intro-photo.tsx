import Image from 'next/image'

export type IntroPhotoName = 'about' | 'portfolio' | 'insights' | 'packages' | 'learning' | 'careers' | 'contact'

export function IntroPhoto({ name }: { name: IntroPhotoName }) {
  return <Image className="intro-photo" src={`/images/hero-photos/${name}.webp`} alt="" fill sizes="100vw" loading="eager" fetchPriority="high"/>
}
