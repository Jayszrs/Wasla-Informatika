'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Arrow, Icon } from './icons'
import { useLocale } from './locale-provider'
import styles from './homepage-proof.module.css'

export function InstitutionRail({ children, duplicate }: { children: ReactNode; duplicate: ReactNode }) {
  const en = useLocale() === 'en'
  const viewport = useRef<HTMLDivElement>(null)
  const originals = useRef<HTMLUListElement>(null)
  const interactionUntil = useRef(0)
  const manuallyPaused = useRef(false)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const rail = viewport.current
    const list = originals.current
    if (!rail || !list) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let frame = 0
    let period = 0
    let position = 0
    let last = 0
    const measure = () => {
      period = list.getBoundingClientRect().width
      const canLoop = !reduce.matches && period > rail.clientWidth
      rail.dataset.loop = String(canLoop)
      position = canLoop ? period : 0
      rail.scrollLeft = position
    }
    const tick = (now: number) => {
      const delta = Math.min(now - (last || now), 40)
      last = now
      const moving = rail.dataset.loop === 'true' && visible && !document.hidden && !manuallyPaused.current
        && !rail.matches(':hover, :focus-within') && now > interactionUntil.current
      if (moving) {
        // Keep the fractional part between frames. scrollLeft is rounded in some browsers.
        if (Math.abs(rail.scrollLeft - position) > 2) position = rail.scrollLeft
        position -= delta * .027
        if (position < period) position += period
        if (position >= period * 2) position -= period
        rail.scrollLeft = position
      } else position = rail.scrollLeft
      frame = requestAnimationFrame(tick)
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
    observer.observe(rail)
    const resize = new ResizeObserver(measure)
    resize.observe(rail)
    resize.observe(list)
    reduce.addEventListener('change', measure)
    measure()
    frame = requestAnimationFrame(tick)
    return () => {
      observer.disconnect()
      resize.disconnect()
      reduce.removeEventListener('change', measure)
      cancelAnimationFrame(frame)
    }
  }, [])

  function scroll(direction: -1 | 1) {
    const rail = viewport.current
    const list = originals.current
    if (!rail || !list) return
    interactionUntil.current = performance.now() + 3500
    const step = (list.firstElementChild?.getBoundingClientRect().width ?? rail.clientWidth) + parseFloat(getComputedStyle(list).columnGap)
    const period = list.getBoundingClientRect().width
    if (rail.dataset.loop === 'true' && rail.scrollLeft + step * direction < 0) rail.scrollLeft += period
    if (rail.dataset.loop === 'true' && rail.scrollLeft + step * direction > rail.scrollWidth - rail.clientWidth) rail.scrollLeft -= period
    rail.scrollBy({ left: step * direction, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  return <div className={styles.institutionRail}>
    <div className={styles.institutionViewport} id="institution-list" ref={viewport} onPointerDown={() => { interactionUntil.current = Infinity }}
      onPointerUp={() => { interactionUntil.current = performance.now() + 3500 }} onPointerCancel={() => { interactionUntil.current = performance.now() + 3500 }}
      onPointerLeave={() => { if (interactionUntil.current === Infinity) interactionUntil.current = performance.now() + 3500 }}>
      <ul className={styles.brandList} data-copy aria-hidden="true">{duplicate}</ul>
      <ul className={styles.brandList} ref={originals}>{children}</ul>
      <ul className={styles.brandList} data-copy aria-hidden="true">{duplicate}</ul>
    </div>
    <div className={styles.controls}>
      <button type="button" aria-controls="institution-list" aria-label={en ? 'Previous institutions' : 'Instansi sebelumnya'} onClick={() => scroll(-1)}><Arrow className={styles.reverse}/></button>
      <button type="button" aria-controls="institution-list" className={styles.institutionPause} onClick={() => { manuallyPaused.current = !paused; setPaused(!paused) }}>{paused ? (en ? 'Resume' : 'Lanjutkan') : (en ? 'Pause' : 'Jeda')}{paused && <Icon name="play" size={15}/>}</button>
      <button type="button" aria-controls="institution-list" aria-label={en ? 'Next institutions' : 'Instansi berikutnya'} onClick={() => scroll(1)}><Arrow/></button>
    </div>
  </div>
}
