'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { Arrow, Icon } from './icons'
import { Translation } from './locale-provider'

export type GalleryImage = { src: string; alt: string; caption: string; width: number; height: number }

export function ProjectGallery({ images }: { images: GalleryImage[] }) {
  const [active, setActive] = useState<number | null>(null)
  const [ready, setReady] = useState('')
  const [failed, setFailed] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const open = active !== null
  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) element.showModal()
    if (!open && element.open) element.close()
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [open])
  const step = (direction: number) => setActive(value => value === null ? null : (value + direction + images.length) % images.length)
  if (!images.length) return null
  const image = active === null ? null : images[active]
  return <Translation><section className="project-gallery flat-gallery" aria-labelledby="project-gallery-title">
    <div className="gallery-heading">
      <h2 id="project-gallery-title" className="heading-icon"><Icon name="image"/>Lebih dekat dengan project ini.</h2>
      <p>Jelajahi tampilan dan detailnya. Pilih gambar untuk melihat lebih besar.</p>
    </div>
    <div className="gallery-grid">{images.map((item, index) => <figure key={`${item.src}-${index}`}>
      <a href={item.src} target="_blank" rel="noopener noreferrer" onClick={event => { event.preventDefault(); setActive(index) }} aria-haspopup="dialog" aria-label={`Perbesar gambar ${index + 1}: ${item.alt}`}>
        <Image src={item.src} alt={item.alt} width={item.width} height={item.height} sizes="(max-width: 660px) 90vw, (max-width: 990px) 45vw, 360px"/>
        <span className="gallery-enlarge" aria-hidden="true"><Icon name="expand"/></span>
      </a>
      <figcaption>{item.caption || item.alt}</figcaption>
    </figure>)}</div>
    <dialog ref={dialog} className="gallery-dialog" aria-label="Galeri project diperbesar" onCancel={() => setActive(null)} onClose={() => setActive(null)} onClick={event => { if (event.target === event.currentTarget) setActive(null) }} onKeyDown={event => {
      if (event.key === 'ArrowRight') { event.preventDefault(); step(1) }
      if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1) }
    }}>
      <div className="gallery-dialog-inner">
        <button type="button" className="gallery-close" onClick={() => setActive(null)} autoFocus aria-label="Tutup galeri">Tutup <Icon name="x"/></button>
        {image && <>
          <Image key={image.src} src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(max-width: 767px) 94vw, 86vw" loading="eager" fetchPriority="high" onLoad={() => { setReady(image.src); setFailed(value => value === image.src ? '' : value) }} onError={() => setFailed(image.src)}/>
          {ready !== image.src && failed !== image.src && <span className="gallery-loading" role="status">Memuat gambar...</span>}
          {failed === image.src && <a className="gallery-loading" href={image.src} target="_blank" rel="noopener noreferrer">Gambar belum termuat. Buka gambar asli</a>}
          <div className="gallery-controls">
            <button type="button" onClick={() => step(-1)} aria-label="Gambar sebelumnya"><Arrow className="gallery-previous"/></button>
            <p aria-live="polite">{active! + 1} / {images.length}<span>{image.caption || image.alt}</span></p>
            <button type="button" onClick={() => step(1)} aria-label="Gambar berikutnya"><Arrow/></button>
          </div>
        </>}
      </div>
    </dialog>
  </section></Translation>
}
