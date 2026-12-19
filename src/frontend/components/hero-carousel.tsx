'use client'

import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react'
import { Arrow, Icon } from './icons'
import { useLocale } from './locale-provider'
import styles from './highlights-hero.module.css'

const wideFilm = { source: '/videos/wasla-introduction.mp4', poster: '/videos/wasla-introduction.jpg' }
const portraitFilm = { source: '/videos/wasla-sales-reel.mp4', poster: '/videos/wasla-sales-reel.jpg' }
const portraitMedia = '(max-width: 660px) and (orientation: portrait)'

export function HeroCarousel({ chapters }: { chapters: { id: string; label: string; content: ReactNode }[] }) {
  const en = useLocale() === 'en'
  const [slide, setSlide] = useState(0)
  const [mediaState, setMediaState] = useState<'loading' | 'paused' | 'playing' | 'unavailable'>('loading')
  const hero = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const finger = useRef<{ x: number; y: number } | null>(null)
  const manuallyPaused = useRef(false)
  const playControl = useRef<HTMLButtonElement>(null)
  const slideControls = useRef<HTMLDivElement>(null)
  const labels = ['Video', ...chapters.map(item => item.label)]

  useEffect(() => {
    const film = video.current
    if (!film || slide !== 0) return
    const portrait = window.matchMedia(portraitMedia)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let active = true
    const update = () => {
      if (!visible || document.hidden || reduced.matches || manuallyPaused.current) {
        if (!film.paused) film.pause()
        if (reduced.matches) setMediaState(current => current === 'loading' ? 'paused' : current)
        return
      }
      // Browsers may require a direct gesture for audio. Playback always starts unmuted.
      film.muted = false
      void film.play().catch(error => { if (active && error?.name === 'NotAllowedError') setMediaState('paused') })
    }
    const load = () => {
      const asset = portrait.matches ? portraitFilm : wideFilm
      if (film.getAttribute('src') !== asset.source) {
        film.poster = asset.poster
        film.src = asset.source
      }
      update()
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update() }, { threshold: .3 })
    observer.observe(film)
    portrait.addEventListener('change', load)
    reduced.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    load()
    return () => {
      active = false
      film.pause()
      observer.disconnect()
      portrait.removeEventListener('change', load)
      reduced.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [slide])

  function select(next: number) {
    if (next === slide) return
    if (next === 0) {
      manuallyPaused.current = false
      setMediaState('loading')
    }
    setSlide(next)
  }
  const step = (direction: number) => select((slide + direction + labels.length) % labels.length)

  function swipe(event: TouchEvent<HTMLElement>) {
    const start = finger.current
    const end = event.changedTouches[0]
    finger.current = null
    if (!start || !end) return
    const x = end.clientX - start.x
    if (Math.abs(x) > 55 && Math.abs(x) > Math.abs(end.clientY - start.y) * 1.5) step(x < 0 ? 1 : -1)
  }

  return <section className={styles.carousel} ref={hero} aria-label={en ? 'Wasla highlights' : 'Sorotan Wasla'}
    onTouchStart={event => { const point = event.touches[0]; if (point) finger.current = { x: point.clientX, y: point.clientY } }} onTouchEnd={swipe} onTouchCancel={() => { finger.current = null }}
    onKeyDown={event => {
      if (!(event.target instanceof Element && event.target.closest('[data-hero-controls]'))) return
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); step(event.key === 'ArrowRight' ? 1 : -1) }
    }}>
    <div id="hero-film" className={styles.film} hidden={slide !== 0}>
      {slide === 0 && <video ref={video} playsInline preload="metadata" poster={wideFilm.poster} aria-label={en ? 'Wasla introduction video' : 'Video perkenalan Wasla'}
        onPlaying={() => setMediaState('playing')} onPause={() => setMediaState('paused')} onError={() => setMediaState('unavailable')} onEnded={() => {
          if ((hero.current?.getBoundingClientRect().top ?? 0) < -80) return
          if (document.activeElement === playControl.current) slideControls.current?.querySelector<HTMLButtonElement>('[aria-controls="hero-welcome"]')?.focus()
          setSlide(1)
        }}/>}
      {mediaState === 'unavailable' ? <button type="button" className={`feature-action ${styles.play}`} onClick={() => select(1)}>{en ? 'Continue to Wasla' : 'Lanjut ke Wasla'}<Arrow/></button> :
        <button ref={playControl} type="button" data-playing={mediaState === 'playing'} className={`feature-action ${styles.play}`} onClick={() => {
          const film = video.current
          if (!film) return
          manuallyPaused.current = !film.paused
          if (!film.paused) { film.pause(); return }
          film.muted = false
          void film.play().catch(() => setMediaState('paused'))
        }}><Icon name={mediaState === 'playing' ? 'pause' : 'play'}/>{mediaState === 'playing' ? (en ? 'Pause video' : 'Jeda video') : (en ? 'Play video with sound' : 'Putar video dengan suara')}</button>}
    </div>
    {chapters.map((chapter, index) => <div key={chapter.id} id={`hero-${chapter.id}`} className={styles.panel} data-chapter={chapter.id} hidden={slide !== index + 1}>{chapter.content}</div>)}
    <div className={styles.controls} ref={slideControls} data-hero-controls role="group" aria-label={en ? 'Choose a slide' : 'Pilih slide'}>
      <button type="button" className={`${styles.direction} ${styles.previous}`} aria-label={en ? 'Previous slide' : 'Slide sebelumnya'} onClick={() => step(-1)}><Arrow className={styles.reverse}/></button>
      <div className={styles.pager}>
        {labels.map((label, index) => <button type="button" key={label} aria-pressed={slide === index} aria-controls={index ? `hero-${chapters[index - 1].id}` : 'hero-film'} onClick={() => select(index)}>{label}</button>)}
      </div>
      <button type="button" className={`${styles.direction} ${styles.next}`} aria-label={en ? 'Next slide' : 'Slide berikutnya'} onClick={() => step(1)}><Arrow/></button>
    </div>
  </section>
}
