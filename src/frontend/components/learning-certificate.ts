import type { Locale } from '@/shared/i18n'

export async function downloadCertificate({ name, course, slug, completedAt, locale }: { name: string; course: string; slug: string; completedAt: string; locale: Locale }) {
  const en = locale === 'en'
  const canvas = document.createElement('canvas')
  canvas.width = 1600
  canvas.height = 1100
  const canvasContext = canvas.getContext('2d')
  if (!canvasContext) throw new Error('Canvas unavailable')
  const context = canvasContext

  context.fillStyle = '#edf5fc'
  context.fillRect(0, 0, 1600, 1100)
  context.fillStyle = '#fffaf0'
  context.fillRect(55, 55, 1490, 990)
  context.strokeStyle = '#143b64'
  context.lineWidth = 3
  context.strokeRect(76, 76, 1448, 948)
  context.fillStyle = '#ffad42'
  context.fillRect(740, 142, 120, 7)

  function text(value: string, y: number, size: number, color: string, weight = '400', maxWidth = 1300) {
    context.fillStyle = color
    context.textAlign = 'center'
    context.font = `${weight} ${size}px system-ui, sans-serif`
    const width = context.measureText(value).width
    if (width > maxWidth) {
      const fitted = Math.floor(size * maxWidth / width)
      context.font = `${weight} ${fitted}px system-ui, sans-serif`
    }
    context.fillText(value, 800, y)
  }

  text('Wasla Informatika · E-learning', 211, 32, '#143b64', '600')
  text(en ? 'Certificate of Completion' : 'Sertifikat Penyelesaian', 326, 77, '#102946', '700')
  text(en ? 'Presented to' : 'Diberikan kepada', 416, 29, '#3c5875')
  text(name, 528, 90, '#102946', '700', 1280)
  text(en ? 'for passing every lesson quiz in' : 'atas kelulusan seluruh kuis pada kelas', 626, 31, '#3c5875')
  text(course, 706, 58, '#155284', '650')

  const date = new Intl.DateTimeFormat(en ? 'en-GB' : 'id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' }).format(new Date(completedAt))
  text(date, 827, 30, '#3c5875', '600')
  text(en ? 'Self-paced learning · wasla.my.id/e-learning' : 'Pembelajaran mandiri · wasla.my.id/e-learning', 949, 23, '#3c5875')

  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(result => result ? resolve(result) : reject(new Error('PNG unavailable')), 'image/png'))
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `wasla-certificate-${slug}.png`
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
