'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import type { ContactPerson } from '@/shared/contacts'
import type { dailyOffer } from '@/shared/daily-offers'
import { localizedPath, type Locale } from '@/shared/i18n'
import { Icon } from './icons'
import styles from './daily-offer.module.css'

const seenKey = 'wasla:daily-offer:seen'

export function DailyOffer({ selection, locale, contact }: {
  selection: ReturnType<typeof dailyOffer>
  locale: Locale
  contact?: Pick<ContactPerson, 'href'>
}) {
  const { date, offer } = selection
  const copy = offer.copy[locale]
  const en = locale === 'en'
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const panel = dialog.current
    if (!panel) return
    try { if (sessionStorage.getItem(seenKey) === date) return } catch { /* The poster remains dismissible without storage. */ }

    const previousOverflow = document.body.style.overflow
    const previousFocus = document.activeElement
    let shown = false
    const closed = () => {
      if (!shown) return
      shown = false
      document.body.style.overflow = previousOverflow
      window.dispatchEvent(new Event('wasla:offer-closed'))
      if (previousFocus instanceof HTMLElement && previousFocus !== document.body && previousFocus.isConnected) previousFocus.focus({ preventScroll: true })
    }
    panel.addEventListener('close', closed)
    const frame = requestAnimationFrame(() => {
      if (document.querySelector('dialog[open]')) return
      if (typeof panel.showModal !== 'function') return
      try { panel.showModal() } catch { return }
      shown = true
      document.body.style.overflow = 'hidden'
      closeButton.current?.focus({ preventScroll: true })
      window.dispatchEvent(new Event('wasla:offer-open'))
      try { sessionStorage.setItem(seenKey, date) } catch { /* Keep native close available. */ }
    })
    return () => {
      cancelAnimationFrame(frame)
      panel.removeEventListener('close', closed)
      if (shown) {
        if (panel.open) panel.close()
        closed()
      }
    }
  }, [date])

  function close() { if (dialog.current?.open) dialog.current.close() }

  const message = en
    ? `Hello Pak Amat, I’d like to discuss today’s Wasla offer. ${copy.title}`
    : `Halo Pak Amat, saya mau konsultasi penawaran Wasla. ${copy.title}`
  const direct = contact ? `${contact.href}?text=${encodeURIComponent(message)}` : undefined
  const linkLabel = direct ? (en ? 'Talk to Pak Amat' : 'Konsultasi dengan Pak Amat') : (en ? 'See the service' : 'Lihat layanan')

  return <dialog ref={dialog} className={styles.dialog} data-offer={offer.id} aria-label={copy.title} aria-describedby="wasla-daily-offer-description" onClick={event => {
    if (event.target === event.currentTarget) close()
  }}>
    <p id="wasla-daily-offer-description" hidden>{copy.description} {copy.scope.join(', ')}.</p>
    <Link className={styles.poster} href={direct ?? localizedPath(offer.path, locale)} aria-label={linkLabel} prefetch={false}
      target={direct ? '_blank' : undefined} rel={direct ? 'noopener noreferrer' : undefined} onClick={close}>
      <picture>
        <source media="(max-width: 650px)" srcSet={offer.portrait} width={960} height={1200}/>
        <Image className={styles.artwork} src={offer.landscape} alt="" width={1440} height={810} unoptimized/>
      </picture>
    </Link>
    <button ref={closeButton} className={styles.close} type="button" onClick={close} aria-label={en ? 'Close offer' : 'Tutup penawaran'}><Icon name="x"/></button>
  </dialog>
}
