'use client'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useRef, useState, useEffect } from 'react'
import type { Navigation, SiteSetting } from '@/shared/content-types'
import { validPublicLink } from '@/shared/validation'
import { Arrow, Icon, type IconName } from './icons'
import { Translation, useLocale } from './locale-provider'
import { localizedPath, withoutLocale } from '@/shared/i18n'

const navigationIcons: Record<string, IconName> = { '/tentang-kami': 'team', '/layanan': 'layers', '/portofolio': 'grid', '/insights': 'article', '/paket-website': 'package', '/e-learning': 'school', '/karier': 'case', '/kontak': 'mail' }

export function NavigationBar({ navigation }: { settings: SiteSetting; navigation: Navigation }) {
  const pathname = usePathname()
  const locale = useLocale()
  const plainPath = withoutLocale(pathname)
  const menu = useRef<HTMLDetailsElement>(null)
  const [scrolled, setScrolled] = useState(false)
  const onHome = plainPath === '/'
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 80)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  const links = navigation.links?.filter(l => l.enabled && validPublicLink(l.href)).sort((a, b) => (a.order || 0) - (b.order || 0)) || []
  for (const link of [{ href: '/e-learning', label: 'E-learning' }, { href: '/karier', label: locale === 'en' ? 'Careers' : 'Karier' }]) {
    if (links.some(item => item.href === link.href)) continue
    const contactPosition = links.findIndex(item => item.href === '/kontak')
    links.splice(contactPosition < 0 ? links.length : contactPosition, 0, { ...link, enabled: true })
  }
  const close = () => { if (menu.current) menu.current.open = false }
  useEffect(() => {
    const reset = () => {
      if (menu.current) menu.current.open = false
      document.getElementById('main')?.removeAttribute('inert')
      document.querySelector('.site-footer')?.removeAttribute('inert')
    }
    reset()
    const resize = () => { if (window.innerWidth >= 992) reset() }
    window.addEventListener('resize', resize, { passive: true })
    return () => { window.removeEventListener('resize', resize); reset() }
  }, [pathname])

  return (
    <Translation><header className={`site-header ${onHome ? 'header-home' : 'header-inner-page'} ${scrolled ? 'header-scrolled' : ''}`}>
      <div className="header-inner wrap">
        <Link className="brand" href="/" onClick={close} aria-label="Wasla Informatika, beranda">
          <Image src="/images/brand/wasla-orbit.webp" alt="" width={50} height={31} preload unoptimized/>
          <span>wasla<span className="brand-sub">informatika</span><span className="brand-period">.</span></span>
        </Link>
        <nav className="desktop-nav" aria-label="Navigasi utama">
          {links.map(l => (
            <Link key={l.id || l.href} href={l.href} aria-current={plainPath.startsWith(l.href) ? 'page' : undefined}>
              <Icon name={navigationIcons[l.href] || 'globe'} size={15}/><span>{l.label}</span>
            </Link>
          ))}
          {!links.some(l => l.href === '/kontak') && <Link href="/kontak"><Icon name="mail" size={15}/>Kontak</Link>}
        </nav>
        <a className="header-language" href={localizedPath(plainPath, locale === 'id' ? 'en' : 'id')} hrefLang={locale === 'id' ? 'en' : 'id'} lang={locale === 'id' ? 'en' : 'id'} aria-label={locale === 'id' ? 'Switch to English' : 'Beralih ke Bahasa Indonesia'} onClick={event => {
          const target = localizedPath(window.location.pathname + window.location.search + window.location.hash, locale === 'id' ? 'en' : 'id')
          event.currentTarget.href = target
        }}>{locale === 'id' ? 'EN' : 'ID'}</a>
        <details
          ref={menu}
          className="mobile-menu"
          onToggle={() => {
            const open = menu.current?.open || false
            document.getElementById('main')?.toggleAttribute('inert', open)
            document.querySelector('.site-footer')?.toggleAttribute('inert', open)
          }}
          onKeyDown={e => {
            if (e.key === 'Escape') {
              close()
              menu.current?.querySelector('summary')?.focus()
            }
            if (e.key === 'Tab' && menu.current?.open) {
              const stops = [...menu.current.querySelectorAll<HTMLElement>('summary, nav a[href]')]
              const first = stops[0]
              const last = stops[stops.length - 1]
              if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus() }
              if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() }
            }
          }}
        >
          <summary aria-label="Buka menu navigasi">
            <span />
            <span />
            <span />
          </summary>
          <nav aria-label="Navigasi mobile">
            <span className="menu-wordmark" aria-hidden="true">wasla<span>informatika</span></span>
            {links.map(l => (
              <Link key={l.id || l.href} onClick={close} href={l.href} aria-current={plainPath.startsWith(l.href) ? 'page' : undefined}>
                <Icon name={navigationIcons[l.href] || 'globe'} size={19}/>{l.label}
              </Link>
            ))}
            {!links.some(link => link.href === '/kontak') && <Link onClick={close} href="/kontak" className="mobile-cta-link">
              Mulai konsultasi <Arrow diagonal />
            </Link>}
          </nav>
        </details>
      </div>
    </header></Translation>
  )
}
