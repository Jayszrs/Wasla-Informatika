export const yearEndPromo = {
  service: 'Website Development',
  endDate: '2026-12-31T23:59:59+07:00',
  slug: 'akhir-tahun',
  termsHref: '/paket-website#syarat-promo',
  href: '/kontak?layanan=Website+Development&promo=akhir-tahun#konsultasi-form',
} as const

export function isYearEndPromoActive(now = Date.now()) {
  return now <= Date.parse(yearEndPromo.endDate)
}
