import { ServerTranslation } from '@/frontend/components/server-translation'
import { getServices, getFAQs } from '@/backend/cms'
import { PageIntro, ServiceRow, CTA, FAQSection } from '@/frontend/components/ui'
import { localizedPageMeta } from '@/frontend/lib/seo'
export async function generateMetadata() { return localizedPageMeta('Layanan', 'Pembuatan website dan aplikasi, network dan cyber security, UI/UX, fotografi, video editing, serta desain grafis.', '/layanan') }
export default async function Page() { const [{ docs }, faqs] = await Promise.all([getServices(), getFAQs()]); return <ServerTranslation>{<><PageIntro icon="layers" title="Layanan" copy="Pembuatan website dan aplikasi, keamanan jaringan, serta produksi foto, video, dan desain."/><section className="wrap page-content page-service-list" aria-label="Daftar layanan">{docs.map((s, i) => <ServiceRow key={s.id} service={s} index={i}/>)}{!docs.length && <p>Layanan sedang diperbarui. Silakan hubungi kami untuk membahas kebutuhan Anda.</p>}</section>{!!faqs.docs.length && <FAQSection items={faqs.docs}/>}<CTA/></>}</ServerTranslation> }
