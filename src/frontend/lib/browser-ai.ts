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

type BrowserModel = { name: string; language: Locale; translate: boolean; ready: boolean }

export async function findBrowserModel(locale: Locale): Promise<BrowserModel | null> {
  const { LanguageModel, Translator } = globalThis as BrowserAI
  if (!LanguageModel) return null
  const name = /\bEdg\//.test(navigator.userAgent) ? 'Aion Instruct' : 'Gemini Nano'
  const direct = await LanguageModel.availability(modelOptions(locale)).catch(() => 'unavailable')
  if (direct !== 'unavailable') return { name, language: locale, translate: false, ready: direct === 'available' }
  if (locale === 'en' || !Translator) return null
  const readiness = await Promise.all([
    LanguageModel.availability(modelOptions('en')),
    Translator.availability(toEnglish), Translator.availability(toIndonesian),
  ]).catch(() => ['unavailable'])
  if (readiness.includes('unavailable')) return null
  return { name, language: 'en', translate: true, ready: readiness.every(status => status === 'available') }
}

async function translateProse(text: string, translator: TranslatorSession | undefined, signal: AbortSignal) {
  if (!translator) return text
  const parts = text.split(/(```[\s\S]*?```|`[^`\n]+`)/)
  return (await Promise.all(parts.map((part, index) => index % 2 || !part.trim()
    ? part : translator.translate(part, { signal })))).join('')
}

export async function openBrowserModel(config: BrowserModel, signal: AbortSignal, onProgress: (percent: number) => void) {
  const { LanguageModel, Translator } = globalThis as BrowserAI
  if (!LanguageModel || (config.translate && !Translator)) throw new Error('On-device AI is unavailable in this browser.')
  const progress = config.translate ? [0, 0, 0] : [0]
  const update = (index: number, value: number) => {
    progress[index] = value
    onProgress(Math.floor(progress.reduce((sum, value) => sum + value, 0) / progress.length * 100))
  }
  const monitor = (index: number) => (eventTarget: EventTarget) => {
    eventTarget.addEventListener('downloadprogress', event => {
      const bytes = event as ProgressEvent
      if (bytes.total > 0) update(index, Math.min(1, bytes.loaded / bytes.total))
    })
  }
  const language = config.language === 'id' ? 'Indonesian' : 'English'
  const model = LanguageModel.create({ ...modelOptions(config.language), signal, monitor: monitor(0), initialPrompts: [{ role: 'system', content: `${systemPrompt} Answer in ${language}.` }] })
    .then(session => { update(0, 1); return session })
  const incoming = config.translate && Translator ? Translator.create({ ...toEnglish, signal, monitor: monitor(1) })
    .then(session => { update(1, 1); return session }) : Promise.resolve(undefined)
  const outgoing = config.translate && Translator ? Translator.create({ ...toIndonesian, signal, monitor: monitor(2) })
    .then(session => { update(2, 1); return session }) : Promise.resolve(undefined)
  const [ready, input, output] = await Promise.allSettled([model, incoming, outgoing])
  if (ready.status !== 'fulfilled' || input.status !== 'fulfilled' || output.status !== 'fulfilled') {
    for (const result of [ready, input, output]) if (result.status === 'fulfilled') result.value?.destroy()
    throw new Error('Browser AI initialization failed.')
  }
  return {
    async answer(question: string, history: { question: string; answer: string }[], signal: AbortSignal) {
      const messages = [
        ...history.slice(-3).map(turn => `User: ${turn.question.slice(0, 320)}\nNara: ${turn.answer.slice(0, 500)}`),
        `Latest question: ${question}`,
      ]
      const prompt = await translateProse(messages.join('\n\n'), input.value, signal)
      const reply = (await ready.value.prompt(prompt, { signal })).trim()
      if (!reply) throw new Error('The model returned an empty reply.')
      return translateProse(reply.slice(0, 3800), output.value, signal)
    },
    destroy() {
      ready.value.destroy()
      input.value?.destroy()
      output.value?.destroy()
    },
  }
}

export type BrowserModelConfig = NonNullable<Awaited<ReturnType<typeof findBrowserModel>>>
export type BrowserModelSession = Awaited<ReturnType<typeof openBrowserModel>>
