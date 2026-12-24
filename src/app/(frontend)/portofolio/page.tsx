import { ServerTranslation } from '@/frontend/components/server-translation'
import { getProjects, getTeam, getVideoLibrary } from '@/backend/cms'
import { ButtonLink, PageIntro, CTA } from '@/frontend/components/ui'
import { ProjectListing } from '@/frontend/components/listings'
import { localizedPageMeta } from '@/frontend/lib/seo'
import { PortfolioNavigation, VideoPortfolio } from '@/frontend/components/video-portfolio'
import { showcaseOrder } from '@/shared/showcase'
import { subandri, subandriPath } from '@/shared/network-security'
export async function generateMetadata() { return localizedPageMeta('Project', 'Website, aplikasi, video, dan karya kreatif Wasla Informatika untuk bisnis, organisasi, dan pendidikan.', '/portofolio') }
export default async function Page() {
  const [{ docs }, videos, team] = await Promise.all([getProjects(), getVideoLibrary(), getTeam()])
  const specialist = team.docs.find(person => person.name.trim().toLowerCase() === subandri.name.toLowerCase())
  return <ServerTranslation><>
    <PageIntro photo="portfolio" title="Project" copy="Website, aplikasi, video, dan karya kreatif. Jelajahi project dan tonton hasil pengerjaannya."/>
    <PortfolioNavigation/>
    <section id="website-portfolio" className="project-showcase"><div className="wrap page-content"><ProjectListing projects={[...docs].sort(showcaseOrder)}/></div></section>
    <VideoPortfolio items={videos}/>
    {specialist && <section className="wrap portfolio-expertise" aria-labelledby="portfolio-network">
      <div>
        <h2 id="portfolio-network">Pengalaman jaringan & keamanan siber</h2>
        <p><strong>{specialist.name}</strong> · {specialist.role}</p>
      </div>
      <ButtonLink href={subandriPath} variant="button-outline">Lihat pengalaman & kontak</ButtonLink>
    </section>}
    <CTA/>
  </></ServerTranslation>
}
