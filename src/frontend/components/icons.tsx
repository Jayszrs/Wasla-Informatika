export function Arrow({ diagonal = false, className = '' }: { diagonal?: boolean; className?: string }) {
  return <svg className={className} width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={diagonal ? 'M5 19 19 5M5 5h14v14' : 'M4 12h15m-6-6 6 6-6 6'} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
}
export function Plus() { return <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M12 4v16" stroke="currentColor" strokeWidth="1.5" fill="none" /></svg> }

export function LinkedInIcon() {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5"/><circle cx="7.5" cy="8" r="1" fill="currentColor"/><path d="M7.5 11v6M11.5 17v-6m0 2.5c0-3.5 5-3.5 5 0V17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
}

const symbols = {
  team: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.9M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm4-4a4 4 0 0 1 0 8',
  layers: 'm12 2 10 5-10 5L2 7l10-5Zm10 10-10 5-10-5m20 5-10 5-10-5',
  grid: 'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  article: 'M5 3h10l4 4v14H5zM14 3v5h5M8 12h8m-8 4h8',
  package: 'm12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  chat: 'M19 16a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3H5a3 3 0 0 0-3 3v7a3 3 0 0 0 3 3h3v5l6-5zM7 9h10m-10 3h7',
  send: 'm22 2-7 20-4-9-9-4 20-7ZM11 13 22 2',
  case: 'M3 7h18v14H3zM8 7V3h8v4m-13 6h18m-11-1v3h4v-3',
  code: 'm8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18',
  ledger: 'M5 3h14v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm2 0v18m4-13h4m-4 4h4m-4 4h4',
  tools: 'm11 6 7 7m-4-10 7 7-3 3-7-7zM13 11l-9 9H2v-2l9-9',
  school: 'm2 9 10-5 10 5-10 5-10-5Zm4 2v6c4 3 8 3 12 0v-6m4-2v7',
  shield: 'm12 2 8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6l8-4Zm-4 10 3 3 5-6',
  monitor: 'M2 3h20v14H2zm6 18h8m-4-4v4',
  image: 'M3 4h18v16H3zm0 13 5-5 4 4 4-6 5 5m-10-7h.01',
  filter: 'M3 5h18M6 12h12m-8 7h4',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2c5 5 5 15 0 20-5-5-5-15 0-20',
  calendar: 'M3 5h18v16H3zM16 3v4M8 3v4M3 10h18',
  check: 'm4 12 5 5L20 6',
  camera: 'M3 6h5l2-3h4l2 3h5v14H3zm13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  play: 'M7 3v18l14-9L7 3Z',
  pause: 'M9 5v14m6-14v14',
  speaker: 'M11 4 6 8H3v8h3l5 4zM15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12',
  speakerOff: 'M11 4 6 8H3v8h3l5 4zM16 10l5 5m0-5-5 5',
  pen: 'm4 16 12-12 4 4L8 20l-5 1 1-5ZM14 6l4 4',
  search: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-2 4 6 6',
  target: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-5 0a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
  x: 'm6 6 12 12M18 6 6 18',
  expand: 'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5',
  person: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-14a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
} as const

export type IconName = keyof typeof symbols

export function Icon({ name, size = 20, className }: { name: IconName; size?: number; className?: string }) {
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={symbols[name]}/></svg>
}

export function serviceIcon(slug: string): IconName {
  if (/akuntansi/.test(slug)) return 'ledger'
  if (/photo/.test(slug)) return 'camera'
  if (/video/.test(slug)) return 'play'
  if (/design|creative/.test(slug)) return 'pen'
  if (/security|infrastructure/.test(slug)) return 'shield'
  if (/consult/.test(slug)) return 'team'
  if (/website/.test(slug)) return 'globe'
  return 'code'
}

export function categoryIcon(category: string): IconName {
  if (/semua/i.test(category)) return 'grid'
  if (/berita|artikel|studi/i.test(category)) return 'article'
  if (/pendidikan|sekolah/i.test(category)) return 'school'
  if (/aplikasi/i.test(category)) return 'monitor'
  if (/komunitas/i.test(category)) return 'team'
  return 'globe'
}
