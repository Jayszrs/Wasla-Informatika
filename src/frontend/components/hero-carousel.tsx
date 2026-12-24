'use client'

import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react'
import Image from 'next/image'
import { heroFilms, heroPortraitMedia as portraitMedia, type HeroFilmName } from '@/shared/hero-films'
import { Arrow, Icon } from './icons'
import { useLocale } from './locale-provider'
import styles from './highlights-hero.module.css'

const motionMedia = '(prefers-reduced-motion: reduce)'

function setSource(video: HTMLVideoElement, name: HeroFilmName, portrait: boolean) {
  const film = heroFilms[name]
  const source = portrait ? film.mobileSource : film.source
  video.poster = portrait ? film.mobilePoster : film.poster
  if (video.getAttribute('src') !== source) video.src = source
}

export function HeroCarousel({ chapters }: { chapters: { id: Exclude<HeroFilmName, 'film'>; label: string; content: ReactNode }[] }) {
  const en = useLocale() === 'en'
  const [slide, setSlide] = useState(0)
  const [sound, setSound] = useState(false)
  const [manualMotion, setManualMotion] = useState(false)
  const carousel = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const finger = useRef<{ x: number; y: number } | null>(null)
  const labels = ['Video', ...chapters.map(item => item.label)]
  const name = slide === 0 ? 'film' : chapters[slide - 1].id
  const step = (direction: number) => setSlide(index => (index + direction + labels.length) % labels.length)

  useEffect(() => {
    const hero = carousel.current
    if (!hero) return
    const observer = new IntersectionObserver(([entry]) => {
      hero.dataset.heroInView = String(entry.isIntersecting)
    }, { rootMargin: '0px 0px -55px' })
    observer.observe(hero)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const player = video.current
    if (!player) return
    const portrait = matchMedia(portraitMedia)
    const motion = matchMedia(motionMedia)
    const bounds = player.getBoundingClientRect()
    let visible = bounds.top < window.innerHeight && bounds.bottom > 0
    let disposed = false
    const update = () => {
      if (!visible || document.hidden || (motion.matches && !manualMotion) || document.querySelector('dialog[open]')) {
        player.pause()
        if (motion.matches && !manualMotion && player.hasAttribute('src')) { player.removeAttribute('src'); player.load() }
        return
      }
      setSource(player, name, portrait.matches)
      player.muted = !sound
      void player.play().catch(error => {
        if (disposed || !sound || error?.name !== 'NotAllowedError') return
        player.muted = true
        setSound(false)
      })
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.intersectionRatio >= .25; update() }, { threshold: .25 })
    observer.observe(player)
    const visibility = () => update()
    portrait.addEventListener('change', update)
    motion.addEventListener('change', update)
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('wasla:introduction-open', update)
    window.addEventListener('wasla:introduction-closed', update)
    update()
    return () => {
      disposed = true
      player.pause()
      observer.disconnect()
      portrait.removeEventListener('change', update)
      motion.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('wasla:introduction-open', update)
      window.removeEventListener('wasla:introduction-closed', update)
    }
  }, [name, sound, manualMotion])

  function toggleSound() {
    const player = video.current
    if (!player) return
    if (sound) {
      player.muted = true
      setSound(false)
      return
    }
    setManualMotion(true)
    setSource(player, name, matchMedia(portraitMedia).matches)
    player.muted = false
    setSound(true)
    void player.play().catch(error => {
      if (error?.name !== 'NotAllowedError') return
      player.muted = true
      setSound(false)
    })
  }

  function swipe(event: TouchEvent<HTMLElement>) {
    const start = finger.current
    const end = event.changedTouches[0]
    finger.current = null
    if (!start || !end) return
    const x = end.clientX - start.x
    if (Math.abs(x) > 55 && Math.abs(x) > Math.abs(end.clientY - start.y) * 1.5) step(x < 0 ? 1 : -1)
  }

  const opening = heroFilms.film
  const soundLabel = sound ? (en ? 'Mute sound' : 'Bisukan suara') : (en ? 'Turn on sound' : 'Nyalakan suara')
  return <section ref={carousel} className={styles.carousel} data-hero-in-view="true" data-chapter-active={slide !== 0} aria-label={en ? 'Wasla highlights' : 'Sorotan Wasla'}
    onTouchStart={event => { const point = event.touches[0]; if (point) finger.current = { x: point.clientX, y: point.clientY } }} onTouchEnd={swipe} onTouchCancel={() => { finger.current = null }}
    onKeyDown={event => {
      if (!(event.target instanceof Element && event.target.closest('[data-hero-controls]'))) return
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); step(event.key === 'ArrowRight' ? 1 : -1) }
    }}>
    <h1 className={styles.visuallyHidden}>{en ? 'Wasla Informatika · Web development and IT education' : 'Wasla Informatika · Jasa pembuatan website dan edukasi IT'}</h1>
    <video className={styles.player} ref={video} muted={!sound} playsInline preload="none" loop={slide !== 0} onEnded={() => { if (slide === 0) setSlide(1) }} aria-hidden="true"/>
    <div id="hero-film" className={styles.film} hidden={slide !== 0}>
      <picture className={styles.openingPoster}>
        <source media={portraitMedia} srcSet={opening.mobilePoster}/>
        <Image fill unoptimized loading="eager" fetchPriority="high" src={opening.poster} alt=""/>
      </picture>
    </div>
    {chapters.map((chapter, index) => <div key={chapter.id} id={`hero-${chapter.id}`} className={styles.panel} data-chapter={chapter.id} hidden={slide !== index + 1}>
      <picture className={styles.chapterPoster}>
        <source media={portraitMedia} srcSet={heroFilms[chapter.id].mobilePoster}/>
        <Image fill unoptimized src={heroFilms[chapter.id].poster} alt=""/>
      </picture>
      {chapter.content}
    </div>)}
    <div className={styles.controls} data-hero-controls role="group" aria-label={en ? 'Choose a slide' : 'Pilih slide'}>
      <button type="button" className={styles.sound} aria-label={soundLabel} title={soundLabel} aria-pressed={sound} onClick={toggleSound}>
        <Icon name={sound ? 'speaker' : 'speakerOff'} size={16}/>
      </button>
      <button type="button" className={`${styles.direction} ${styles.previous}`} aria-label={en ? 'Previous slide' : 'Slide sebelumnya'} onClick={() => step(-1)}><Arrow className={styles.reverse}/></button>
      <div className={styles.pager}>
        {labels.map((label, index) => <button type="button" key={label} aria-pressed={slide === index} aria-controls={index ? `hero-${chapters[index - 1].id}` : 'hero-film'} onClick={() => setSlide(index)}>{label}</button>)}
      </div>
      <button type="button" className={`${styles.direction} ${styles.next}`} aria-label={en ? 'Next slide' : 'Slide berikutnya'} onClick={() => step(1)}><Arrow/></button>
    </div>
  </section>
}
