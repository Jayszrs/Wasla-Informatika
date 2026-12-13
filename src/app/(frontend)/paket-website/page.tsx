import { ServerTranslation } from '@/frontend/components/server-translation'
import { getSettings } from '@/backend/cms'
import { WebsitePackages } from '@/frontend/components/website-packages'
import { PageIntro, CTA, TextLink } from '@/frontend/components/ui'
import { bekasiWebsiteSEO, localizedPageMeta } from '@/frontend/lib/seo'

export async function generateMetadata() { return localizedPageMeta('Paket Website, Fotografi & Video Editing', 'Pilihan paket website, fotografi wisuda dan wedding, serta video editing Wasla Informatika.', '/paket-website') }
export default async function Page() {
  const settings = await getSettings()
  return <ServerTranslation>{<><PageIntro icon="package" title="Paket layanan." copy="Website, fotografi, dan video editing untuk bisnis dan momen Anda."/><WebsitePackages packages={settings.websitePackages} standalone/><div className="wrap"><TextLink href={bekasiWebsiteSEO.path}>Jasa pembuatan website Bekasi dan contoh project lokal</TextLink></div><CTA title="Kita mulai dari kebutuhan Anda."/></>}</ServerTranslation>
}
