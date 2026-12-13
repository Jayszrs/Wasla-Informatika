'use client'

import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react'
import { Arrow, Icon } from './icons'
import { useLocale } from './locale-provider'
import styles from './team-hero.module.css'

export function HeroCarousel({ children }: { children: ReactNode }) {
  const en = useLocale() === 'en'
  const [slide, setSlide] = useState<0 | 1>(0)
  const carousel = useRef<HTMLElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const video = useRef<HTMLVideoElement>(null)
  const teamLabel = en ? 'The Wasla team' : 'Tim Wasla'
  const filmLabel = en ? 'Wasla video' : 'Video Wasla'

  useEffect(() => {
    const film = video.current
    if (!film) return
    const pause = () => film.pause()
    if (slide === 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      void film.play().catch(() => {})
    }
    window.addEventListener('wasla:introduction-open', pause)
    return () => {
      film.pause()
      window.removeEventListener('wasla:introduction-open', pause)
    }
  }, [slide])

  function selectSlide(next: 0 | 1) {
    if (next === slide) return
    if ((carousel.current?.getBoundingClientRect().top ?? 0) < -60) {
      carousel.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
    setSlide(next)
  }

  function endSwipe(event: TouchEvent<HTMLElement>) {
    const start = touch.current
    const finger = event.changedTouches[0]
    touch.current = null
    if (!start || !finger) return
    const x = finger.clientX - start.x
    const y = finger.clientY - start.y
    if (Math.abs(x) < 55 || Math.abs(x) < Math.abs(y) * 1.5) return
    selectSlide(x < 0 ? 1 : 0)
  }

  return <section ref={carousel} className={styles.carousel} aria-label={en ? 'Wasla homepage highlights' : 'Sorotan beranda Wasla'}
    onTouchStart={event => {
      const target = event.target
      if (target instanceof Element && target.closest('video')) return
      const finger = event.touches[0]
      if (finger) touch.current = { x: finger.clientX, y: finger.clientY }
    }} onTouchEnd={endSwipe} onTouchCancel={() => { touch.current = null }}
    onKeyDown={event => {
      if (event.target !== event.currentTarget && !(event.target instanceof Element && event.target.closest('[data-hero-controls]'))) return
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault()
        selectSlide(event.key === 'ArrowRight' ? 1 : 0)
      }
    }}>
    <div className={styles.slide} data-active={slide === 0} inert={slide !== 0} aria-hidden={slide !== 0} id="hero-team">{children}</div>
    <div className={styles.slide} data-active={slide === 1} data-film inert={slide !== 1} aria-hidden={slide !== 1} id="hero-film">
      {slide === 1 && <div className={'wrap ' + styles.film}>
        <div><h2 id="brand-film-title">{en ? 'From an idea to a website.' : 'Dari ide, jadi website.'}</h2><p>{en ? 'See Wasla’s work in motion.' : 'Kenali karya Wasla lewat video kami.'}</p>
          <button type="button" className={styles.filmReplay} onClick={() => window.dispatchEvent(new Event('wasla:show-introduction'))}><Icon name="expand"/>{en ? 'Play full screen' : 'Putar layar penuh'}</button>
        </div>
        <video ref={video} controls muted playsInline preload="metadata" poster="/videos/wasla-introduction.jpg" src="/videos/wasla-introduction.mp4" aria-label={filmLabel}/>
      </div>}
    </div>
    <div className={'wrap ' + styles.controls} data-hero-controls aria-label={en ? 'Choose a slide' : 'Pilih slide'}>
      <button type="button" className={styles.direction} aria-label={en ? 'Previous slide' : 'Slide sebelumnya'} disabled={slide === 0} onClick={() => selectSlide(0)}><Arrow className={styles.reverse}/></button>
      <button type="button" className={styles.choice} aria-controls="hero-team" aria-pressed={slide === 0} onClick={() => selectSlide(0)}><Icon name="team" size={16}/>{teamLabel}</button>
      <button type="button" className={styles.choice} aria-controls="hero-film" aria-pressed={slide === 1} onClick={() => selectSlide(1)}><Icon name="play" size={16}/>{filmLabel}</button>
      <button type="button" className={styles.direction} aria-label={en ? 'Next slide' : 'Slide berikutnya'} disabled={slide === 1} onClick={() => selectSlide(1)}><Arrow/></button>
    </div>
  </section>
}
