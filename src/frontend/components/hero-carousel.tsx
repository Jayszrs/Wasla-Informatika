'use client'

import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react'
import Image from 'next/image'
import { heroFilms, heroPlaybackAsset, heroPortraitMedia as portraitMedia, type HeroFilmName } from '@/shared/hero-films'
import { translate } from '@/shared/i18n'
import { Arrow, Icon } from './icons'
import { useLocale } from './locale-provider'
import styles from './highlights-hero.module.css'

const motionMedia = '(prefers-reduced-motion: reduce)'
type HeroMedia = { source: string; mobileSource: string; poster: string; mobilePoster: string }
export type HeroPromo = HeroMedia & { key: string; title: string }

function setSource(video: HTMLVideoElement, film: HeroMedia, portrait: boolean) {
  const source = heroPlaybackAsset(portrait ? film.mobileSource : film.source)
  const poster = portrait ? film.mobilePoster : film.poster
  if (poster) video.poster = heroPlaybackAsset(poster)
  else video.removeAttribute('poster')
  if (video.getAttribute('src') !== source) video.src = source
}

export function HeroCarousel({ chapters, promos }: { chapters: { id: Exclude<HeroFilmName, 'film'>; content: ReactNode }[]; promos: HeroPromo[] }) {
  const locale = useLocale()
  const en = locale === 'en'
  const [slide, setSlide] = useState(0)
  const [sound, setSound] = useState(false)
  const [manualMotion, setManualMotion] = useState(false)
  const [paused, setPaused] = useState(false)
  const [playing, setPlaying] = useState(false)
  const carousel = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const finger = useRef<{ x: number; y: number } | null>(null)
  const firstChapter = promos.length + 1
  const promo = slide > 0 && slide < firstChapter ? promos[slide - 1] : undefined
  const promoActive = Boolean(promo)
  const chapter = slide >= firstChapter ? chapters[slide - firstChapter] : undefined
  const name = chapter?.id ?? 'film'
  const film = promo ?? heroFilms[name]
  const compact = Boolean(chapter && name !== 'welcome')
  const count = firstChapter + chapters.length
  function restoreHeroTop() {
    const top = carousel.current?.getBoundingClientRect().top
    if (top !== undefined && top < -4 && matchMedia(portraitMedia).matches) {
      window.scrollTo({ top: window.scrollY + top, behavior: 'instant' })
    }
  }
  const step = (direction: number) => {
    setPaused(false)
    setPlaying(false)
    setSlide(index => (index + direction + count) % count)
    restoreHeroTop()
  }
  function finishFilm() {
    setPlaying(false)
    setSlide(index => index === slide ? (slide + 1) % count : index)
  }

  useEffect(() => {
    const hero = carousel.current
    if (!hero) return
    const update = (visible: boolean) => {
      hero.dataset.heroInView = String(visible)
      document.documentElement.toggleAttribute('data-wasla-hero-visible', visible)
    }
    update(hero.getBoundingClientRect().bottom > 72)
    const observer = typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(([entry]) => update(entry.isIntersecting), { rootMargin: '-72px 0px -40px' })
      : null
    observer?.observe(hero)
    const check = () => update(hero.getBoundingClientRect().bottom > 72)
    if (!observer) window.addEventListener('scroll', check, { passive: true })
    return () => {
      observer?.disconnect()
      window.removeEventListener('scroll', check)
      document.documentElement.removeAttribute('data-wasla-hero-visible')
    }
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
      const reduced = motion.matches && !manualMotion
      if (paused || !visible || document.hidden || reduced || document.querySelector('dialog[open]')) {
        player.pause()
        const asset = heroPlaybackAsset(portrait.matches ? film.mobileSource : film.source)
        if (player.hasAttribute('src') && (reduced || player.getAttribute('src') !== asset)) {
          player.removeAttribute('src')
          player.removeAttribute('poster')
          player.load()
        }
        return
      }
      setSource(player, film, portrait.matches)
      player.muted = !sound
      void player.play().catch(error => {
        if (disposed || !sound || error?.name !== 'NotAllowedError') return
        player.muted = true
        setSound(false)
      })
    }
    const observer = typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(([entry]) => { visible = entry.intersectionRatio >= .25; update() }, { threshold: .25 })
      : null
    observer?.observe(player)
    const visibility = () => update()
    for (const query of [portrait, motion]) {
      if (query.addEventListener) query.addEventListener('change', update)
      else query.addListener(update)
    }
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('wasla:introduction-open', update)
    window.addEventListener('wasla:introduction-closed', update)
    window.addEventListener('wasla:offer-open', update)
    window.addEventListener('wasla:offer-closed', update)
    update()
    return () => {
      disposed = true
      player.pause()
      observer?.disconnect()
      for (const query of [portrait, motion]) {
        if (query.removeEventListener) query.removeEventListener('change', update)
        else query.removeListener(update)
      }
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('wasla:introduction-open', update)
      window.removeEventListener('wasla:introduction-closed', update)
      window.removeEventListener('wasla:offer-open', update)
      window.removeEventListener('wasla:offer-closed', update)
    }
  }, [film, sound, manualMotion, paused])

  function toggleSound() {
    const player = video.current
    if (!player) return
    if (sound) {
      player.muted = true
      setSound(false)
      return
    }
    player.muted = false
    setSound(true)
    if (paused) return
    setManualMotion(true)
    setSource(player, film, matchMedia(portraitMedia).matches)
    void player.play().catch(error => {
      if (error?.name !== 'NotAllowedError') return
      player.muted = true
      setSound(false)
    })
  }

  function togglePlayback() {
    const player = video.current
    if (!player) return
    if (!player.paused) {
      setPaused(true)
      player.pause()
      return
    }
    setPaused(false)
    setManualMotion(true)
    setSource(player, film, matchMedia(portraitMedia).matches)
    void player.play().catch(() => { /* The play button stays available if playback is blocked. */ })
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
  const playbackLabel = playing ? (en ? 'Pause video' : 'Jeda video') : (en ? 'Play video' : 'Putar video')
  return <section ref={carousel} className={styles.carousel} data-hero-in-view="true" data-chapter-active={Boolean(chapter)} data-promo-active={promoActive} data-compact={compact} aria-label={en ? 'Wasla highlights' : 'Sorotan Wasla'}
    onTouchStart={event => {
      const point = event.touches[0]
      if (!point) return
      finger.current = { x: point.clientX, y: point.clientY }
    }} onTouchEnd={swipe} onTouchCancel={() => { finger.current = null }}
    onKeyDown={event => {
      if (!(event.target instanceof Element && event.target.closest('[data-hero-controls]'))) return
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); step(event.key === 'ArrowRight' ? 1 : -1) }
    }}>
    <video key={promo?.key ?? 'hero-film-player'} className={styles.player} ref={video} muted={!sound} playsInline preload="none" loop={Boolean(chapter)}
      onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={chapter ? undefined : finishFilm} aria-hidden="true"/>
    <div id="hero-film" className={styles.film} hidden={slide !== 0}>
      <picture className={styles.openingPoster}>
        <source media={portraitMedia} srcSet={heroPlaybackAsset(opening.mobilePoster)}/>
        <Image fill unoptimized loading="eager" fetchPriority="high" src={heroPlaybackAsset(opening.poster)} alt=""/>
      </picture>
    </div>
    {promos.map((item, index) => {
      const active = slide === index + 1
      const title = translate(item.title, locale)
      return <div key={item.key} id={`hero-${item.key}`} className={styles.film} data-promo-slide={item.key} role="group" aria-label={title} hidden={!active}>
        {active && item.poster && <picture className={styles.openingPoster}>
          <source media={portraitMedia} srcSet={heroPlaybackAsset(item.mobilePoster)}/>
          <Image fill unoptimized src={heroPlaybackAsset(item.poster)} alt=""/>
        </picture>}
      </div>
    })}
    {chapters.map((item, index) => <div key={item.id} id={`hero-${item.id}`} className={styles.panel} data-chapter={item.id} hidden={slide !== index + firstChapter}>
      <picture className={styles.chapterPoster}>
        <source media={portraitMedia} srcSet={heroPlaybackAsset(heroFilms[item.id].mobilePoster)}/>
        <Image fill unoptimized src={heroPlaybackAsset(heroFilms[item.id].poster)} alt=""/>
      </picture>
      {item.content}
    </div>)}
    <div className={styles.controls} data-hero-controls role="group" aria-label={en ? 'Choose a slide' : 'Pilih slide'}>
      <button type="button" className={styles.sound} aria-label={soundLabel} title={soundLabel} aria-pressed={sound} onClick={toggleSound}>
        <Icon name={sound ? 'speaker' : 'speakerOff'} size={16}/>
      </button>
      {promoActive && <button type="button" className={`${styles.sound} ${styles.playback}`} aria-label={playbackLabel} title={playbackLabel} onClick={togglePlayback}>
        {playing ? <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5 3h2v10H5zm4 0h2v10H9z"/></svg> : <Icon name="play" size={16}/>}
      </button>}
      <button type="button" className={`${styles.direction} ${styles.previous}`} aria-label={en ? 'Previous slide' : 'Slide sebelumnya'} onClick={() => step(-1)}><Arrow className={styles.reverse}/></button>
      <button type="button" className={`${styles.direction} ${styles.next}`} aria-label={en ? 'Next slide' : 'Slide berikutnya'} onClick={() => step(1)}><Arrow/></button>
    </div>
  </section>
}
