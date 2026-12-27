import type { Locale } from '@/shared/i18n'

type Availability = 'available' | 'downloadable' | 'downloading' | 'unavailable'
type DownloadOptions = { signal: AbortSignal; monitor?: (monitor: EventTarget) => void }
type TranslatorOptions = { sourceLanguage: string; targetLanguage: string }
type TranslatorSession = { translate: (text: string, options: { signal: AbortSignal }) => Promise<string>; destroy: () => void }
type ModelSession = { prompt: (text: string, options: { signal: AbortSignal }) => Promise<string>; destroy: () => void }

function modelOptions(language: Locale) {
  const text = [{ type: 'text', languages: [language] }] as const
  return { expectedInputs: text, expectedOutputs: text }
}
const toEnglish = { sourceLanguage: 'id', targetLanguage: 'en' }
const toIndonesian = { sourceLanguage: 'en', targetLanguage: 'id' }

type BrowserAI = typeof globalThis & {
  LanguageModel?: {
    availability: (options: ReturnType<typeof modelOptions>) => Promise<Availability>
    create: (options: ReturnType<typeof modelOptions> & DownloadOptions & { initialPrompts: { role: 'system'; content: string }[] }) => Promise<ModelSession>
  }
  Translator?: {
    availability: (options: TranslatorOptions) => Promise<Availability>
    create: (options: TranslatorOptions & DownloadOptions) => Promise<TranslatorSession>
  }
}

const systemPrompt = [
  'You are Nara, the Wasla Informatika virtual assistant. Be approachable and practical. Use short paragraphs and one clear example where useful.',
  'Help with everyday planning, writing, study, and ordinary programming. If code helps, put it inside fenced code blocks and explain how to use it. Do not assume that you ran code or accessed the web.',
  'Use the previous conversation to resolve references. If a detail matters and is missing, ask one clear question. Do not invent Wasla prices, deadlines, clients, contact details, or guarantees. Refer specific business decisions to the Wasla team.',
  'Stay age-appropriate. Decline requests for exploitation, intrusion, cryptanalysis, weaponization, dangerous biological engineering, or harm. Ordinary coding and defensive software guidance are fine. Avoid presenting regulated advice as professional advice.',
].join(' ')

type BrowserModel = {
  name: string
  language: Locale
  availability: Availability
  translators?: [Availability, Availability]
  ready: boolean
}

export type BrowserModelProgress = { phase: 'model' | 'language' | 'starting'; percent?: number }

export async function findBrowserModel(locale: Locale): Promise<BrowserModel | null> {
  const { LanguageModel, Translator } = globalThis as BrowserAI
  if (!LanguageModel) return null
  const name = /\bEdg\//.test(navigator.userAgent) ? 'Aion Instruct' : 'Gemini Nano'
  const direct = await LanguageModel.availability(modelOptions(locale)).catch(() => 'unavailable' as const)
  const native = direct === 'unavailable' ? null : { name, language: locale, availability: direct, ready: direct === 'available' }
  if (native?.ready || locale === 'en' || !Translator) return native
  const [english, input, output] = await Promise.all([
    LanguageModel.availability(modelOptions('en')),
    Translator.availability(toEnglish), Translator.availability(toIndonesian),
  ]).catch(() => ['unavailable', 'unavailable', 'unavailable'] as const)
  if (english === 'unavailable' || input === 'unavailable' || output === 'unavailable') return native
  const ready = english === 'available' && input === 'available' && output === 'available'
  if (native && !ready) return native
  return { name, language: 'en', availability: english, translators: [input, output], ready }
}

async function translateProse(text: string, translator: TranslatorSession | undefined, signal: AbortSignal) {
  if (!translator) return text
  const parts = text.split(/(```[\s\S]*?```|`[^`\n]+`)/)
  return (await Promise.all(parts.map((part, index) => index % 2 || !part.trim()
    ? part : translator.translate(part, { signal })))).join('')
}

export async function openBrowserModel(config: BrowserModel, signal: AbortSignal, onProgress: (progress: BrowserModelProgress) => void) {
  const { LanguageModel, Translator } = globalThis as BrowserAI
  if (!LanguageModel || (config.translators && !Translator)) throw new Error('On-device AI is unavailable in this browser.')
  const setup = new AbortController()
  const setupSignal = AbortSignal.any([signal, setup.signal])
  const progress: (number | null)[] = [config.availability, ...(config.translators ?? [])].map(status => status === 'available' ? 1 : null)
  const report = () => {
    const [main, ...translators] = progress
    if (main !== 1) return onProgress({ phase: 'model', percent: main === null ? undefined : Math.floor(main * 100) })
    if (translators.some(value => value !== 1)) return onProgress({ phase: 'language' })
    onProgress({ phase: 'starting' })
  }
  const update = (index: number, value: number) => {
    if (setupSignal.aborted) return
    progress[index] = Math.max(progress[index] ?? 0, value)
    report()
  }
  const monitor = (index: number) => (eventTarget: EventTarget) => {
    eventTarget.addEventListener('downloadprogress', event => {
      const bytes = event as ProgressEvent
      if (bytes.total > 0) update(index, Math.min(1, bytes.loaded / bytes.total))
    })
  }
  const sessions = new Set<ModelSession | TranslatorSession>()
  const remember = async <Session extends ModelSession | TranslatorSession>(create: () => Promise<Session>, index: number) => {
    const session = await create()
    if (setupSignal.aborted) {
      session.destroy()
      setupSignal.throwIfAborted()
    }
    sessions.add(session)
    update(index, 1)
    return session
  }
  const destroy = () => {
    for (const session of sessions) session.destroy()
    sessions.clear()
  }
  setupSignal.addEventListener('abort', destroy, { once: true })
  report()
  try {
    const language = config.language === 'id' ? 'Indonesian' : 'English'
    const model = remember(() => LanguageModel.create({ ...modelOptions(config.language), signal: setupSignal, monitor: monitor(0), initialPrompts: [{ role: 'system', content: `${systemPrompt} Answer in ${language}.` }] }), 0)
    const incoming = config.translators && Translator ? remember(() => Translator.create({ ...toEnglish, signal: setupSignal, monitor: monitor(1) }), 1) : undefined
    const outgoing = config.translators && Translator ? remember(() => Translator.create({ ...toIndonesian, signal: setupSignal, monitor: monitor(2) }), 2) : undefined
    const [ready, input, output] = await Promise.all([model, incoming, outgoing])
    setupSignal.throwIfAborted()
    return {
      async answer(question: string, history: { question: string; answer: string }[], signal: AbortSignal) {
        const messages = [
          ...history.slice(-3).map(turn => `User: ${turn.question.slice(0, 320)}\nNara: ${turn.answer.slice(0, 500)}`),
          `Latest question: ${question}`,
        ]
        const prompt = await translateProse(messages.join('\n\n'), input, signal)
        const reply = (await ready.prompt(prompt, { signal })).trim()
        if (!reply) throw new Error('The model returned an empty reply.')
        return translateProse(reply.slice(0, 3800), output, signal)
      },
      destroy: () => setup.abort(),
    }
  } catch (error) {
    setup.abort()
    throw error
  }
}

export type BrowserModelConfig = NonNullable<Awaited<ReturnType<typeof findBrowserModel>>>
export type BrowserModelSession = Awaited<ReturnType<typeof openBrowserModel>>
