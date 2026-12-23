import type { Team } from '@/shared/content-types'

export const waslaOffice = {
  name: 'Wasla Office',
  streetAddress: 'Bekasi Timur Regency 7, Cluster Dianela, Blok D8 No. 32',
  addressLocality: 'Bekasi',
  addressRegion: 'Jawa Barat',
  addressCountry: 'ID',
}
const officeQuery = encodeURIComponent(`${waslaOffice.streetAddress}, ${waslaOffice.addressLocality}`)
export const waslaOfficeMap = {
  search: `https://www.google.com/maps/search/?api=1&query=${officeQuery}`,
  embed: `https://www.google.com/maps?q=${officeQuery}&output=embed`,
}

export type ContactPerson = { id: string; name: string; role: string; href: string; phone: string; linkedin?: string }
export type TeamPerson = Omit<ContactPerson, 'href' | 'phone'> & { href?: string; phone?: string }

const publicContactNames = [['jaelani surya saputra'], ['ahmad suroso', 'amat suroso']] as const

export function teamProfiles(team: Team[]): TeamPerson[] {
  const contacts = new Map(teamContacts(team).map(person => [person.id, person]))
  return team.map(member => contacts.get(String(member.id)) || {
    id: String(member.id), name: member.name, role: member.role,
    linkedin: member.socials?.map(social => linkedinProfile(social.url)).find(Boolean),
  })
}

export function linkedinProfile(value?: string | null): string | undefined {
  if (!value) return undefined
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.port || url.username || url.password || !['linkedin.com', 'www.linkedin.com', 'id.linkedin.com'].includes(url.hostname) || !/^\/in\/[^/]+\/?$/.test(url.pathname)) return undefined
    return `https://www.linkedin.com${url.pathname.replace(/\/$/, '')}/`
  } catch { return undefined }
}

export function teamContacts(team: Team[]): ContactPerson[] {
  return publicContactNames.flatMap(names => {
    const member = team.find(item => names.some(name => name === item.name.trim().toLowerCase().replace(/\s+/g, ' ')))
    if (!member) return []
    const href = member.socials?.find(s => /^https:\/\/wa\.me\/[1-9]\d{8,14}$/.test(s.url || ''))?.url
    const linkedin = member.socials?.map(s => linkedinProfile(s.url)).find(Boolean)
    return href ? [{ id: String(member.id), name: member.name, role: member.role, href, phone: `+${href.split('/').pop()}`, linkedin }] : []
  })
}

export function whatsappMessage(person: ContactPerson, fields: Record<string, FormDataEntryValue>) {
  const message = [
    `Halo ${person.name}, saya ingin berkonsultasi dengan Wasla Informatika.`,
    '', `Nama: ${fields.name || ''}`, `Email: ${fields.email || ''}`,
    fields.company ? `Perusahaan: ${fields.company}` : '', fields.phone ? `Telepon: ${fields.phone}` : '',
    `Layanan: ${fields.service || ''}`, '', String(fields.message || ''),
  ].filter(line => line !== undefined).join('\n')
  return `${person.href}?text=${encodeURIComponent(message)}`
}
