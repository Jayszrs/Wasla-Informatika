'use client'

import { useEffect, useMemo, useState } from 'react'
import { usePathname } from 'next/navigation'
import { localizedPath, withoutLocale } from '@/shared/i18n'
import { Icon } from './icons'
import { useLocale } from './locale-provider'

const origin = 'https://wasla.my.id'
const preferenceKey = 'wasla-language'
const languages = 'af ak am ar as ay az be bg bho bm bn bs ca ceb ckb co cs cy da de doi dv ee el en eo es et eu fa fi fil fr fy ga gd gl gn gom gu ha haw he hi hmn hr ht hu hy id ig is it ja jv ka kk km kn ko kri ku ky la lb lg ln lo lt lus lv mai mg mi mk ml mn mr ms mt my ne nl no nso ny om or pa pl ps pt qu ro ru rw sa sd si sk sl sm sn so sq sr st su sv sw ta te tg th ti tk tr ts tt ug uk ur uz vi xh yi yo zh-CN zh-TW zu'.split(' ')

function browserLanguage(tag: string) {
  if (/^zh/i.test(tag)) return /hant|tw|hk|mo/i.test(tag) ? 'zh-TW' : 'zh-CN'
  const code = tag.toLowerCase().split('-')[0]
  return code === 'iw' ? 'he' : code === 'in' ? 'id' : code === 'tl' ? 'fil' : code
}

function regionalLanguage(country: string | null) {
  if (!country || !/^[A-Z]{2}$/.test(country)) return ''
  return browserLanguage(new Intl.Locale(`und-${country}`).maximize().baseName)
}

function destination(path: string, language: string) {
  const target = new URL(origin + localizedPath(path, language === 'en' ? 'en' : 'id'))
  for (const key of [...target.searchParams.keys()]) {
    if (key.startsWith('_x_tr_')) target.searchParams.delete(key)
  }
  if (language === 'en' || language === 'id') return target.href
  const translation = new URL('https://translate.google.com/translate')
  translation.search = new URLSearchParams({ sl: 'id', tl: language, u: target.href }).toString()
  return translation.href
}

function storedLanguage() {
  try { return localStorage.getItem(preferenceKey) } catch { return null }
}

export function LanguageMenu({ country }: { country: string | null }) {
  const locale = useLocale()
  const path = usePathname()
  const plainPath = withoutLocale(path)
  const [selection, setSelection] = useState<string>(locale)
  const en = locale === 'en'
  const options = useMemo(() => {
    const display = new Intl.DisplayNames([locale], { type: 'language' })
    return languages.map(code => ({ code, name: display.of(code) ?? code })).sort((a, b) => a.name.localeCompare(b.name, locale))
  }, [locale])

  useEffect(() => {
    if (location.origin !== origin || plainPath !== '/' || locale !== 'id' || location.hash || storedLanguage()) return
    const primary = browserLanguage(navigator.language)
    const preferred = primary !== 'en' && primary !== 'id' && languages.includes(primary) ? primary : regionalLanguage(country)
    if (preferred === 'id' || preferred === 'en' || !languages.includes(preferred)) return
    try {
      if (sessionStorage.getItem(preferenceKey)) return
      sessionStorage.setItem(preferenceKey, preferred)
    } catch { return }
    location.replace(destination('/', preferred))
  }, [country, plainPath, locale])

  function selectLanguage(language: string) {
    try { localStorage.setItem(preferenceKey, language) } catch { /* Navigation remains available. */ }
    const current = location.pathname + location.search + location.hash
    const native = language === 'en' || language === 'id'
    location.assign(native && !location.hostname.endsWith('.translate.goog') ? localizedPath(current, language) : destination(current, language))
  }

  return <details className="language-menu notranslate" translate="no" onKeyDown={event => {
    if (event.key === 'Escape' && event.currentTarget.open) {
      event.currentTarget.open = false
      event.currentTarget.querySelector('summary')?.focus()
    }
  }}>
    <summary aria-label={en ? 'Choose language' : 'Pilih bahasa'}><Icon name="globe" size={19}/><span>{locale.toUpperCase()}</span></summary>
    <form className="language-panel" onSubmit={event => { event.preventDefault(); selectLanguage(selection) }}>
      <label htmlFor="site-language">{en ? 'Website language' : 'Bahasa website'}</label>
      <select id="site-language" value={selection} onChange={event => setSelection(event.target.value)}>{options.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}</select>
      <button type="submit">{en ? 'Apply language' : 'Gunakan bahasa'}</button>
      <small>{en ? 'Other languages are provided by Google Translate.' : 'Bahasa lain diterjemahkan oleh Google Translate.'}</small>
    </form>
  </details>
}
