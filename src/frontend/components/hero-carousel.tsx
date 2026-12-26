'use client'

import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react'
import Image from 'next/image'
import { heroBackdropAsset, heroFilms, heroPortraitMedia as portraitMedia, heroSceneStarts, heroSceneTitles, type HeroFilmName } from '@/shared/hero-films'
import { Arrow, Icon } from './icons'
import { useLocale } from './locale-provider'
import styles from './highlights-hero.module.css'

const motionMedia = '(prefers-reduced-motion: reduce)'

function setSource(video: HTMLVideoElement, name: HeroFilmName, portrait: boolean) {
  const film = heroFilms[name]
  const source = heroBackdropAsset(name, portrait ? film.mobileSource : film.source)
  video.poster = heroBackdropAsset(name, portrait ? film.mobilePoster : film.poster)
  if (video.getAttribute('src') !== source) video.src = source
}

export function HeroCarousel({ chapters }: { chapters: { id: Exclude<HeroFilmName, 'film'>; content: ReactNode }[] }) {
  const locale = useLocale()
  const en = locale === 'en'
  const [slide, setSlide] = useState(0)
  const [sound, setSound] = useState(false)
  const [manualMotion, setManualMotion] = useState(false)
  const [paused, setPaused] = useState(false)
  const [cue, setCue] = useState<{ film: HeroFilmName; index: number } | null>(null)
  const carousel = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const finger = useRef<{ x: number; y: number } | null>(null)
  const name = slide === 0 ? 'film' : chapters[slide - 1].id
  const compact = name !== 'film' && name !== 'welcome'
  const count = chapters.length + 1
  const step = (direction: number) => {
    setCue(null)
    setSlide(index => (index + direction + count) % count)
    const top = carousel.current?.getBoundingClientRect().top
    if (top !== undefined && top < -4 && matchMedia(portraitMedia).matches) {
      window.scrollTo({ top: window.scrollY + top, behavior: 'instant' })
    }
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
        const film = heroFilms[name]
        const asset = heroBackdropAsset(name, portrait.matches ? film.mobileSource : film.source)
        if (player.hasAttribute('src') && (reduced || player.getAttribute('src') !== asset)) {
          player.removeAttribute('src')
          player.removeAttribute('poster')
          player.load()
        }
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
  }, [name, sound, manualMotion, paused])

  function toggleSound() {
    const player = video.current
    if (!player) return
    if (sound) {
      player.muted = true
      setSound(false)
      return
    }
    setManualMotion(true)
    setPaused(false)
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
  const cueIndex = cue?.film === name ? cue.index : 0
  const caption = name === 'film' ? opening[locale].title : heroSceneTitles[name][locale][cueIndex]
  const soundLabel = sound ? (en ? 'Mute sound' : 'Bisukan suara') : (en ? 'Turn on sound' : 'Nyalakan suara')
  return <section ref={carousel} className={styles.carousel} data-hero-in-view="true" data-chapter-active={slide !== 0} data-compact={compact} aria-label={en ? 'Wasla highlights' : 'Sorotan Wasla'}
    onTouchStart={event => { const point = event.touches[0]; if (point) finger.current = { x: point.clientX, y: point.clientY } }} onTouchEnd={swipe} onTouchCancel={() => { finger.current = null }}
    onKeyDown={event => {
      if (!(event.target instanceof Element && event.target.closest('[data-hero-controls]'))) return
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); step(event.key === 'ArrowRight' ? 1 : -1) }
    }}>
    <video className={styles.player} ref={video} muted={!sound} playsInline preload="none" loop={slide !== 0}
      onTimeUpdate={event => {
        if (name === 'film') return
        const time = event.currentTarget.currentTime
        const index = Math.max(0, heroSceneStarts.findLastIndex(start => start <= time))
        setCue(current => current?.film === name && current.index === index ? current : { film: name, index })
      }} onEnded={() => { if (slide === 0) setSlide(1) }} aria-hidden="true"/>
    <div id="hero-film" className={styles.film} hidden={slide !== 0}>
      <picture className={styles.openingPoster}>
        <source media={portraitMedia} srcSet={heroBackdropAsset('film', opening.mobilePoster)}/>
        <Image fill unoptimized loading="eager" fetchPriority="high" src={heroBackdropAsset('film', opening.poster)} alt=""/>
      </picture>
    </div>
    {chapters.map((chapter, index) => <div key={chapter.id} id={`hero-${chapter.id}`} className={styles.panel} data-chapter={chapter.id} hidden={slide !== index + 1}>
      <picture className={styles.chapterPoster}>
        <source media={portraitMedia} srcSet={heroBackdropAsset(chapter.id, heroFilms[chapter.id].mobilePoster)}/>
        <Image fill unoptimized src={heroBackdropAsset(chapter.id, heroFilms[chapter.id].poster)} alt=""/>
      </picture>
      {chapter.content}
    </div>)}
    <div className={styles.sceneCaption} data-hero-caption>
      <Icon name="play" size={15}/><span>{caption}</span>
    </div>
    <div className={styles.controls} data-hero-controls role="group" aria-label={en ? 'Choose a slide' : 'Pilih slide'}>
      <button type="button" className={styles.sound} aria-label={soundLabel} title={soundLabel} aria-pressed={sound} onClick={toggleSound}>
        <Icon name={sound ? 'speaker' : 'speakerOff'} size={16}/>
      </button>
      <button type="button" className={styles.motion} aria-label={en ? 'Pause or resume hero video' : 'Jeda atau lanjutkan video hero'} aria-pressed={paused} onClick={() => {
        setManualMotion(true)
        setPaused(video.current?.paused === false)
      }}><Icon name={paused ? 'play' : 'pause'} size={16}/></button>
      <button type="button" className={`${styles.direction} ${styles.previous}`} aria-label={en ? 'Previous slide' : 'Slide sebelumnya'} onClick={() => step(-1)}><Arrow className={styles.reverse}/></button>
      <button type="button" className={`${styles.direction} ${styles.next}`} aria-label={en ? 'Next slide' : 'Slide berikutnya'} onClick={() => step(1)}><Arrow/></button>
    </div>
  </section>
}
