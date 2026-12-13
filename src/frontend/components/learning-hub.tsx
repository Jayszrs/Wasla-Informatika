'use client'

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from 'react'
import { courses, type CourseId } from '@/shared/learning'
import type { Locale } from '@/shared/i18n'
import { CharacterIcon } from './character-icon'
import { Arrow, Icon } from './icons'
import { downloadCertificate } from './learning-certificate'
import styles from './learning-hub.module.css'

type CourseProgress = { passed: number[]; completedAt?: string }
type Progress = Partial<Record<CourseId, CourseProgress>>

const progressKey = 'wasla-learning-v1'
let temporaryProgress: string | null = null

function getProgress() {
  if (temporaryProgress !== null) return temporaryProgress
  try { return localStorage.getItem(progressKey) || '{}' } catch { return '{}' }
}

function subscribe(update: () => void) {
  window.addEventListener(progressKey, update)
  window.addEventListener('storage', update)
  return () => {
    window.removeEventListener(progressKey, update)
    window.removeEventListener('storage', update)
  }
}

function readProgress(snapshot: string): Progress {
  try {
    const raw = JSON.parse(snapshot) as Progress | null
    const progress: Progress = {}
    for (const course of courses) {
      const entry = raw?.[course.id]
      if (!Array.isArray(entry?.passed)) continue
      const passed = [...new Set(entry.passed.filter(index => Number.isInteger(index) && index >= 0 && index < course.content.id.lessons.length))]
      const completedAt = typeof entry.completedAt === 'string' && Number.isFinite(Date.parse(entry.completedAt)) ? entry.completedAt : undefined
      progress[course.id] = { passed, completedAt }
    }
    return progress
  } catch { return {} }
}

function markPassed(id: CourseId, index: number, total: number) {
  const progress = readProgress(getProgress())
  const entry = progress[id] ?? { passed: [] }
  if (entry.passed.includes(index)) return
  const passed = [...entry.passed, index]
  progress[id] = { passed, completedAt: passed.length === total ? new Date().toISOString() : undefined }
  const snapshot = JSON.stringify(progress)
  try {
    localStorage.setItem(progressKey, snapshot)
    temporaryProgress = null
  } catch { temporaryProgress = snapshot }
  window.dispatchEvent(new Event(progressKey))
}

function firstIncomplete(id: CourseId) {
  const done = readProgress(getProgress())[id]?.passed ?? []
  const index = courses.find(item => item.id === id)?.content.id.lessons.findIndex((_, number) => !done.includes(number)) ?? 0
  return Math.max(0, index)
}

export function LearningHub({ locale }: { locale: Locale }) {
  const en = locale === 'en'
  const [selected, setSelected] = useState<CourseId>('coding')
  const [lessonIndex, setLessonIndex] = useState(0)
  const [navigation, setNavigation] = useState(0)
  const courseHeading = useRef<HTMLHeadingElement>(null)
  const lessonHeading = useRef<HTMLHeadingElement>(null)
  const focusTarget = useRef<'course' | 'lesson' | null>(null)
  const snapshot = useSyncExternalStore(subscribe, getProgress, () => '{}')
  const progress = readProgress(snapshot)
  const course = courses.find(item => item.id === selected) ?? courses[0]
  const content = course.content[locale]
  const passed = progress[course.id]?.passed ?? []
  const completedAt = progress[course.id]?.completedAt

  useEffect(() => {
    const syncHash = () => {
      const id = location.hash.replace('#kelas-', '')
      const match = courses.find(item => item.id === id)
      if (!match) return
      setSelected(match.id)
      setLessonIndex(firstIncomplete(match.id))
      focusTarget.current = 'course'
      setNavigation(count => count + 1)
    }
    const initial = requestAnimationFrame(syncHash)
    window.addEventListener('hashchange', syncHash)
    return () => { cancelAnimationFrame(initial); window.removeEventListener('hashchange', syncHash) }
  }, [])

  useEffect(() => {
    if (!focusTarget.current) return
    const element = focusTarget.current === 'course' ? courseHeading.current : lessonHeading.current
    focusTarget.current = null
    element?.focus({ preventScroll: true })
    element?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [navigation])

  function openLesson(index: number) {
    focusTarget.current = 'lesson'
    setLessonIndex(index)
    setNavigation(count => count + 1)
  }

  return <>
    <section className={`wrap ${styles.catalog}`} id="pilih-kelas" aria-labelledby="learning-catalog">
      <h2 id="learning-catalog">{en ? 'Choose your first class' : 'Pilih kelas pertamamu'}</h2>
      <ul className={styles.courses}>{courses.map(item => {
        const label = item.content[locale]
        const done = progress[item.id]?.passed.length ?? 0
        return <li key={item.id} data-course={item.id}>
          <CharacterIcon subject={item.art} className={styles.courseArt} motion/>
          <h3>{label.title}</h3><p>{label.summary}</p>
          <span className={styles.courseProgress}>{done}/{label.lessons.length} {en ? 'lessons passed' : 'modul lulus'}</span>
          <a className={styles.courseLink} href={`#kelas-${item.id}`} onClick={event => {
            event.preventDefault()
            if (location.hash !== `#kelas-${item.id}`) history.pushState(null, '', `#kelas-${item.id}`)
            focusTarget.current = 'course'
            setSelected(item.id)
            setLessonIndex(firstIncomplete(item.id))
            setNavigation(count => count + 1)
          }}>{done === label.lessons.length ? (en ? 'Open class' : 'Buka kelas') : done ? (en ? 'Continue class' : 'Lanjutkan kelas') : (en ? 'Start class' : 'Mulai kelas')}<Arrow diagonal/></a>
        </li>
      })}</ul>
    </section>

    <section className={`wrap ${styles.workspace}`} id={`kelas-${course.id}`} aria-labelledby="course-title">
      <div className={styles.workspaceIntro}>
        <CharacterIcon className={styles.workspaceIcon} subject={course.art}/>
        <div><h2 tabIndex={-1} ref={courseHeading} id="course-title">{content.title}</h2><p>{content.summary}</p></div>
      </div>
      <div className={styles.studyLayout}>
        <nav className={styles.lessons} aria-label={en ? 'Class lessons' : 'Modul kelas'}>
          <h3>{en ? 'Lessons' : 'Modul belajar'}</h3>
          <ol>{content.lessons.map((lesson, index) => <li key={lesson.title}>
            <button type="button" onClick={() => openLesson(index)} aria-current={lessonIndex === index ? 'step' : undefined}>
              <span className={styles.lessonNumber}>{index + 1}</span><span>{lesson.title}</span>
              {passed.includes(index) && <span className={styles.passedMark} aria-label={en ? 'Passed' : 'Lulus'}><svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><path d="m3 8 4 4 6-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></span>}
            </button>
          </li>)}</ol>
          <label className={styles.progressLabel}>{en ? 'Class progress' : 'Progres kelas'} <span>{passed.length}/{content.lessons.length}</span><progress value={passed.length} max={content.lessons.length}/></label>
        </nav>
        <LessonView key={`${course.id}-${lessonIndex}`} lesson={content.lessons[lessonIndex]} innerRef={lessonHeading} en={en} passed={passed.includes(lessonIndex)}
          onPassed={() => markPassed(course.id, lessonIndex, content.lessons.length)}
          certificateReady={passed.length === content.lessons.length && !!completedAt}
          onNext={lessonIndex < content.lessons.length - 1 ? () => openLesson(lessonIndex + 1) : undefined}/>
      </div>
      {passed.length === content.lessons.length && completedAt && <CertificateForm key={course.id} locale={locale} title={content.title} slug={course.id} completedAt={completedAt}/>}
      <p className={styles.reference}>{en ? 'Further reading' : 'Bacaan lanjutan'} <a href={course.reference.url} target="_blank" rel="noreferrer">{course.reference.name}<Arrow diagonal/></a></p>
    </section>
  </>
}

function LessonView({ lesson, innerRef, en, passed, onPassed, onNext, certificateReady }: {
  lesson: typeof courses[number]['content']['id']['lessons'][number]; innerRef: React.RefObject<HTMLHeadingElement | null>; en: boolean; passed: boolean; onPassed: () => void; onNext?: () => void; certificateReady: boolean
}) {
  const [choice, setChoice] = useState<number | null>(null)
  const [result, setResult] = useState<'right' | 'wrong' | null>(null)
  const completed = passed || result === 'right'
  return <article className={styles.lesson}>
    <h3 ref={innerRef} tabIndex={-1}>{lesson.title}</h3>
    <p>{lesson.theory}</p>
    {lesson.example && <pre tabIndex={0} aria-label={en ? 'Code example' : 'Contoh kode'}><code>{lesson.example}</code></pre>}
    <div className={styles.practice}><h4>{en ? 'Try it yourself' : 'Coba sendiri'}</h4><p>{lesson.practice}</p></div>
    <form onSubmit={event => {
      event.preventDefault()
      if (choice === null || completed) return
      const correct = choice === lesson.answer
      setResult(correct ? 'right' : 'wrong')
      if (correct) onPassed()
    }}>
      <h4>{en ? 'Lesson quiz' : 'Kuis modul'}</h4>
      <fieldset disabled={completed}>
        <legend>{lesson.question}</legend>
        {lesson.options.map((option, index) => <label key={option} data-correct={completed && index === lesson.answer}>
          <input type="radio" name="answer" value={index} checked={completed ? index === lesson.answer : choice === index} onChange={() => { setChoice(index); setResult(null) }}/><span>{option}</span>
        </label>)}
      </fieldset>
      <div className={styles.feedback} role="status">
        {completed && <p><strong>{en ? 'Lesson passed.' : 'Modul lulus.'}</strong> {lesson.explanation}</p>}
        {!completed && result === 'wrong' && <p data-error>{en ? 'That answer isn’t correct yet. Review the lesson and try again.' : 'Jawabannya belum tepat. Baca kembali materi dan coba lagi.'}</p>}
      </div>
      {!completed && <button className={styles.primary} type="submit" disabled={choice === null}>{en ? 'Check answer' : 'Periksa jawaban'}<Arrow/></button>}
      {completed && onNext && <button className={styles.primary} type="button" onClick={onNext}>{en ? 'Next lesson' : 'Modul berikutnya'}<Arrow/></button>}
      {completed && !onNext && certificateReady && <a className={styles.primary} href="#sertifikat">{en ? 'View certificate' : 'Lihat sertifikat'}<Arrow/></a>}
    </form>
  </article>
}

function CertificateForm({ locale, title, slug, completedAt }: { locale: Locale; title: string; slug: CourseId; completedAt: string }) {
  const en = locale === 'en'
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim() || busy) return
    setBusy(true)
    setError('')
    try { await downloadCertificate({ name: name.trim(), course: title, slug, completedAt, locale }) }
    catch { setError(en ? 'The certificate could not be created. Try downloading it again.' : 'Sertifikat belum bisa dibuat. Coba unduh lagi.') }
    finally { setBusy(false) }
  }

  return <section className={styles.certificate} id="sertifikat" aria-labelledby="certificate-title">
    <CharacterIcon className={styles.certificateArt} subject="certificate" motion/>
    <div><h3 id="certificate-title">{en ? 'Your completion certificate' : 'Sertifikat penyelesaianmu'}</h3>
      <p>{en ? 'You passed every quiz. Enter the name you want printed on the Wasla self-study certificate.' : 'Kamu lulus semua kuis. Masukkan nama yang ingin dicetak pada sertifikat belajar mandiri Wasla.'}</p>
      <form onSubmit={submit}>
        <label>{en ? 'Name on certificate' : 'Nama pada sertifikat'}<input type="text" value={name} onChange={event => setName(event.target.value)} maxLength={90} autoComplete="name" required/></label>
        <button className={styles.primary} type="submit" disabled={busy || !name.trim()}>{busy ? (en ? 'Preparing…' : 'Menyiapkan…') : (en ? 'Download certificate' : 'Unduh sertifikat')}<Icon name="article" size={18}/></button>
        {error && <p role="alert">{error}</p>}
      </form>
    </div>
  </section>
}
