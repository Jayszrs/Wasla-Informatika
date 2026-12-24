import { LocalServiceLanding, localServiceMetadata } from '@/frontend/components/local-service-landing'

export const generateMetadata = () => localServiceMetadata('websiteJakarta')

export default function Page() {
  return <LocalServiceLanding page="websiteJakarta"/>
}
