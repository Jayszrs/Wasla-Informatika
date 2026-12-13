'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Arrow } from './icons'
import { useLocale } from './locale-provider'
import styles from './homepage-proof.module.css'

export function InstitutionRail({ children }: { children: ReactNode }) {
  const en = useLocale() === 'en'
  const rail = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  useEffect(() => {
    const list = rail.current
    if (!list) return
    const update = () => {
      const start = list.scrollLeft < 2
      const end = list.scrollLeft + list.clientWidth >= list.scrollWidth - 2
      setEdges(previous => previous.start === start && previous.end === end ? previous : { start, end })
    }
    const resize = new ResizeObserver(update)
    resize.observe(list)
    list.addEventListener('scroll', update, { passive: true })
    update()
    return () => {
      resize.disconnect()
      list.removeEventListener('scroll', update)
    }
  }, [])

  const scroll = (direction: -1 | 1) => {
    const list = rail.current
    if (!list) return
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    list.scrollBy({ left: list.clientWidth * .78 * direction, behavior })
  }

  return <div className={styles.institutionRail}>
    <ul className={styles.brandList} id="institution-list" ref={rail}>{children}</ul>
    <div className={styles.controls}>
      <button type="button" aria-controls="institution-list" disabled={edges.start} aria-label={en ? 'Previous institutions' : 'Instansi sebelumnya'} onClick={() => scroll(-1)}><Arrow className={styles.reverse}/></button>
      <button type="button" aria-controls="institution-list" disabled={edges.end} aria-label={en ? 'Next institutions' : 'Instansi berikutnya'} onClick={() => scroll(1)}><Arrow/></button>
    </div>
  </div>
}
