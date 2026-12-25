import { LocalServiceLanding, localServiceMetadata } from '@/frontend/components/local-service-landing'

export const generateMetadata = () => localServiceMetadata('websiteBandung')

export default function Page() {
  return <LocalServiceLanding page="websiteBandung"/>
}
