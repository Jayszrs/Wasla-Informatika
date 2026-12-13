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

export function WelcomeCampaign({ offerActive }: { offerActive: boolean }) {
  const locale = useLocale()
  const en = locale === 'en'
  const poster = useRef<HTMLDialogElement>(null)
  const opened = useRef(false)
  useEffect(() => {
    if (!offerActive) return
    const open = (event: Event) => {
      if ((opened.current && !(event instanceof CustomEvent)) || !poster.current || document.querySelector('dialog[open]')) return
      opened.current = true
      poster.current.showModal()
    }
    window.addEventListener('wasla:open-offer', open)
    return () => window.removeEventListener('wasla:open-offer', open)
  }, [offerActive])

  if (!offerActive) return null
  return <dialog ref={poster} className={styles.poster} aria-labelledby="year-end-promo-title" onClose={() => window.dispatchEvent(new Event('wasla:offer-closed'))}>
    <div className={styles.layout}>
      <button type="button" className={styles.dismiss} aria-label={en ? 'Close offer' : 'Tutup promo'} autoFocus onClick={() => poster.current?.close()}><Icon name="x"/></button>
      <div className={styles.copy}>
        <h2 id="year-end-promo-title">{en ? 'Year-end website offer' : 'Promo website akhir tahun'}</h2>
        <div className={styles.price}>
          <s aria-label={en ? 'Regular price' : 'Harga normal'}>{formatRupiah(yearEndPromo.ordinaryPrice)}</s>
          <strong>{formatRupiah(yearEndPromo.price)}</strong>
        </div>
        <p>{en ? 'Available through 31 December 2026. Scope is agreed during consultation.' : 'Berlaku sampai 31 Desember 2026. Lingkup website dibahas saat konsultasi.'}</p>
        <Link href={localizedPath(yearEndPromo.href, locale)} className={styles.claim} onClick={() => poster.current?.close()}>{en ? 'Ask about this offer' : 'Konsultasi promo'}<Arrow diagonal/></Link>
      </div>
      <Image className={styles.art} src="/images/campaign/website-characters.webp" alt="" width={740} height={620} sizes="(max-width: 600px) 58vw, 370px" loading="eager" unoptimized/>
    </div>
  </dialog>
}
