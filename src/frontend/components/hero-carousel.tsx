'use client'

import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react'
import { Arrow } from './icons'
import { useLocale } from './locale-provider'
import styles from './team-hero.module.css'

type Slide = 'team' | 'film'
const films = {
  wide: { source: '/videos/wasla-introduction.mp4', poster: '/videos/wasla-introduction.jpg' },
  portrait: { source: '/videos/wasla-sales-reel.mp4', poster: '/videos/wasla-sales-reel.jpg' },
}

export function HeroCarousel({ children }: { children: ReactNode }) {
  const locale = useLocale()
  const en = locale === 'en'
  const [slide, setSlide] = useState<Slide>('film')
  const carousel = useRef<HTMLElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const video = useRef<HTMLVideoElement>(null)
  const completedOpening = useRef(false)

  useEffect(() => {
    const film = video.current
    if (!film || slide !== 'film') return
    const phone = window.matchMedia('(max-width: 660px) and (orientation: portrait)')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    const update = () => {
      if (!visible || document.hidden || reduce.matches) film.pause()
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
    load()
    return () => {
      film.pause()
      observer.disconnect()
      phone.removeEventListener('change', load)
      reduce.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', update)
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
      {slide === 'film' && <video ref={video} muted playsInline preload="metadata" poster={films.wide.poster} aria-hidden="true" tabIndex={-1} onEnded={finishFilm}/>}
    </div>
    <div className={styles.slide} data-active={slide === 'team'} inert={slide !== 'team'} id="hero-team">{children}</div>
    <div className={styles.controls} data-hero-controls aria-label={en ? 'Choose a slide' : 'Pilih slide'} role="group">
      <button type="button" className={`${styles.direction} ${styles.previous}`} aria-label={en ? 'Previous slide' : 'Slide sebelumnya'} onClick={() => selectSlide(slide === 'film' ? 'team' : 'film')}><Arrow className={styles.reverse}/></button>
      <button type="button" className={`${styles.direction} ${styles.next}`} aria-label={en ? 'Next slide' : 'Slide berikutnya'} onClick={() => selectSlide(slide === 'film' ? 'team' : 'film')}><Arrow/></button>
    </div>
  </section>
}
