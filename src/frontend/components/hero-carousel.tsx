'use client'

import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { heroFilms, heroPlaybackAsset, heroPortraitMedia as portraitMedia, type HeroFilmName } from '@/shared/hero-films'
import { localizedPath, translate } from '@/shared/i18n'
import type { VideoLibraryItem } from '@/shared/video-library'
import { Arrow, Icon } from './icons'
import { useLocale } from './locale-provider'
import styles from './highlights-hero.module.css'

const motionMedia = '(prefers-reduced-motion: reduce)'

function setSource(video: HTMLVideoElement, name: HeroFilmName, portrait: boolean) {
  const film = heroFilms[name]
  const source = heroPlaybackAsset(portrait ? film.mobileSource : film.source)
  video.poster = heroPlaybackAsset(portrait ? film.mobilePoster : film.poster)
  if (video.getAttribute('src') !== source) video.src = source
}

function PromoPlayer({ promo, title, sound, onSoundChange, onEnded }: {
  promo: VideoLibraryItem; title: string;
  sound: boolean; onSoundChange: (enabled: boolean) => void; onEnded: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const player = video.current
    if (!player) return
    const motion = matchMedia(motionMedia)
    const pause = () => player.pause()
    const visibility = () => { if (document.hidden) pause() }
    const motionChange = () => { if (motion.matches) pause() }
    const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) pause() })
    observer.observe(player)
    motion.addEventListener('change', motionChange)
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('wasla:introduction-open', pause)
    window.addEventListener('wasla:offer-open', pause)
    const bounds = player.getBoundingClientRect()
    if (!motion.matches && !document.hidden && !document.querySelector('dialog[open]')
      && bounds.bottom > 0 && bounds.top < window.innerHeight) {
      void player.play().catch((error: DOMException) => {
        if (error.name !== 'NotAllowedError' || !player.isConnected || player.muted) return
        player.muted = true
        void player.play().catch(() => { /* The native play button remains available. */ })
      })
    }
    return () => {
      pause()
      observer.disconnect()
      motion.removeEventListener('change', motionChange)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('wasla:introduction-open', pause)
      window.removeEventListener('wasla:offer-open', pause)
    }
  }, [])
  return <figure className={styles.promoPlayer} data-portrait={promo.portrait || undefined}>
    <video ref={video} src={promo.nativeURL} poster={promo.posterURL} aria-label={title} controls playsInline muted={!sound} preload="none"
      onVolumeChange={event => onSoundChange(!event.currentTarget.muted)} onEnded={onEnded}/>
    <figcaption>{title}</figcaption>
  </figure>
}

export function HeroCarousel({ chapters, promos }: { chapters: { id: Exclude<HeroFilmName, 'film'>; content: ReactNode }[]; promos: VideoLibraryItem[] }) {
  const locale = useLocale()
  const en = locale === 'en'
  const [slide, setSlide] = useState(0)
  const [sound, setSound] = useState(false)
  const [manualMotion, setManualMotion] = useState(false)
  const carousel = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const finger = useRef<{ x: number; y: number } | null>(null)
  const firstChapter = promos.length + 1
  const promo = slide > 0 && slide < firstChapter ? promos[slide - 1] : undefined
  const promoActive = Boolean(promo)
  const chapter = slide >= firstChapter ? chapters[slide - firstChapter] : undefined
  const name = chapter?.id ?? 'film'
  const compact = Boolean(chapter && name !== 'welcome')
  const count = firstChapter + chapters.length
  const firstPromo = promos[0]
  function restoreHeroTop() {
    const top = carousel.current?.getBoundingClientRect().top
    if (top !== undefined && top < -4 && matchMedia(portraitMedia).matches) {
      window.scrollTo({ top: window.scrollY + top, behavior: 'instant' })
    }
  }
  const step = (direction: number) => {
    setSlide(index => (index + direction + count) % count)
    restoreHeroTop()
  }
  function finishFilm() {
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
    if (!player || promoActive) return
    const portrait = matchMedia(portraitMedia)
    const motion = matchMedia(motionMedia)
    const bounds = player.getBoundingClientRect()
    let visible = bounds.top < window.innerHeight && bounds.bottom > 0
    let disposed = false
    const update = () => {
      const reduced = motion.matches && !manualMotion
      if (!visible || document.hidden || reduced || document.querySelector('dialog[open]')) {
        player.pause()
        const film = heroFilms[name]
        const asset = heroPlaybackAsset(portrait.matches ? film.mobileSource : film.source)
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
  }, [name, sound, manualMotion, promoActive])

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
  return <section ref={carousel} className={styles.carousel} data-hero-in-view="true" data-chapter-active={Boolean(chapter)} data-promo-active={promoActive} data-compact={compact} aria-label={en ? 'Wasla highlights' : 'Sorotan Wasla'}
    onTouchStart={event => {
      const point = event.touches[0]
      if (!point) return
      if (event.target instanceof HTMLVideoElement && point.clientY > event.target.getBoundingClientRect().bottom - 52) return
      finger.current = { x: point.clientX, y: point.clientY }
    }} onTouchEnd={swipe} onTouchCancel={() => { finger.current = null }}
    onKeyDown={event => {
      if (!(event.target instanceof Element && event.target.closest('[data-hero-controls]'))) return
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); step(event.key === 'ArrowRight' ? 1 : -1) }
    }}>
    {!promoActive && <video className={styles.player} ref={video} muted={!sound} playsInline preload="none" loop={slide !== 0}
      onEnded={slide === 0 ? finishFilm : undefined} aria-hidden="true"/>}
    <div id="hero-film" className={styles.film} hidden={slide !== 0}>
      <picture className={styles.openingPoster}>
        <source media={portraitMedia} srcSet={heroPlaybackAsset(opening.mobilePoster)}/>
        <Image fill unoptimized loading="eager" fetchPriority="high" src={heroPlaybackAsset(opening.poster)} alt=""/>
      </picture>
    </div>
    {promos.map((item, index) => {
      const active = slide === index + 1
      const title = translate(item.title, locale)
      return <div key={item.key} id={`hero-${item.key}`} className={styles.promoSlide} data-promo-slide={item.key} role="group" aria-label={title} hidden={!active}>
        {active && <>
          <PromoPlayer promo={item} sound={sound} onSoundChange={setSound} title={title} onEnded={finishFilm}/>
          <Link href={localizedPath('/paket-website#paket-layanan', locale)} className={styles.promoAction}>{en ? 'See packages and prices' : 'Lihat paket dan harga'}<Arrow diagonal/></Link>
        </>}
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
      {!promoActive && <button type="button" className={styles.sound} aria-label={soundLabel} title={soundLabel} aria-pressed={sound} onClick={toggleSound}>
        <Icon name={sound ? 'speaker' : 'speakerOff'} size={16}/>
      </button>}
      {firstPromo && <button type="button" className={styles.promoJump} aria-controls={promoActive ? undefined : `hero-${firstPromo.key}`} onClick={() => {
        setSlide(promoActive ? firstChapter % count : 1)
        restoreHeroTop()
      }}>
        {!promoActive && firstPromo.posterURL && <Image src={firstPromo.posterURL} width={56} height={32} alt=""/>}
        <Icon name={promoActive ? 'monitor' : 'play'} size={16}/>{promoActive ? (en ? 'Back to highlights' : 'Kembali ke sorotan') : (en ? 'Promotional videos' : 'Video promosi')}
      </button>}
      <button type="button" className={`${styles.direction} ${styles.previous}`} aria-label={en ? 'Previous slide' : 'Slide sebelumnya'} onClick={() => step(-1)}><Arrow className={styles.reverse}/></button>
      <button type="button" className={`${styles.direction} ${styles.next}`} aria-label={en ? 'Next slide' : 'Slide berikutnya'} onClick={() => step(1)}><Arrow/></button>
    </div>
  </section>
}
