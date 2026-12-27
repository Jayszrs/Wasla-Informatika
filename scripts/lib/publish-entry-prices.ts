import type { PoolClient } from 'pg'
import { websitePackages, type WebsitePackage } from '../../src/shared/website-packages'
import { validateDocument } from '../../src/backend/content-validation'

export async function publishEntryPrices(client: PoolClient) {
  const { rows: [settings] } = await client.query<{ packages: WebsitePackage[] | null }>(
    "SELECT data->'websitePackages' AS packages FROM studio_globals WHERE slug='site-settings' FOR UPDATE")
  const plans = settings?.packages
  if (!plans?.length) return false

  const landing = websitePackages.find(plan => plan.slug === 'landing-page')!
  const invitation = websitePackages.find(plan => plan.slug === 'undangan-digital')!
  const refreshLanding = plans.some(plan => plan.slug === landing.slug && plan.price === 5000000 && !plan.startingPrice)
  const addInvitation = !plans.some(plan => plan.slug === invitation.slug)
  if (!refreshLanding && !addInvitation) return false

  const updated = plans.map(plan => refreshLanding && plan.slug === landing.slug
    ? { ...plan, price: landing.price, startingPrice: landing.startingPrice }
    : plan)
  if (addInvitation) updated.push(invitation)

  const checked = validateDocument('site-settings', { websitePackages: updated }, true)
  if (!checked.data) throw new Error(checked.error)
  await client.query("UPDATE studio_globals SET data=data||$1::jsonb,revision=revision+1,updated_at=now() WHERE slug='site-settings'", [JSON.stringify(checked.data)])
  return true
}
