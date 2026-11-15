import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
export const alt = 'Wasla Informatika, jasa pembuatan website dan software di Jabodetabek'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export default async function Image() {
  const logo = await readFile(join(process.cwd(), 'public/icons/icon-512.png'))
  return new ImageResponse(<div style={{ width: '100%', height: '100%', background: '#071A33', color: 'white', display: 'flex', padding: 70, flexDirection: 'column', justifyContent: 'space-between', fontFamily: 'sans-serif' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 42 }}>
      {/* ImageResponse renders native images rather than next/image components. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`data:image/png;base64,${logo.toString('base64')}`} alt="" width={100} height={100}/>
      <span>Wasla Informatika</span>
    </div>
    <div style={{ display: 'flex', fontSize: 72, lineHeight: 1.1, maxWidth: 1000 }}>Jasa Pembuatan Website &amp; Software</div>
    <div style={{ fontSize: 22, color: '#DCEAFF' }}>Jakarta / Bogor / Depok / Tangerang / Bekasi</div>
  </div>, size)
}
