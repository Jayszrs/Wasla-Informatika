'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { localizedPath } from '@/shared/i18n'
import { yearEndPromo } from '@/shared/year-end-promo'
import { formatRupiah } from '@/shared/website-packages'
import { Arrow, Icon } from './icons'
import { useLocale } from './locale-provider'
import styles from './welcome-campaign.module.css'

const reducedMotion = '(prefers-reduced-motion: reduce)'
function playOpeningFilm() {
  window.dispatchEvent(new Event('wasla:show-introduction'))
}

export function WelcomeCampaign({ offerActive }: { offerActive: boolean }) {
  const locale = useLocale()
  const en = locale === 'en'
  const poster = useRef<HTMLDialogElement>(null)
  const skipFilm = useRef(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (offerActive) {
        if (!poster.current?.open && !document.querySelector('dialog[open]')) poster.current?.showModal()
      } else if (!window.matchMedia(reducedMotion).matches) {
        playOpeningFilm()
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [offerActive])

  if (!offerActive) return null
  return <dialog ref={poster} className={styles.poster} aria-labelledby="year-end-promo-title" onClose={() => {
    if (!skipFilm.current && !window.matchMedia(reducedMotion).matches) playOpeningFilm()
  }}>
    <div className={styles.layout}>
      <button type="button" className={styles.dismiss} aria-label={en ? 'Close offer' : 'Tutup promo'} autoFocus onClick={() => poster.current?.close()}><Icon name="x"/></button>
      <div className={styles.copy}>
        <h2 id="year-end-promo-title">{en ? 'Year-end website offer' : 'Promo website akhir tahun'}</h2>
        <div className={styles.price}>
          <s aria-label={en ? 'Regular price' : 'Harga normal'}>{formatRupiah(yearEndPromo.ordinaryPrice)}</s>
          <strong>{formatRupiah(yearEndPromo.price)}</strong>
        </div>
        <p>{en ? 'Available through 31 December 2026. Scope is agreed during consultation.' : 'Berlaku sampai 31 Desember 2026. Lingkup website dibahas saat konsultasi.'}</p>
        <Link href={localizedPath(yearEndPromo.href, locale)} className={styles.claim} onClick={() => {
          skipFilm.current = true
          poster.current?.close()
        }}>{en ? 'Ask about this offer' : 'Konsultasi promo'}<Arrow diagonal/></Link>
        <button type="button" className={styles.continue} onClick={() => {
          skipFilm.current = true
          poster.current?.close()
          playOpeningFilm()
        }}><Icon name="play" size={15}/>{en ? 'Continue to the video' : 'Lanjut ke video'}</button>
      </div>
      <Image className={styles.art} src="/images/campaign/website-characters.webp" alt="" width={740} height={620} sizes="(max-width: 600px) 58vw, 370px" loading="eager" unoptimized/>
    </div>
  </dialog>
}
