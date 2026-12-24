import { LocalServiceLanding, localServiceMetadata } from '@/frontend/components/local-service-landing'

export const generateMetadata = () => localServiceMetadata('systemsBekasi')

export default function Page() {
  return <LocalServiceLanding page="systemsBekasi"/>
}
