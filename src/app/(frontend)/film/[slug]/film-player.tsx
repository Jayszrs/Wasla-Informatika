'use client'

import { useEffect, useRef } from 'react'
import { heroPlaybackAsset, heroPortraitMedia } from '@/shared/hero-films'
import styles from './film.module.css'

export function FilmPlayer({ source, mobileSource, poster, mobilePoster, title, fallback }: {
  source: string; mobileSource: string; poster: string; mobilePoster: string; title: string; fallback: string
}) {
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const portrait = matchMedia(heroPortraitMedia)
    const updatePoster = () => { if (video.current) video.current.poster = heroPlaybackAsset(portrait.matches ? mobilePoster : poster) }
    updatePoster()
    portrait.addEventListener('change', updatePoster)
    return () => portrait.removeEventListener('change', updatePoster)
  }, [poster, mobilePoster])
  return <video ref={video} className={styles.player} poster={heroPlaybackAsset(poster)} preload="none" controls playsInline aria-label={title}>
    <source src={heroPlaybackAsset(mobileSource)} type="video/mp4" media={heroPortraitMedia}/>
    <source src={heroPlaybackAsset(source)} type="video/mp4"/>
    <a href={source}>{fallback}</a>
  </video>
}
