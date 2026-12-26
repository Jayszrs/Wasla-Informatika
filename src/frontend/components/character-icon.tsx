import type { ReactNode } from 'react'
import styles from './character-icon.module.css'

export type Character = 'website' | 'software' | 'app' | 'photo' | 'video' | 'design' | 'network' | 'security' | 'people' | 'writing' | 'certificate' | 'ledger'

const ink = '#102946'
const blue = '#9fcaff'
const paper = '#fff8e8'
const orange = '#ffac41'

const drawings: Record<Character, ReactNode> = {
  ledger: <><rect x="26" y="20" width="67" height="72" rx="9" fill={paper}/><path d="M26 36h67V28c0-5-4-8-9-8H35c-5 0-9 3-9 8Z" fill={blue}/><path d="M38 28h21M38 48h40m-40 11h25M38 70h20m-20 10h20"/><rect x="70" y="46" width="36" height="45" rx="8" fill={orange}/><path d="M81 57h14m-14 11h3m8 0h3m-14 9h3m8 0h3"/></>,
  website: <><rect x="23" y="23" width="83" height="64" rx="10" fill={paper}/><path d="M23 40h83V33c0-6-5-10-10-10H33c-5 0-10 4-10 10Z" fill={blue}/><path d="M34 32h1m8 0h1m8 0h1"/><path d="M33 50h22v25H33z" fill={orange}/><path d="M66 52h26m-17 8h13m-12 15c2 4 6 4 8 0"/><path d="M61 64v1m35-1v1"/></>,
  software: <><rect x="25" y="25" width="80" height="61" rx="12" fill={blue}/><path d="M25 41h80M36 33h2m8 0h2"/><rect x="35" y="50" width="30" height="26" rx="5" fill={paper}/><path d="m47 57-6 6 6 6m7-12 6 6-6 6m23-12h1m14 0h1m-13 11c2 4 6 4 8 0"/><path d="m93 28 17-13 7 9-17 13z" fill={orange}/></>,
  app: <><path d="M23 42c-5-9 0-16 10-17l50-5c8-1 14 4 14 12v45c0 6-5 10-11 10H38c-7 0-12-4-13-11Z" fill={blue}/><rect x="36" y="34" width="70" height="53" rx="9" fill={paper}/><rect x="45" y="44" width="22" height="20" rx="4" fill={orange}/><path d="M78 45h17m-17 8h17m-48 20h13m14-8v1m20-1v1m-14 7c2 4 6 4 8 0"/></>,
  photo: <><path d="M38 36l6-12h25l8 12h18c7 0 11 5 11 12v29c0 6-5 11-11 11H31c-7 0-12-4-12-11V48c0-7 5-12 12-12Z" fill={orange}/><circle cx="61" cy="60" r="20" fill={blue}/><circle cx="61" cy="60" r="12" fill={paper}/><path d="M56 58h1m9 0h1m-9 5c2 3 4 3 6 0m20-17h10m-64 0h6"/><path d="m94 29 7-8m4 14 11-2"/></>,
  video: <><rect x="23" y="37" width="80" height="51" rx="10" fill={blue}/><path d="m22 37-4-12 77-17 3 13z" fill={paper}/><path d="m31 22 9 11m12-15 10 11m11-16 9 12"/><path d="m51 49 24 13-24 12z" fill={orange}/><path d="M35 62v1m51-1v1m-48 9c1 3 4 4 7 2"/></>,
  design: <><path d="M47 23c27-10 57 7 58 29 1 12-8 16-19 13-7-2-11 2-9 7 5 14-12 22-27 16s-30-19-31-35c0-14 9-25 28-30Z" fill={paper}/><circle cx="37" cy="47" r="5" fill={orange}/><circle cx="53" cy="34" r="5" fill={blue}/><path d="M68 37h1m15 4h1m-13 8c2 4 6 5 9 1"/><path d="m48 79 8-17 39-32 8 10-39 33z" fill={orange}/><path d="m49 77 3-8 6 7zM85 37l8 10" fill={blue}/></>,
  network: <><path d="M28 75V49m70 26V49M28 53h70M63 51V30" fill="none"/><rect x="43" y="21" width="40" height="34" rx="8" fill={orange}/><path d="M56 34v1m14-1v1m-11 7c2 4 6 4 8 0"/><rect x="11" y="66" width="32" height="22" rx="5" fill={paper}/><rect x="82" y="66" width="32" height="22" rx="5" fill={blue}/><path d="M19 78h7m65 0h7"/></>,
  security: <><path d="M62 18c13 9 27 12 39 12v24c0 16-14 29-39 41-25-12-39-25-39-41V30c12 0 26-3 39-12Z" fill={blue}/><path d="M62 30c8 5 17 8 28 9v14c0 12-10 23-28 32-18-9-28-20-28-32V39c11-1 20-4 28-9Z" fill={paper}/><path d="M55 56v-6a7 7 0 0 1 14 0v6" fill="none"/><rect x="50" y="54" width="24" height="17" rx="4" fill={orange}/><path d="M62 61v3"/></>,
  people: <><path d="M17 69c0-11 8-19 20-19h12c11 0 19 8 19 19v14H17Z" fill={blue}/><path d="M64 66c0-10 8-18 19-18h11c11 0 19 8 19 18v17H64Z" fill={orange}/><circle cx="41" cy="37" r="18" fill={paper}/><circle cx="87" cy="35" r="17" fill={paper}/><path d="M24 34c8 0 13-3 17-10 5 7 12 9 17 8m14 0c6-6 12-8 27-6M35 37v1m13-1v1m-11 5c2 3 5 3 7 0m36-8v1m13-1v1m-11 6c2 3 5 3 7 0"/></>,
  writing: <><path d="M62 35c-14-12-29-14-45-10l4 55c16-3 29-2 41 9 13-11 27-13 43-9l6-55c-17-4-34-1-49 10Z" fill={paper}/><path d="M62 35v54M29 41c8 0 15 2 21 5m-19 5c8 0 15 2 21 5m-20 6c8 0 15 2 21 5m22-20c6-3 13-5 21-5m-23 15c6-3 13-5 21-5"/><path d="m79 26 5-10 8 8 11-1-4 10 4 10-11-1-8 8-4-10-10-4z" fill={orange}/></>,
  certificate: <><rect x="22" y="24" width="84" height="60" rx="10" fill={paper}/><path d="M32 34h64v40H32z" fill="none" strokeDasharray="3 4"/><path d="M43 43h40m-32 8h24m-25 9h25"/><path d="m80 76-3 19 12-5 11 5-3-19z" fill={blue}/><circle cx="89" cy="72" r="13" fill={orange}/><path d="m84 72 4 4 6-8"/></>,
}

const characters: Record<string, Character> = {
  'website-development': 'website', globe: 'website', 'landing-page': 'website',
  'custom-software': 'software', code: 'software', 'web-application': 'app', 'company-profile-cms': 'writing',
  photography: 'photo', camera: 'photo', 'video-editing': 'video', play: 'video',
  'creative-editing': 'design', 'ui-ux-design': 'design', pen: 'design', target: 'design',
  'network-cyber-security': 'security', shield: 'security', 'it-consultation': 'people',
  team: 'people', person: 'people', article: 'writing', package: 'certificate',
  layers: 'app', grid: 'app', mail: 'writing', 'implementasi-aplikasi-akuntansi': 'ledger',
}

export function CharacterIcon({ subject, className = '', motion = false }: { subject: Character | string; className?: string; motion?: boolean }) {
  const character = characters[subject] || (Object.hasOwn(drawings, subject) ? subject as Character : 'app')
  return <svg className={`${styles.icon} ${className}`} viewBox="0 0 128 108" fill="none" aria-hidden="true" focusable="false" data-motion={motion}>
    <ellipse cx="64" cy="96" rx="35" ry="5" fill="#5989b9" fillOpacity=".29"/>
    <g stroke={ink} strokeWidth="2.7" strokeLinejoin="round" strokeLinecap="round" className={styles.character}>
      {drawings[character]}
    </g>
    <path className={styles.spark} d="M112 46v12m-6-6h12M15 33v8m-4-4h8" stroke={orange} strokeWidth="2.8" strokeLinecap="round"/>
  </svg>
}
