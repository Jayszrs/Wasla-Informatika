'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { heroPortraitMedia } from '@/shared/hero-films'
import { Icon } from './icons'
import styles from './team-hero-motion.module.css'

const reduceMotion = '(prefers-reduced-motion: reduce)'
const revision = '?v=20261226-parallax-hd'

export function TeamHeroMotion({ slug, en }: { slug: string; en: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const [enabled, setEnabled] = useState<boolean | null>(null)
  const [playing, setPlaying] = useState(false)
  const [frameReady, setFrameReady] = useState(false)
  const base = '/videos/team/' + slug

  useEffect(() => {
    const player = video.current
    if (!player) return
    const portrait = matchMedia(heroPortraitMedia)
    const reduced = matchMedia(reduceMotion)
    let visible = true
    let active = true
    const update = () => {
      if (!visible || document.hidden || !(enabled ?? !reduced.matches)) {
        player.pause()
        return
      }
      const source = base + (portrait.matches ? '-mobile' : '') + '.mp4' + revision
      if (player.getAttribute('src') !== source) {
        player.pause()
        player.src = source
      }
      player.muted = true
      void player.play().catch(() => { if (active) setPlaying(false) })
    }
    const observer = typeof IntersectionObserver === 'function' ? new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    }) : null
    observer?.observe(player)
    for (const query of [portrait, reduced]) {
      if (query.addEventListener) query.addEventListener('change', update)
      else query.addListener(update)
    }
    document.addEventListener('visibilitychange', update)
    update()
    return () => {
      active = false
      observer?.disconnect()
      player.pause()
      for (const query of [portrait, reduced]) {
        if (query.removeEventListener) query.removeEventListener('change', update)
        else query.removeListener(update)
      }
      document.removeEventListener('visibilitychange', update)
    }
  }, [base, enabled])

  function toggle() {
    const player = video.current
    if (!player) return
    if (playing) {
      setEnabled(false)
      player.pause()
      return
    }
    setEnabled(true)
    const source = base + (matchMedia(heroPortraitMedia).matches ? '-mobile' : '') + '.mp4' + revision
    if (player.getAttribute('src') !== source) player.src = source
    player.muted = true
    void player.play().catch(() => {})
  }

  const label = playing
    ? (en ? 'Pause portrait motion' : 'Jeda video potret')
    : (en ? 'Play portrait motion' : 'Putar video potret')

  return <>
    <div className={styles.media} aria-hidden="true">
      <picture>
        <source media={heroPortraitMedia} srcSet={base + '-mobile.webp' + revision}/>
        <Image fill unoptimized src={base + '.webp' + revision} alt="" loading="eager" fetchPriority="high"/>
      </picture>
      <video ref={video} muted loop playsInline preload="none" disablePictureInPicture aria-hidden="true"
        data-ready={frameReady} onLoadedData={() => setFrameReady(true)} onEmptied={() => setFrameReady(false)}
        onPlaying={() => { setFrameReady(true); setPlaying(true) }} onPause={() => setPlaying(false)}
        onError={() => { setFrameReady(false); setPlaying(false) }}/>
    </div>
    <button type="button" className={styles.control} aria-label={label} title={label} onClick={toggle}>
      <Icon name={playing ? 'pause' : 'play'} size={17}/>
    </button>
  </>
}
