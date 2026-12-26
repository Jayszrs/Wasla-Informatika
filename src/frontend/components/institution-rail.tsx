'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { useLocale } from './locale-provider'
import styles from './homepage-proof.module.css'

export function InstitutionRail({ children, duplicate }: { children: ReactNode; duplicate: ReactNode }) {
  const en = useLocale() === 'en'
  const viewport = useRef<HTMLDivElement>(null)
  const originals = useRef<HTMLUListElement>(null)
  const interactionUntil = useRef(0)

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
      const moving = rail.dataset.loop === 'true' && visible && !document.hidden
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

  return <div className={styles.institutionRail}>
    <div className={styles.institutionViewport} role="group" aria-label={en ? 'Partner institutions' : 'Daftar instansi rekan'} tabIndex={0}
      ref={viewport} onPointerDown={() => { interactionUntil.current = Infinity }}
      onPointerUp={() => { interactionUntil.current = performance.now() + 3500 }} onPointerCancel={() => { interactionUntil.current = performance.now() + 3500 }}
      onPointerLeave={() => { if (interactionUntil.current === Infinity) interactionUntil.current = performance.now() + 3500 }}>
      <ul className={styles.brandList} data-copy aria-hidden="true">{duplicate}</ul>
      <ul className={styles.brandList} ref={originals}>{children}</ul>
      <ul className={styles.brandList} data-copy aria-hidden="true">{duplicate}</ul>
    </div>
  </div>
}
