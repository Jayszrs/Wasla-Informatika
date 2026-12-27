import type { Media, VideoProject } from './content-types'
import { mediaSource } from './media'
import { portfolioVideos, companyProfileFilm } from './video-portfolio'
import type { VideoProvider } from './video-source'
import channelItems from './data/video-channel-items.json'

export type VideoLibraryItem = {
  key: string; title: string; category: string; channel: string; provider: VideoProvider;
  sourceURL: string; posterURL: string; nativeURL?: string; description: string; featured: boolean; mediaType?: 'video' | 'image';
  portrait?: boolean;
}

export const waslaPromos: VideoLibraryItem[] = [
  { key: 'wasla-website-50rb', title: 'Website Mulai Rp50.000', description: 'Pilihan website sederhana untuk memperkenalkan usaha.' },
  { key: 'wasla-katalog-produk', title: 'Website Katalog Produk', description: 'Produk, daftar harga, dan pemesanan melalui WhatsApp dalam satu tautan.' },
  { key: 'wasla-undangan-5rb', title: 'Undangan Digital Rp5.000', description: 'Contoh tema undangan pernikahan digital yang bisa dibagikan lewat tautan.' },
  { key: 'wasla-katalog-produk-vertikal', title: 'Website Katalog Produk (Vertikal)', description: 'Versi Reels untuk promosi website katalog produk.', portrait: true },
].map(item => ({
  ...item, category: 'Video promosi', channel: 'Promosi Wasla', provider: 'upload', sourceURL: '',
  nativeURL: `/videos/${item.key}.mp4`, posterURL: `/images/video-portfolio/${item.key}.jpg`, featured: false,
}))

export const waslaCataloguePortraitKey = 'wasla-katalog-produk-vertikal'

export function waslaPromoMobile(item: VideoLibraryItem) {
  const promo = waslaPromos.find(candidate => !candidate.portrait && candidate.nativeURL === item.nativeURL)
  if (!promo) return
  const key = `${promo.key}-vertikal`
  return { nativeURL: `/videos/${key}.mp4`, posterURL: `/images/video-portfolio/${key}.jpg`, portrait: true }
}

export const initialVideoItems: VideoLibraryItem[] = [
  ...portfolioVideos.map(video => ({
    key: video.id, title: video.title, category: video.kind, channel: 'Pilihan', provider: 'youtube' as const,
    sourceURL: `https://www.youtube.com/watch?v=${video.id}`, posterURL: `/images/video-portfolio/${video.id}.jpg`,
    description: video.publisher, featured: ['XV0e0PkjDPc', 'hOLDG50DHCI'].includes(video.id),
  })),
  { key: 'company-profile-ftid', title: companyProfileFilm.title, category: 'Profil perusahaan', channel: 'Pilihan', provider: 'drive', sourceURL: companyProfileFilm.url, posterURL: companyProfileFilm.image, description: 'Company Profile FTID', featured: false },
  ...channelItems.map((item, index) => ({ ...item, key: `channel-work-${index + 1}`, provider: item.provider as VideoProvider, mediaType: item.mediaType as 'video' | 'image', featured: false })),
  ...waslaPromos,
]

function resolvedMedia(value?: Media | number | null) { return value && typeof value === 'object' ? value : null }
export function videoLibraryItem(project: VideoProject): VideoLibraryItem {
  const thumbnail = resolvedMedia(project.thumbnail)
  const video = resolvedMedia(project.video)
  const nativeURL = project.mediaType !== 'image' && video?.url && video.mimeType?.startsWith('video/') ? mediaSource(video.url) : undefined
  const dimensions = video?.width && video.height ? video : thumbnail
  return {
    key: project.slug, title: project.title, category: project.category, channel: project.channel, provider: project.provider,
    sourceURL: project.sourceURL || '', posterURL: thumbnail?.url ? mediaSource(thumbnail.url) : '',
    nativeURL,
    portrait: nativeURL && dimensions?.width && dimensions.height ? dimensions.height > dimensions.width : undefined,
    description: project.description || '', featured: Boolean(project.featured), mediaType: project.mediaType || 'video',
  }
}
