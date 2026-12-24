import { LocalServiceLanding, localServiceMetadata } from '@/frontend/components/local-service-landing'

export const generateMetadata = () => localServiceMetadata('systemsJakarta')

export default function Page() {
  return <LocalServiceLanding page="systemsJakarta"/>
}
