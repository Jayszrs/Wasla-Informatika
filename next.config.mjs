const nextConfig = {
  output: 'standalone',
  outputFileTracingRoot: process.cwd(),
  turbopack: { root: process.cwd() },
  experimental: { cpus: 2, webpackMemoryOptimizations: true },
  poweredByHeader: false,
  // Bundled and CMS images are already compressed. Serve them directly.
  images: { unoptimized: true, qualities: [75, 90], remotePatterns: [
    { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' },
    { protocol: 'https', hostname: 'img.antaranews.com', pathname: '/cache/**' },
    { protocol: 'https', hostname: 'wp.technologyreview.com', pathname: '/wp-content/uploads/**' },
    { protocol: 'https', hostname: 'akcdn.detik.net.id', pathname: '/community/media/visual/**' },
    ...(process.env.S3_PUBLIC_URL ? [{ protocol: 'https', hostname: new URL(process.env.S3_PUBLIC_URL).hostname }] : []),
  ] },
  async redirects() {
    const legacyHosts = process.env.VERCEL_ENV === 'preview'
      ? 'waslainformatika\\.vercel\\.app'
      : 'waslainformatika(?:-(?:git-main-|[a-z0-9]+-)?jae-f2e1)?\\.vercel\\.app'
    const legacyHost = [{ type: 'host', value: legacyHosts }]
    return [
      { source: '/:area(api|admin|preview|_next)/:path*', has: legacyHost, destination: 'https://wasla.my.id/:area/:path*', permanent: true },
      // Search Console's Change of Address validation checks for 301 redirects on public pages.
      { source: '/:path*', has: legacyHost, destination: 'https://wasla.my.id/:path*', statusCode: 301 },
      { source: '/site.map', destination: '/sitemap.xml', statusCode: 301 },
      { source: '/videos/hero-:version(onstage|motion-hd|motion-score)-:asset([a-z-]+).:format(mp4|webp)', destination: '/videos/hero-motion-icons-:asset.:format', permanent: true },
      { source: '/layanan', destination: '/tentang-kami#layanan', permanent: true },
      { source: '/en/layanan', destination: '/en/tentang-kami#layanan', permanent: true },
    ]
  },
  async headers() {
    return [
      { source: '/sitemap.xml', headers: [{ key: 'Vercel-CDN-Cache-Control', value: 'public, s-maxage=300, stale-while-revalidate=3600' }] },
      { source: '/videos/:hero(hero-.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }] },
      { source: '/:path*', headers: [
      { key: 'Content-Security-Policy', value: "base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'; frame-src 'self' https://www.youtube-nocookie.com https://www.tiktok.com https://www.instagram.com https://drive.google.com https://www.google.com" },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ...(process.env.NODE_ENV === 'production' && (process.env.VERCEL === '1' || process.env.NEXT_PUBLIC_SITE_URL?.startsWith('https://')) ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }] : []),
    ] }]
  },
}

export default nextConfig
