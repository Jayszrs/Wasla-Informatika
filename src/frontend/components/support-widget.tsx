'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { localizedPath } from '@/shared/i18n'
import type { ContactPerson } from '@/shared/contacts'
import { WhatsAppIcon } from './contact-cards'
import { Arrow, Icon } from './icons'
import { useLocale } from './locale-provider'
import { supportAnswer } from './support-answers'
import styles from './support-widget.module.css'

const suggestions = [
  { id: 'Saya ingin konsultasi', en: 'Book a consultation', icon: 'chat' },
  { id: 'Berapa harga website?', en: 'How much does a website cost?', icon: 'package' },
  { id: 'Bisa dari luar Bekasi?', en: 'Do you work remotely?', icon: 'globe' },
  { id: 'Kelas IT apa saja?', en: 'What IT classes can I take?', icon: 'school' },
] as const

export function SupportWidget({ contacts, promoActive }: {
  contacts: Pick<ContactPerson, 'id' | 'name' | 'href'>[]
  promoActive: boolean
}) {
  const locale = useLocale()
  const en = locale === 'en'
  const [mode, setMode] = useState<'chat' | 'whatsapp'>('chat')
  const [turns, setTurns] = useState<{ id: number; question: string; reply: ReturnType<typeof supportAnswer> }[]>([])
  const dialog = useRef<HTMLDialogElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const serial = useRef(0)

  useEffect(() => {
    const list = scroller.current
    if (dialog.current?.open && mode === 'chat' && list) list.scrollTop = list.scrollHeight
  }, [turns, mode])

  function open(next: typeof mode) {
    setMode(next)
    if (!dialog.current?.open) dialog.current?.showModal()
  }

  function ask(value: string) {
    const question = value.trim().slice(0, 280)
    if (!question) return
    const id = ++serial.current
    setTurns(history => {
      const previous = history.at(-1)?.reply.intent
      const reply = supportAnswer(question, locale, promoActive, previous)
      return [...history.slice(-11), { id, question, reply }]
    })
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const field = event.currentTarget.elements.namedItem('question') as HTMLInputElement
    if (!field.value.trim()) return
    ask(field.value)
    field.value = ''
    field.focus()
  }

  return <aside className={styles.support} aria-label={en ? 'Wasla support' : 'Bantuan Wasla'}>
    <div className={styles.launchers}>
      <button type="button" className={styles.chatLauncher} aria-haspopup="dialog" aria-controls="wasla-support" onClick={() => open('chat')}>
        <Icon name="chat" size={21}/><span>{en ? 'Support' : 'Bantuan'}</span>
      </button>
      <button type="button" className={styles.whatsAppLauncher} aria-label={en ? 'Contact Wasla on WhatsApp' : 'Hubungi Wasla via WhatsApp'} aria-haspopup="dialog" aria-controls="wasla-support" onClick={() => open('whatsapp')}>
        <WhatsAppIcon size={28}/>
      </button>
    </div>
    <dialog id="wasla-support" ref={dialog} className={styles.dialog} data-mode={mode} aria-labelledby="wasla-support-title">
      <div className={styles.header}>
        <span className={styles.headerIcon}>{mode === 'chat' ? <Icon name="chat"/> : <WhatsAppIcon/>}</span>
        <div><h2 id="wasla-support-title">{mode === 'chat' ? (en ? 'Wasla Support' : 'Bantuan Wasla') : 'WhatsApp Wasla'}</h2>
          <p>{mode === 'chat' ? (en ? 'AI assistant · Instant answers' : 'Asisten AI · Jawaban otomatis') : (en ? 'Choose a team contact' : 'Pilih kontak tim Wasla')}</p></div>
        <button type="button" className={styles.close} aria-label={en ? 'Close support' : 'Tutup bantuan'} onClick={() => dialog.current?.close()}><Icon name="x"/></button>
      </div>
      {mode === 'chat' ? <>
        <div className={styles.conversation} ref={scroller} tabIndex={0} aria-label={en ? 'Chat messages' : 'Pesan bantuan'}>
          <div className={styles.greeting}>
            <span className={styles.avatar}><Icon name="chat" size={17}/></span>
            <p className={styles.answer}>{en ? 'Hi! I can help with website packages, IT services, or classes. What do you need?' : 'Halo! Saya bisa bantu soal paket website, layanan IT, atau kelas. Apa yang Anda butuhkan?'}</p>
          </div>
          {!turns.length && <div className={styles.suggestions}>{suggestions.map(item => <button key={item.id} type="button" onClick={() => ask(item[locale])}><Icon name={item.icon} size={16}/>{item[locale]}</button>)}</div>}
          <ol className={styles.log} role="log" aria-label={en ? 'Conversation' : 'Percakapan'} aria-live="polite">
            {turns.map(turn => <li key={turn.id}>
              <p className={styles.question}>{turn.question}</p>
              <div className={styles.answer}><p>{turn.reply.text}</p>
                {turn.reply.link && <Link href={localizedPath(turn.reply.link.href, locale)} prefetch={false} onClick={() => dialog.current?.close()}>{turn.reply.link.label}<Arrow diagonal/></Link>}
                {turn.reply.contact && <button type="button" onClick={() => open('whatsapp')}><WhatsAppIcon size={18}/>{en ? 'Choose WhatsApp contact' : 'Pilih kontak WhatsApp'}</button>}
              </div>
            </li>)}
          </ol>
        </div>
        <div className={styles.composer}>
          <form className={styles.form} onSubmit={submit}>
            <input name="question" aria-label={en ? 'Your question' : 'Pertanyaan Anda'} placeholder={en ? 'Type a question…' : 'Ketik pertanyaan…'} maxLength={280} required autoComplete="off"/>
            <button type="submit" aria-label={en ? 'Send question' : 'Kirim pertanyaan'}><Icon name="send"/></button>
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
        {!contacts.length && <Link href={localizedPath('/kontak', locale)} onClick={() => dialog.current?.close()}>{en ? 'Open the contact page' : 'Buka halaman kontak'}</Link>}
        <button type="button" className={styles.back} onClick={() => open('chat')}><Icon name="chat"/>{en ? 'Back to chat' : 'Kembali ke chat'}</button>
      </div>}
    </dialog>
  </aside>
}
