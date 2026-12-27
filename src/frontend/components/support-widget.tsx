'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { localizedPath } from '@/shared/i18n'
import type { ContactPerson } from '@/shared/contacts'
import { Arrow, Icon } from './icons'
import { useLocale } from './locale-provider'
import { naraReply, type NaraReply, type SupportPlan } from './nara-replies'
import { findBrowserModel, openBrowserModel, type BrowserModelConfig, type BrowserModelProgress, type BrowserModelSession } from '@/frontend/lib/browser-ai'
import styles from './support-widget.module.css'

const suggestions = [
  { id: 'Saya ingin konsultasi', en: 'Book a consultation', icon: 'chat' },
  { id: 'Berapa harga website?', en: 'How much does a website cost?', icon: 'package' },
  { id: 'Berapa harga undangan digital?', en: 'How much is a digital invitation?', icon: 'globe' },
  { id: 'Lihat contoh project', en: 'Show me your portfolio', icon: 'layers' },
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
type ModelStatus = 'idle' | 'unavailable' | 'available' | 'initializing' | 'active' | 'error'
const modelPreference = 'wasla-nara-device-ai'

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
  const [modelStatus, setModelStatus] = useState<ModelStatus>('idle')
  const [modelConfig, setModelConfig] = useState<BrowserModelConfig | null>(null)
  const [progress, setProgress] = useState<BrowserModelProgress | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const serial = useRef(0)
  const pending = useRef<AbortController | null>(null)
  const loadingModel = useRef<AbortController | null>(null)
  const model = useRef<BrowserModelSession | null>(null)
  const modelDetection = useRef<ReturnType<typeof findBrowserModel> | null>(null)
  const mounted = useRef(false)
  const trigger = useRef<HTMLElement | null>(null)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      pending.current?.abort()
      loadingModel.current?.abort()
      model.current?.destroy()
      loadingModel.current = null
      model.current = null
    }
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
    if (next === 'chat' && modelStatus === 'idle') void prepareModel()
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

  const enableModel = useCallback(async (config: BrowserModelConfig) => {
    if (loadingModel.current || model.current) return
    const request = new AbortController()
    loadingModel.current = request
    setModelStatus('initializing')
    setProgress(null)
    const timeout = window.setTimeout(() => {
      if (loadingModel.current !== request) return
      request.abort()
      loadingModel.current = null
      setModelStatus('error')
    }, config.ready ? 20_000 : 180_000)
    try {
      const connection = await openBrowserModel(config, request.signal, value => {
        if (!request.signal.aborted) setProgress(current => current?.phase === value.phase && current.percent === value.percent ? current : value)
      })
      if (request.signal.aborted) { connection.destroy(); return }
      model.current = connection
      setModelConfig({ ...config, ready: true, availability: 'available', translators: config.translators && ['available', 'available'] })
      setModelStatus('active')
      try { localStorage.setItem(modelPreference, 'ready') } catch { /* Storage can be disabled. */ }
    } catch {
      if (!request.signal.aborted) setModelStatus('error')
    } finally {
      window.clearTimeout(timeout)
      if (loadingModel.current === request) loadingModel.current = null
    }
  }, [])

  const prepareModel = useCallback(async (readyOnly = false) => {
    const detection = modelDetection.current ??= findBrowserModel(locale).catch(() => null)
    const config = await detection
    if (modelDetection.current === detection) modelDetection.current = null
    if (!mounted.current || model.current || loadingModel.current || (readyOnly && !config?.ready)) return
    setModelConfig(config)
    setModelStatus(config ? 'available' : 'unavailable')
    if (config?.ready) void enableModel(config)
  }, [enableModel, locale])

  useEffect(() => {
    const warm = window.setTimeout(() => {
      try {
        if (document.visibilityState === 'visible' && localStorage.getItem(modelPreference) === 'ready') void prepareModel(true)
      } catch { /* Storage can be disabled. */ }
    }, 1200)
    return () => window.clearTimeout(warm)
  }, [prepareModel])

  function cancelModel() {
    loadingModel.current?.abort()
    loadingModel.current = null
    setModelStatus('available')
  }

  async function ask(value: string) {
    const question = value.trim().slice(0, 1600)
    if (!question || pending.current) return
    const id = ++serial.current
    const local = naraReply(question, locale, promoActive, plans, turns.at(-1)?.reply)
    const aboutWasla = Boolean(local.intent || local.plan || local.link || !local.contact || /\bwasla\b/i.test(question))
    const browserModel = model.current
    if (!browserModel || aboutWasla) {
      setTurns(history => [...history.slice(-11), { id, question, reply: local }])
      return
    }
    const request = new AbortController()
    pending.current = request
    setTurns(history => [...history.slice(-11), { id, question }])
    setBusy(true)
    let reply = local
    try {
      const history = turns.flatMap(turn => turn.reply ? [{ question: turn.question, answer: turn.reply.text }] : [])
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(18_000)])
      reply = { text: await browserModel.answer(question, history, signal) }
    } catch {
      if (!request.signal.aborted) reply = { ...local, text: en ? 'The on-device model couldn’t finish the reply. Try a shorter question.' : 'AI perangkat belum bisa menyelesaikan jawaban. Coba kirim pertanyaan yang lebih singkat.' }
    } finally {
      if (pending.current === request) pending.current = null
      if (!request.signal.aborted) {
        setTurns(history => history.map(turn => turn.id === id ? { ...turn, reply } : turn))
        setBusy(false)
      }
    }
  }

  function resetChat() {
    pending.current?.abort()
    pending.current = null
    setBusy(false)
    setTurns([])
    if (model.current && modelConfig) {
      model.current.destroy()
      model.current = null
      void enableModel(modelConfig)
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

  const progressLabel = progress?.phase === 'model' ? (en ? 'Downloading AI model' : 'Mengunduh model AI')
    : progress?.phase === 'language' ? (en ? 'Preparing translation' : 'Menyiapkan penerjemah')
    : (en ? 'Starting on-device AI' : 'Membuka AI perangkat')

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
          <p>{mode === 'chat' ? (modelStatus === 'active' && modelConfig ? `${modelConfig.name} · ${en ? 'on device' : 'di perangkat'}` : en ? 'Wasla’s virtual assistant' : 'Asisten virtual Wasla') : (en ? 'Choose a team contact' : 'Pilih kontak tim Wasla')}</p></div>
        <button type="button" className={styles.close} aria-label={en ? 'Close support' : 'Tutup bantuan'} onClick={close}><Icon name="x"/></button>
      </div>
      {mode === 'chat' ? <>
        <div className={styles.conversation} ref={scroller} tabIndex={0} aria-label={en ? 'Chat messages' : 'Pesan bantuan'}>
          <div className={styles.greeting}>
            <span className={styles.avatar}><NaraAvatar size={30}/></span>
            <p className={styles.answer}>{modelStatus === 'active'
              ? en ? 'Hi, I’m Nara. What are you working on? I can help with Wasla, everyday tasks, or code.' : 'Halo, aku Nara. Lagi ngerjain apa? Kamu bisa tanya soal Wasla, tugas sehari-hari, atau coding.'
              : en ? 'Hi, I’m Nara. Tell me what you’d like to build, or ask me about Wasla.' : 'Halo, aku Nara. Mau bahas website, aplikasi, atau layanan Wasla? Ceritain aja.'}</p>
          </div>
          {!turns.length && <div className={styles.suggestions}>
            {suggestions.map(item => <button key={item.id} type="button" onClick={() => void ask(item[locale])}><Icon name={item.icon} size={16}/>{item[locale]}</button>)}
            {modelStatus === 'active' && <button type="button" onClick={() => void ask(en ? 'How do I map an array in JavaScript?' : 'Gimana cara pakai map di JavaScript?')}><Icon name="code" size={16}/>{en ? 'JavaScript help' : 'Bantu coding'}</button>}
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
            {!!turns.length && <button className={styles.model} type="button" onClick={resetChat}>{en ? 'New chat' : 'Chat baru'}</button>}
          </div>
          {modelConfig && (modelStatus === 'available' || modelStatus === 'error') && <div className={styles.modelSetup}>
            <button className={styles.model} type="button" onClick={() => void enableModel(modelConfig)}>{modelStatus === 'error' ? (en ? 'Retry device AI' : 'Coba lagi AI perangkat') : (en ? 'Enable on-device AI' : 'Aktifkan AI perangkat')}</button>
            <span>{modelStatus === 'error'
              ? (en ? 'The browser couldn’t start the model. Nara can still answer Wasla questions.' : 'Browser belum bisa membuka model. Nara tetap bisa jawab soal Wasla.')
              : (en ? 'The first setup may require a browser download.' : 'Browser mungkin perlu mengunduh model saat pertama kali dipakai.')}</span>
          </div>}
          {modelStatus === 'initializing' && <div className={styles.modelProgress}>
            <div className={styles.modelProgressCopy}>
              <span id="nara-model-progress" role="status">{progressLabel}</span>
              {progress?.percent !== undefined && <div className={styles.progressValue}>
                <progress aria-labelledby="nara-model-progress" max={100} value={progress.percent}/><span aria-hidden="true">{progress.percent}%</span>
              </div>}
              <small>{en ? 'You can keep asking about Wasla.' : 'Kamu tetap bisa tanya soal Wasla.'}</small>
            </div>
            <button className={styles.model} type="button" onClick={cancelModel}>{en ? 'Cancel' : 'Batal'}</button>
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
