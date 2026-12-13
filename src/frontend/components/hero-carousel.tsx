'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react'
import { Arrow, Icon } from './icons'
import { useLocale } from './locale-provider'
import styles from './team-hero.module.css'

type Slide = 'team' | 'film'
const films = {
  wide: { source: '/videos/wasla-introduction.mp4', poster: '/videos/wasla-introduction.jpg' },
  portrait: { source: '/videos/wasla-sales-reel.mp4', poster: '/videos/wasla-sales-reel.jpg' },
}

export function HeroCarousel({ children, title, offerActive }: { children: ReactNode; title: string; offerActive: boolean }) {
  const locale = useLocale()
  const en = locale === 'en'
  const [slide, setSlide] = useState<Slide>('film')
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const carousel = useRef<HTMLElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const video = useRef<HTMLVideoElement>(null)
  const userPaused = useRef(false)
  const completedOpening = useRef(false)

  useEffect(() => {
    const film = video.current
    if (!film || slide !== 'film') return
    const phone = window.matchMedia('(max-width: 660px) and (orientation: portrait)')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    const update = () => {
      if (!visible || document.hidden || reduce.matches || userPaused.current || document.querySelector('dialog[open]')) film.pause()
      else void film.play().catch(() => {})
    }
    const load = () => {
      const asset = phone.matches ? films.portrait : films.wide
      if (film.getAttribute('src') !== asset.source) {
        film.poster = asset.poster
        film.src = asset.source
      }
      update()
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update() }, { threshold: .25 })
    observer.observe(film)
    phone.addEventListener('change', load)
    reduce.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    window.addEventListener('wasla:offer-closed', update)
    load()
    return () => {
      film.pause()
      observer.disconnect()
      phone.removeEventListener('change', load)
      reduce.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', update)
      window.removeEventListener('wasla:offer-closed', update)
    }
  }, [slide])

  function selectSlide(next: Slide) {
    if (next === slide) return
    if ((carousel.current?.getBoundingClientRect().top ?? 0) < -80) carousel.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    setSlide(next)
  }

  function endSwipe(event: TouchEvent<HTMLElement>) {
    const start = touch.current
    const finger = event.changedTouches[0]
    touch.current = null
    if (!start || !finger) return
    const x = finger.clientX - start.x
    const y = finger.clientY - start.y
    if (Math.abs(x) >= 55 && Math.abs(x) > Math.abs(y) * 1.5) selectSlide(x < 0 ? 'team' : 'film')
  }

  function finishFilm() {
    if (completedOpening.current) return
    completedOpening.current = true
    // Leave the current viewport in place if a visitor is already reading farther down.
    if ((carousel.current?.getBoundingClientRect().top ?? 0) < -80) return
    setSlide('team')
    if (offerActive) window.dispatchEvent(new Event('wasla:open-offer'))
  }

  return <section ref={carousel} className={styles.carousel} aria-label={en ? 'Wasla homepage highlights' : 'Sorotan beranda Wasla'}
    onTouchStart={event => {
      const finger = event.touches[0]
      if (finger) touch.current = { x: finger.clientX, y: finger.clientY }
    }} onTouchEnd={endSwipe} onTouchCancel={() => { touch.current = null }}
    onKeyDown={event => {
      if (!(event.target instanceof Element && event.target.closest('[data-hero-controls]'))) return
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault()
        selectSlide(event.key === 'ArrowRight' ? 'team' : 'film')
      }
    }}>
    <div className={`${styles.slide} ${styles.film}`} data-active={slide === 'film'} inert={slide !== 'film'} id="hero-film">
      {slide === 'film' && <video ref={video} muted={muted} playsInline preload="metadata" poster={films.wide.poster} aria-hidden="true" tabIndex={-1}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={finishFilm}/>}
      <div className={`wrap ${styles.filmCopy}`}>
        <h1>{title}</h1>
        <p>{en ? 'Get to know the people and work behind Wasla Informatika.' : 'Kenali tim dan karya di balik Wasla Informatika.'}</p>
        <div className={styles.actions}>
          <Link href="#featured-works"><Icon name="grid"/>{en ? 'Explore projects' : 'Jelajahi project'}<Arrow diagonal/></Link>
          <button type="button" onClick={() => selectSlide('team')}><Icon name="team"/>{en ? 'Meet the team' : 'Kenali tim'}</button>
        </div>
      </div>
      <div className={styles.players}>
        <button type="button" onClick={() => {
          const film = video.current
          if (!film) return
          userPaused.current = !film.paused
          if (userPaused.current) film.pause()
          else void film.play().catch(() => {})
        }} aria-label={playing ? (en ? 'Pause video' : 'Jeda video') : (en ? 'Play video' : 'Putar video')}>
          {playing ? <span className={styles.pauseBars} aria-hidden="true"/> : <Icon name="play" size={18}/>}
        </button>
        <button type="button" onClick={() => setMuted(!muted)} aria-pressed={!muted} aria-label={en ? 'Video sound' : 'Suara video'}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 4 6 8H3v8h3l5 4z"/>{muted ? <path d="m16 10 5 5m0-5-5 5"/> : <path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>}</svg>
        </button>
      </div>
    </div>
    <div className={styles.slide} data-active={slide === 'team'} inert={slide !== 'team'} id="hero-team">{children}</div>
    <div className={`wrap ${styles.controls}`} data-hero-controls aria-label={en ? 'Choose a slide' : 'Pilih slide'}>
      <button type="button" className={styles.direction} aria-label={en ? 'Previous slide' : 'Slide sebelumnya'} onClick={() => selectSlide(slide === 'film' ? 'team' : 'film')}><Arrow className={styles.reverse}/></button>
      <button type="button" className={styles.choice} aria-controls="hero-film" aria-pressed={slide === 'film'} onClick={() => selectSlide('film')}>Video</button>
      <button type="button" className={styles.choice} aria-controls="hero-team" aria-pressed={slide === 'team'} onClick={() => selectSlide('team')}>{en ? 'Team' : 'Tim Wasla'}</button>
      <button type="button" className={styles.direction} aria-label={en ? 'Next slide' : 'Slide berikutnya'} onClick={() => selectSlide(slide === 'film' ? 'team' : 'film')}><Arrow/></button>
    </div>
    {offerActive && <button type="button" className={styles.offer} onClick={() => { video.current?.pause(); window.dispatchEvent(new CustomEvent('wasla:open-offer')) }}>
      {en ? 'Website offer' : 'Promo website'}<Arrow diagonal/>
    </button>}
  </section>
}
