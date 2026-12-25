import { LocalServiceLanding, localServiceMetadata } from '@/frontend/components/local-service-landing'

export const generateMetadata = () => localServiceMetadata('systemsSurabaya')

export default function Page() {
  return <LocalServiceLanding page="systemsSurabaya"/>
}
