import type { CSSProperties } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { teamProfiles, type ContactPerson, type TeamPerson } from '@/shared/contacts'
import type { Team } from '@/shared/content-types'
import { teamPath, teamPortrait, teamSlug } from '@/shared/team-profiles'
import { mediaSource } from '@/shared/media'
import { Arrow, Icon, type IconName } from './icons'
import { CharacterIcon } from './character-icon'
import { Translation } from './locale-provider'
import styles from './division-structure.module.css'

function DivisionCard({ person, member }: { person: TeamPerson; member?: Team }) {
  const photo = member && teamPortrait(member)
  const href = member ? teamPath(member) : person.href
  const initials = person.name.split(' ').slice(0, 2).map(word => word[0]).join('')
  const roleIcon: IconName = /security|network|infrastruktur/i.test(person.role) ? 'shield' : /developer|engineer/i.test(person.role) ? 'code' : 'case'
  const portrait = <span className={styles.portrait}>{photo?.url
    ? <Image src={mediaSource(photo.url)} alt="" fill sizes="(max-width: 600px) 44vw, 260px"/>
    : <span className="division-initials" aria-hidden="true">{initials}</span>}</span>
  const content = <>{portrait}<span className={styles.cardInfo}><strong>{person.name}</strong><small><Icon name={roleIcon} size={15}/>{person.role}</small>{href && <span>Lihat profil<Arrow diagonal/></span>}</span></>
  return href ? <Link className={styles.profileLink} href={href}>{content}</Link> : <div className={styles.profileLink}>{content}</div>
}

type DivisionNode = { person: TeamPerson; children?: DivisionNode[] }

function DivisionBranch({ node, members, partner }: { node: DivisionNode; members: Team[]; partner?: TeamPerson }) {
  const children = node.children || []
  const card = (person: TeamPerson) => <div className={styles.card}><DivisionCard person={person} member={members.find(member => String(member.id) === person.id)}/></div>
  return <li className={styles.node}>
    {partner ? <div className={styles.pair}>{card(node.person)}{card(partner)}</div> : card(node.person)}
    {!!children.length && <div className={`${styles.branch} ${children.length > 1 ? styles.teamBranch : ''} ${partner ? styles.pairedBranch : ''}`}>
      <ul className={styles.children} style={{ '--branch-count': children.length } as CSSProperties}>{children.map(child => <DivisionBranch key={child.person.id} node={child} members={members}/>)}</ul>
    </div>}
  </li>
}

export function DivisionStructure({ contacts, members = [] }: { contacts: ContactPerson[]; members?: Team[] }) {
  const people = members.length ? teamProfiles(members) : contacts
  if (!people.length) return null
  const leader = people.find(person => teamSlug(person.name) === 'ahmad-suroso')
  const deputy = people.find(person => teamSlug(person.name) === 'bayu-saputra')
  const partner = leader && people.find(person => teamSlug(person.name) === 'subandri')
  const staff = people.filter(person => person !== leader && person !== deputy && person !== partner).map(person => ({ person }))
  const reporting = deputy ? [{ person: deputy, children: staff }] : staff
  const roots = leader ? [{ person: leader, children: reporting }] : reporting
  return <Translation><section className="division-structure" aria-labelledby="division-title">
    <div className="contact-heading"><CharacterIcon subject="people" className={styles.teamArt}/><h2 id="division-title">Satu tim.<br/>Beragam keahlian.</h2><p>Pilih kartu untuk melihat pengalaman, project, dan kontak anggota tim.</p></div>
    <ul className={styles.roots} aria-label="Struktur organisasi Wasla">{roots.map(node => <DivisionBranch key={node.person.id} node={node} members={members} partner={node.person === leader ? partner : undefined}/>)}</ul>
  </section></Translation>
}
