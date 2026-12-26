'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import type { ContactPerson } from '@/shared/contacts'
import type { dailyOffer } from '@/shared/daily-offers'
import { localizedPath, type Locale } from '@/shared/i18n'
import { CharacterIcon } from './character-icon'
import { Arrow, Icon } from './icons'
import styles from './daily-offer.module.css'

const seenKey = 'wasla:daily-offer:seen'

export function DailyOffer({ selection, locale, contact }: {
  selection: ReturnType<typeof dailyOffer>
  locale: Locale
  contact?: Pick<ContactPerson, 'href' | 'phone'>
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

  return <dialog ref={dialog} className={styles.dialog} data-offer={offer.id} aria-labelledby="wasla-daily-offer-title" onClick={event => {
    if (event.target === event.currentTarget) close()
  }}>
    <div className={styles.poster}>
      <div className={styles.visual} aria-hidden="true">
        <Image className={styles.desktopArt} src={offer.desktop} alt="" fill sizes="(max-width: 650px) 1px, 420px"/>
        <Image className={styles.mobileArt} src={offer.mobile} alt="" fill sizes="(max-width: 650px) 100vw, 1px"/>
        <CharacterIcon subject={offer.icon} className={styles.character}/>
      </div>
      <div className={styles.content}>
        <Image className={styles.brand} src="/images/brand/wasla-orbit.webp" width={92} height={58} alt="Wasla Informatika"/>
        <h2 id="wasla-daily-offer-title">{copy.title}</h2>
        <p className={styles.description}>{copy.description}</p>
        <ul className={styles.scope}>{copy.scope.map(item => <li key={item}><Icon name="check" size={16}/>{item}</li>)}</ul>
        <div className={styles.actions}>
          {direct ? <a className={styles.primary} href={direct} target="_blank" rel="noopener noreferrer" onClick={close}>
            <Icon name="chat" size={18}/>{en ? 'Talk to Pak Amat' : 'Konsultasi dengan Pak Amat'}
          </a> : <Link className={styles.primary} href={localizedPath('/kontak', locale)} onClick={close}>{en ? 'Contact Wasla' : 'Hubungi Wasla'}</Link>}
          {contact && <p className={styles.number}>{contact.phone}</p>}
          <Link className={styles.details} href={localizedPath(offer.path, locale)} onClick={close}>{en ? 'See the service' : 'Lihat layanan'}<Arrow diagonal/></Link>
        </div>
      </div>
      <button ref={closeButton} className={styles.close} type="button" onClick={close} aria-label={en ? 'Close offer' : 'Tutup penawaran'}><Icon name="x"/></button>
    </div>
  </dialog>
}
