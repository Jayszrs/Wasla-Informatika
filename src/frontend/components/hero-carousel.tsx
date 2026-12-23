'use client'

import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react'
import Image from 'next/image'
import { Arrow } from './icons'
import { useLocale } from './locale-provider'
import styles from './highlights-hero.module.css'

const portraitMedia = '(max-width: 660px) and (orientation: portrait)'
const motionMedia = '(prefers-reduced-motion: reduce)'
const landscapePoster = '/videos/wasla-introduction.jpg'
const portraitPoster = '/videos/wasla-sales-reel.jpg'

function SlideFilm({ name, onEnded }: { name: string; onEnded?: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const opening = name === 'film'

  useEffect(() => {
    const film = video.current
    if (!film) return
    const portrait = matchMedia(portraitMedia)
    const motion = matchMedia(motionMedia)
    const bounds = film.getBoundingClientRect()
    let visible = bounds.top < window.innerHeight && bounds.bottom > 0
    const update = () => {
      if (!visible || document.hidden || motion.matches || document.querySelector('dialog[open]')) {
        film.pause()
        if (motion.matches && film.hasAttribute('src')) { film.removeAttribute('src'); film.load() }
        return
      }
      if (opening) film.poster = portrait.matches ? portraitPoster : landscapePoster
      const source = `/videos/hero-${opening && portrait.matches ? 'film-mobile' : name}.mp4`
      if (film.getAttribute('src') !== source) film.src = source
      void film.play().catch(() => {})
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.intersectionRatio >= .25; update() }, { threshold: .25 })
    observer.observe(film)
    portrait.addEventListener('change', update)
    motion.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    window.addEventListener('wasla:introduction-open', update)
    window.addEventListener('wasla:introduction-closed', update)
    update()
    return () => {
      film.pause()
      observer.disconnect()
      portrait.removeEventListener('change', update)
      motion.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', update)
      window.removeEventListener('wasla:introduction-open', update)
      window.removeEventListener('wasla:introduction-closed', update)
    }
  }, [name, opening])

  return <video ref={video} muted autoPlay playsInline preload="none" loop={!opening} onEnded={onEnded} aria-hidden="true"/>
}

export function HeroCarousel({ chapters }: { chapters: { id: string; label: string; content: ReactNode }[] }) {
  const en = useLocale() === 'en'
  const [slide, setSlide] = useState(0)
  const finger = useRef<{ x: number; y: number } | null>(null)
  const labels = ['Video', ...chapters.map(item => item.label)]
  const step = (direction: number) => setSlide(index => (index + direction + labels.length) % labels.length)

  function swipe(event: TouchEvent<HTMLElement>) {
    const start = finger.current
    const end = event.changedTouches[0]
    finger.current = null
    if (!start || !end) return
    const x = end.clientX - start.x
    if (Math.abs(x) > 55 && Math.abs(x) > Math.abs(end.clientY - start.y) * 1.5) step(x < 0 ? 1 : -1)
  }

  return <section className={styles.carousel} aria-label={en ? 'Wasla highlights' : 'Sorotan Wasla'}
    onTouchStart={event => { const point = event.touches[0]; if (point) finger.current = { x: point.clientX, y: point.clientY } }} onTouchEnd={swipe} onTouchCancel={() => { finger.current = null }}
    onKeyDown={event => {
      if (!(event.target instanceof Element && event.target.closest('[data-hero-controls]'))) return
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); step(event.key === 'ArrowRight' ? 1 : -1) }
    }}>
    <h1 className={styles.visuallyHidden}>{en ? 'Wasla Informatika · Web development and IT education' : 'Wasla Informatika · Jasa pembuatan website dan edukasi IT'}</h1>
    <div id="hero-film" className={styles.film} hidden={slide !== 0}>
      <picture className={styles.openingPoster} aria-hidden="true">
        <source media={portraitMedia} srcSet={portraitPoster}/>
        <Image fill unoptimized loading="eager" fetchPriority="high" src={landscapePoster} alt=""/>
      </picture>
      {slide === 0 && <SlideFilm name="film" onEnded={() => setSlide(1)}/>}
    </div>
    {chapters.map((chapter, index) => <div key={chapter.id} id={`hero-${chapter.id}`} className={styles.panel} data-chapter={chapter.id} hidden={slide !== index + 1}>
      {slide === index + 1 && <SlideFilm name={chapter.id}/>}{chapter.content}
    </div>)}
    <div className={styles.controls} data-hero-controls role="group" aria-label={en ? 'Choose a slide' : 'Pilih slide'}>
      <button type="button" className={`${styles.direction} ${styles.previous}`} aria-label={en ? 'Previous slide' : 'Slide sebelumnya'} onClick={() => step(-1)}><Arrow className={styles.reverse}/></button>
      <div className={styles.pager}>
        {labels.map((label, index) => <button type="button" key={label} aria-pressed={slide === index} aria-controls={index ? `hero-${chapters[index - 1].id}` : 'hero-film'} onClick={() => setSlide(index)}>{label}</button>)}
      </div>
      <button type="button" className={`${styles.direction} ${styles.next}`} aria-label={en ? 'Next slide' : 'Slide berikutnya'} onClick={() => step(1)}><Arrow/></button>
    </div>
  </section>
}
