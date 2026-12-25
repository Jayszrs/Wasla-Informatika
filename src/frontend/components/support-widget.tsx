'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { localizedPath } from '@/shared/i18n'
import type { ContactPerson } from '@/shared/contacts'
import { WhatsAppIcon } from './contact-cards'
import { Arrow, Icon } from './icons'
import { useLocale } from './locale-provider'
import { naraReply, type NaraReply, type SupportPlan } from './nara-replies'
import styles from './support-widget.module.css'

const suggestions = [
  { id: 'Saya ingin konsultasi', en: 'Book a consultation', icon: 'chat' },
  { id: 'Berapa harga website?', en: 'How much does a website cost?', icon: 'package' },
  { id: 'Bisa dari luar Bekasi?', en: 'Do you work remotely?', icon: 'globe' },
  { id: 'Kelas IT apa saja?', en: 'What IT classes can I take?', icon: 'school' },
] as const

function NaraAvatar({ size = 22 }: { size?: number }) {
  return <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
    <path fill="#e9f1fa" d="M5 12a7 7 0 0 1 7-7h8a7 7 0 0 1 7 7v5a7 7 0 0 1-7 7h-7l-6 4v-6a7 7 0 0 1-2-5z"/>
    <path fill="none" stroke="#14334e" strokeWidth="2" strokeLinecap="round" d="M12 12v3m8-3v3m-7 3q3 2.4 6 0"/>
    <circle fill="#f4b35d" cx="25" cy="7" r="4"/>
  </svg>
}

export function SupportWidget({ contacts, promoActive, plans }: {
  contacts: Pick<ContactPerson, 'id' | 'name' | 'href'>[]
  promoActive: boolean
  plans: SupportPlan[]
}) {
  const locale = useLocale()
  const en = locale === 'en'
  const [mode, setMode] = useState<'chat' | 'whatsapp'>('chat')
  const [turns, setTurns] = useState<{ id: number; question: string; reply?: NaraReply }[]>([])
  const [busy, setBusy] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const serial = useRef(0)
  const timer = useRef<number | null>(null)
  const trigger = useRef<HTMLElement | null>(null)

  useEffect(() => () => { if (timer.current !== null) window.clearTimeout(timer.current) }, [])

  useEffect(() => {
    const viewport = window.visualViewport
    const modal = dialog.current
    if (!viewport || !modal) return
    const sync = () => {
      modal.style.setProperty('--support-height', viewport.height + 'px')
      modal.style.setProperty('--support-keyboard', Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) + 'px')
    }
    viewport.addEventListener('resize', sync)
    viewport.addEventListener('scroll', sync)
    sync()
    return () => {
      viewport.removeEventListener('resize', sync)
      viewport.removeEventListener('scroll', sync)
    }
  }, [])

  useEffect(() => {
    const list = scroller.current
    if (dialog.current?.open && mode === 'chat' && list) list.scrollTop = list.scrollHeight
  }, [turns, mode])

  function open(next: typeof mode) {
    setMode(next)
    const modal = dialog.current
    if (!modal || modal.open) return
    trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (typeof modal.showModal === 'function') modal.showModal()
    else {
      modal.setAttribute('open', '')
      modal.querySelector('button')?.focus()
    }
  }

  function close() {
    const modal = dialog.current
    if (!modal?.open) return
    if (typeof modal.close === 'function') modal.close()
    else {
      modal.removeAttribute('open')
      trigger.current?.focus()
    }
  }

  function ask(value: string) {
    const question = value.trim().slice(0, 400)
    if (!question || timer.current !== null) return
    const id = ++serial.current
    const reply = naraReply(question, locale, promoActive, plans, turns.at(-1)?.reply)
    setTurns(history => [...history.slice(-11), { id, question }])
    setBusy(true)
    timer.current = window.setTimeout(() => {
      setTurns(history => history.map(turn => turn.id === id ? { ...turn, reply } : turn))
      setBusy(false)
      timer.current = null
    }, Math.min(1050, 460 + reply.text.length * 2))
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const field = event.currentTarget.elements.namedItem('question') as HTMLInputElement
    if (!field.value.trim() || timer.current !== null) return
    ask(field.value)
    field.value = ''
    field.focus()
  }

  return <aside className={styles.support} aria-label={en ? 'Wasla support' : 'Bantuan Wasla'}>
    <div className={styles.launchers}>
      <button type="button" className={styles.chatLauncher} aria-haspopup="dialog" aria-controls="wasla-support" onClick={() => open('chat')}>
        <NaraAvatar/><span>{en ? 'Ask Nara' : 'Tanya Nara'}</span>
      </button>
      <button type="button" className={styles.whatsAppLauncher} aria-label={en ? 'Contact Wasla on WhatsApp' : 'Hubungi Wasla via WhatsApp'} aria-haspopup="dialog" aria-controls="wasla-support" onClick={() => open('whatsapp')}>
        <WhatsAppIcon size={28}/>
      </button>
    </div>
    <dialog id="wasla-support" ref={dialog} className={styles.dialog} data-mode={mode} aria-labelledby="wasla-support-title" onKeyDown={event => {
      if (event.key === 'Escape' && typeof event.currentTarget.close !== 'function') close()
    }}>
      <div className={styles.header}>
        <span className={styles.headerIcon}>{mode === 'chat' ? <NaraAvatar size={29}/> : <WhatsAppIcon/>}</span>
        <div><h2 id="wasla-support-title">{mode === 'chat' ? 'Nara Wasla' : 'WhatsApp Wasla'}</h2>
          <p>{mode === 'chat' ? (en ? 'Wasla’s AI assistant' : 'Asisten AI Wasla') : (en ? 'Choose a team contact' : 'Pilih kontak tim Wasla')}</p></div>
        <button type="button" className={styles.close} aria-label={en ? 'Close support' : 'Tutup bantuan'} onClick={close}><Icon name="x"/></button>
      </div>
      {mode === 'chat' ? <>
        <div className={styles.conversation} ref={scroller} tabIndex={0} aria-label={en ? 'Chat messages' : 'Pesan bantuan'}>
          <div className={styles.greeting}>
            <span className={styles.avatar}><NaraAvatar size={17}/></span>
            <p className={styles.answer}>{en ? 'Hi, I’m Nara. Tell me what you’d like to build, or ask me about Wasla.' : 'Halo, aku Nara. Lagi mau bikin website, butuh bantuan IT, atau ada hal lain yang pengin kamu tanyain?'}</p>
          </div>
          {!turns.length && <div className={styles.suggestions}>{suggestions.map(item => <button key={item.id} type="button" onClick={() => ask(item[locale])}><Icon name={item.icon} size={16}/>{item[locale]}</button>)}</div>}
          <ol className={styles.log} role="log" aria-label={en ? 'Conversation' : 'Percakapan'} aria-live="polite">
            {turns.map(turn => {
              const recipient = turn.reply?.recipient && contacts.find(person =>
                turn.reply?.recipient === 'jaelani' ? /jaelani/i.test(person.name) : /suroso/i.test(person.name))
              return <li key={turn.id}>
              <p className={styles.question}>{turn.question}</p>
              {turn.reply ? <div className={styles.answer}><p>{turn.reply.text}</p>
                {turn.reply.link && <Link href={localizedPath(turn.reply.link.href, locale)} prefetch={false} onClick={close}>{turn.reply.link.label}<Arrow diagonal/></Link>}
                {recipient ? <a href={recipient.href} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18}/>{/jaelani/i.test(recipient.name) ? 'WhatsApp Jaelani' : 'WhatsApp Pak Amat'}</a>
                  : turn.reply.contact && <button type="button" onClick={() => open('whatsapp')}><WhatsAppIcon size={18}/>{en ? 'Choose WhatsApp contact' : 'Pilih kontak WhatsApp'}</button>}
              </div> : <p className={styles.typing} role="status">{en ? 'Nara is replying…' : 'Nara lagi membalas…'}</p>}
            </li>})}
          </ol>
        </div>
        <div className={styles.composer}>
          <form className={styles.form} onSubmit={submit}>
            <input name="question" aria-label={en ? 'Your question' : 'Pertanyaan Anda'} placeholder={en ? 'Ask Nara…' : 'Tanya Nara…'} maxLength={400} required autoComplete="off"/>
            <button type="submit" disabled={busy} aria-label={en ? 'Send question' : 'Kirim pertanyaan'}><Icon name="send"/></button>
          </form>
          <button className={styles.handoff} type="button" onClick={() => open('whatsapp')}><WhatsAppIcon size={16}/>{en ? 'Talk to our team' : 'Hubungi tim Wasla'}</button>
        </div>
      </> : <div className={styles.contacts}>
        {contacts.map(person => {
          const isJaelani = /jaelani/i.test(person.name)
          const name = !en && !isJaelani ? `Pak Amat (${person.name})` : person.name
          return <a key={person.id} href={person.href} target="_blank" rel="noopener noreferrer" className={styles.person}>
            <span className={styles.personIcon}><WhatsAppIcon/></span>
            <span><strong>{name}</strong><small>{isJaelani ? (en ? 'Technical consultation' : 'Konsultasi teknis') : (en ? 'Project and budget' : 'Project dan anggaran')}</small></span>
            <Arrow diagonal/>
          </a>
        })}
        {!contacts.length && <Link href={localizedPath('/kontak', locale)} onClick={close}>{en ? 'Open the contact page' : 'Buka halaman kontak'}</Link>}
        <button type="button" className={styles.back} onClick={() => open('chat')}><Icon name="chat"/>{en ? 'Back to chat' : 'Kembali ke chat'}</button>
      </div>}
    </dialog>
  </aside>
}
