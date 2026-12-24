export type SocialPlatform = 'instagram' | 'facebook' | 'tiktok'

const hostnames: Record<string, SocialPlatform> = {
  'instagram.com': 'instagram',
  'facebook.com': 'facebook',
  'm.facebook.com': 'facebook',
  'tiktok.com': 'tiktok',
  'vm.tiktok.com': 'tiktok',
  'vt.tiktok.com': 'tiktok',
}

export function parseSocialLink(value: string) {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return
    const host = url.hostname.replace(/^www\./, '')
    const platform = Object.hasOwn(hostnames, host) ? hostnames[host] : undefined
    if (platform) return { platform, host, url }
  } catch { /* Leave incomplete or invalid URLs out of the gallery. */ }
}

export function parseSocialPost(value: string) {
  const social = parseSocialLink(value)
  if (!social) return
  const { platform, url, host } = social
  const pathname = url.pathname.replace(/\/$/, '')
  switch (platform) {
    case 'instagram':
      if (/^\/(?:[\w.]+\/)?(?:p|reel|reels|tv)\/[\w-]+$/.test(pathname)) return social
      break
    case 'facebook':
      if (/^\/(?:[^/]+\/posts\/[\w-]+|groups\/[^/]+\/posts\/\d+|(?:reel|videos)\/\d+|[^/]+\/videos\/\d+|share\/(?:[prv]\/)?[\w-]+)$/.test(pathname)) return social
      if (/^\/(?:permalink|story)\.php$/.test(pathname) && url.searchParams.get('story_fbid') && url.searchParams.get('id')) return social
      if (/^\/photo(?:\.php)?$/.test(pathname) && /^\d+$/.test(url.searchParams.get('fbid') ?? '')) return social
      if (pathname === '/watch' && /^\d+$/.test(url.searchParams.get('v') ?? '')) return social
      break
    case 'tiktok':
      if (/^\/@[\w.-]+\/(?:video|photo)\/\d+$/.test(pathname)) return social
      if (host === 'tiktok.com' && /^\/t\/[\w-]+$/.test(pathname)) return social
      if (host !== 'tiktok.com' && /^\/[\w-]+$/.test(pathname)) return social
  }
}
