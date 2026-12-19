import { permanentRedirect } from 'next/navigation'
import { getLocale } from '@/frontend/lib/locale'
import { localizedPath } from '@/shared/i18n'

export default async function ServicesRedirect() {
  permanentRedirect(localizedPath('/tentang-kami#layanan', await getLocale()))
}
