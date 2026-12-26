'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { localizedPath } from '@/shared/i18n'
import type { ContactPerson } from '@/shared/contacts'
import { Arrow, Icon } from './icons'
import { useLocale } from './locale-provider'
import { naraReply, type NaraReply, type SupportPlan } from './nara-replies'
import { geminiAvailability, openGemini, type GeminiSession } from '@/frontend/lib/gemini-nano'
import styles from './support-widget.module.css'

const suggestions = [
  { id: 'Saya ingin konsultasi', en: 'Book a consultation', icon: 'chat' },
  { id: 'Berapa harga website?', en: 'How much does a website cost?', icon: 'package' },
  { id: 'Bisa dari luar Bekasi?', en: 'Do you work remotely?', icon: 'globe' },
  { id: 'Kelas IT apa saja?', en: 'What IT classes can I take?', icon: 'school' },
] as const

function NaraAvatar({ size = 27 }: { size?: number }) {
  return <Image src="/images/brand/nara-avatar.webp" className={styles.portrait} width={size} height={size} alt="" unoptimized/>
}

function AnswerText({ text }: { text: string }) {
  return <div className={styles.answerText}>{text.split(/(```[\s\S]*?```)/).map((part, index) =>
    index % 2 ? <pre key={index}><code>{part.replace(/^```[^\n]*\n?|\s*```$/g, '')}</code></pre>
      : part.trim() && <p key={index}>{part.trim()}</p>)}</div>
}

type Turn = { id: number; question: string; reply?: NaraReply }
type GeminiStatus = 'idle' | 'unavailable' | 'initializing' | 'active' | 'error'

export function SupportWidget({ contacts, promoActive, plans }: {
  contacts: Pick<ContactPerson, 'id' | 'name' | 'href'>[]
  promoActive: boolean
  plans: SupportPlan[]
}) {
  const locale = useLocale()
  const en = locale === 'en'
  const [mode, setMode] = useState<'chat' | 'whatsapp'>('chat')
  const [turns, setTurns] = useState<Turn[]>([])
  const [busy, setBusy] = useState(false)
  const [geminiStatus, setGeminiStatus] = useState<GeminiStatus>('idle')
  const [progress, setProgress] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const serial = useRef(0)
  const pending = useRef<AbortController | null>(null)
  const loadingModel = useRef<AbortController | null>(null)
  const model = useRef<GeminiSession | null>(null)
  const trigger = useRef<HTMLElement | null>(null)

  useEffect(() => () => {
    pending.current?.abort()
    loadingModel.current?.abort()
    model.current?.destroy()
    loadingModel.current = null
    model.current = null
  }, [])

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
    if (next === 'chat' && geminiStatus === 'idle') void enableGemini()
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

  async function enableGemini() {
    if (loadingModel.current || model.current) return
    const request = new AbortController()
    loadingModel.current = request
    setGeminiStatus('initializing')
    setProgress(null)
    try {
      const available = await geminiAvailability(locale)
      if (request.signal.aborted) return
      if (!available) {
        setGeminiStatus('unavailable')
        return
      }
      const connection = await openGemini(locale, request.signal, value => {
        if (!request.signal.aborted) setProgress(value)
      })
      if (request.signal.aborted) { connection.destroy(); return }
      model.current = connection
      setGeminiStatus('active')
    } catch {
      if (!request.signal.aborted) setGeminiStatus('error')
    } finally {
      if (loadingModel.current === request) loadingModel.current = null
    }
  }

  async function ask(value: string) {
    const question = value.trim().slice(0, 1600)
    if (!question || pending.current) return
    const request = new AbortController()
    pending.current = request
    const id = ++serial.current
    const local = naraReply(question, locale, promoActive, plans, turns.at(-1)?.reply)
    setTurns(history => [...history.slice(-11), { id, question }])
    setBusy(true)
    let reply = local
    const aboutWasla = Boolean(local.plan || /\b(wasla|konsultasi it|paket website|promo wasla|harga website|jasa (?:website|akuntansi)|kelas it|website pricing|your services|your portfolio|it classes)\b/i.test(question))
    try {
      const gemini = model.current
      if (gemini && !local.recipient && !(local.contact && local.intent === 'contact')) {
        const history = turns.flatMap(turn => turn.reply ? [{ question: turn.question, answer: turn.reply.text }] : [])
        const signal = AbortSignal.any([request.signal, AbortSignal.timeout(45_000)])
        const text = await gemini.answer(question, history, aboutWasla ? local.text : undefined, signal)
        reply = aboutWasla ? { ...local, text } : { text }
      } else {
        await new Promise(resolve => window.setTimeout(resolve, Math.min(880, 360 + local.text.length * 2)))
      }
    } catch {
      if (!aboutWasla && !request.signal.aborted) {
        reply = { ...local, text: en ? 'Gemini didn’t finish that reply. Try a shorter question or ask one thing at a time.' : 'Jawaban Gemini belum selesai. Coba pendekkan pertanyaannya atau kirim satu hal dulu, ya.' }
      }
    } finally {
      pending.current = null
      if (!request.signal.aborted) {
        setTurns(history => history.map(turn => turn.id === id ? { ...turn, reply } : turn))
        setBusy(false)
      }
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const field = event.currentTarget.elements.namedItem('question') as HTMLTextAreaElement
    if (!field.value.trim() || pending.current) return
    void ask(field.value)
    field.value = ''
    field.focus()
  }

  return <aside className={styles.support} aria-label={en ? 'Wasla support' : 'Bantuan Wasla'}>
    <div className={styles.launchers}>
      <button type="button" className={styles.chatLauncher} aria-haspopup="dialog" aria-controls="wasla-support" onClick={() => open('chat')}>
        <NaraAvatar/><span>{en ? 'Ask Nara' : 'Tanya Nara'}</span>
      </button>
    </div>
    <dialog id="wasla-support" ref={dialog} className={styles.dialog} data-mode={mode} aria-labelledby="wasla-support-title" onKeyDown={event => {
      if (event.key === 'Escape' && typeof event.currentTarget.close !== 'function') close()
    }}>
      <div className={styles.header}>
        <span className={styles.headerIcon}>{mode === 'chat' ? <NaraAvatar size={42}/> : <Icon name="team" size={21}/>}</span>
        <div><h2 id="wasla-support-title">{mode === 'chat' ? 'Nara Wasla' : 'WhatsApp Wasla'}</h2>
          <p>{mode === 'chat' ? (geminiStatus === 'active' ? 'Gemini Nano · ' + (en ? 'on device' : 'di perangkat') : en ? 'Wasla’s virtual assistant' : 'Asisten virtual Wasla') : (en ? 'Choose a team contact' : 'Pilih kontak tim Wasla')}</p></div>
        <button type="button" className={styles.close} aria-label={en ? 'Close support' : 'Tutup bantuan'} onClick={close}><Icon name="x"/></button>
      </div>
      {mode === 'chat' ? <>
        <div className={styles.conversation} ref={scroller} tabIndex={0} aria-label={en ? 'Chat messages' : 'Pesan bantuan'}>
          <div className={styles.greeting}>
            <span className={styles.avatar}><NaraAvatar size={30}/></span>
            <p className={styles.answer}>{geminiStatus === 'active'
              ? en ? 'Hi, I’m Nara. What are you working on? I can help with Wasla, everyday tasks, or code.' : 'Halo, aku Nara. Lagi ngerjain apa? Kamu bisa tanya soal Wasla, tugas sehari-hari, atau coding.'
              : en ? 'Hi, I’m Nara. Tell me what you’d like to build, or ask me about Wasla.' : 'Halo, aku Nara. Mau bahas website, aplikasi, atau layanan Wasla? Ceritain aja.'}</p>
          </div>
          {!turns.length && <div className={styles.suggestions}>
            {suggestions.map(item => <button key={item.id} type="button" onClick={() => void ask(item[locale])}><Icon name={item.icon} size={16}/>{item[locale]}</button>)}
            {geminiStatus === 'active' && <button type="button" onClick={() => void ask(en ? 'How do I map an array in JavaScript?' : 'Gimana cara pakai map di JavaScript?')}><Icon name="code" size={16}/>{en ? 'JavaScript help' : 'Bantu coding'}</button>}
          </div>}
          <ol className={styles.log} role="log" aria-label={en ? 'Conversation' : 'Percakapan'} aria-live="polite">
            {turns.map(turn => {
              const recipient = turn.reply?.recipient && contacts.find(person =>
                turn.reply?.recipient === 'jaelani' ? /jaelani/i.test(person.name) : /suroso/i.test(person.name))
              return <li key={turn.id}>
              <p className={styles.question}>{turn.question}</p>
              {turn.reply ? <div className={styles.answer}><AnswerText text={turn.reply.text}/>
                {turn.reply.link && <Link href={localizedPath(turn.reply.link.href, locale)} prefetch={false} onClick={close}>{turn.reply.link.label}<Arrow diagonal/></Link>}
                {recipient ? <a href={recipient.href} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={18}/>{/jaelani/i.test(recipient.name) ? 'WhatsApp Jaelani' : 'WhatsApp Pak Amat'}</a>
                  : turn.reply.contact && <button type="button" onClick={() => open('whatsapp')}><Icon name="team" size={18}/>{en ? 'Choose WhatsApp contact' : 'Pilih kontak WhatsApp'}</button>}
              </div> : <p className={styles.typing} role="status">{en ? 'Nara is replying…' : 'Nara lagi membalas…'}</p>}
            </li>})}
          </ol>
        </div>
        <div className={styles.composer}>
          <form className={styles.form} onSubmit={submit}>
            <textarea name="question" aria-label={en ? 'Your question' : 'Pertanyaan Anda'} placeholder={en ? 'Ask Nara…' : 'Tanya Nara…'} rows={1} maxLength={1600} required autoComplete="off" onKeyDown={event => {
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault()
                event.currentTarget.form?.querySelector<HTMLButtonElement>('button[type="submit"]')?.click()
              }
            }}/>
            <button type="submit" disabled={busy} aria-label={en ? 'Send question' : 'Kirim pertanyaan'}><Icon name="send"/></button>
          </form>
          <div className={styles.composerActions}>
            <button className={styles.handoff} type="button" onClick={() => open('whatsapp')}><Icon name="team" size={16}/>{en ? 'Talk to our team' : 'Hubungi tim Wasla'}</button>
            {geminiStatus === 'error' && <button className={styles.model} type="button" onClick={() => void enableGemini()}>{en ? 'Retry Gemini' : 'Coba lagi Gemini'}</button>}
          </div>
          {geminiStatus === 'initializing' && <div className={styles.modelProgress}>
            <span id="nara-model-progress" role="status">{en ? 'Preparing Gemini' : 'Menyiapkan Gemini'}</span>
            <progress aria-labelledby="nara-model-progress" max={100} value={progress !== null && progress < 100 ? progress : undefined}/>
            {progress !== null && progress < 100 && <span aria-hidden="true">{progress}%</span>}
          </div>}
        </div>
      </> : <div className={styles.contacts}>
        {contacts.map(person => {
          const isJaelani = /jaelani/i.test(person.name)
          const name = !en && !isJaelani ? `Pak Amat (${person.name})` : person.name
          return <a key={person.id} href={person.href} target="_blank" rel="noopener noreferrer" className={styles.person}>
            <span className={styles.personIcon}><Icon name="person"/></span>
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
