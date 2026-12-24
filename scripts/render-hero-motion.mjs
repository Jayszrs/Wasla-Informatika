import fs from 'node:fs/promises'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import sharp from 'sharp'
import { chromium } from '@playwright/test'

const fps = 24
const seconds = 60
const ffmpeg = process.env.WASLA_FFMPEG || 'ffmpeg'
const soundDir = process.env.WASLA_HERO_SOUND_DIR || '.local/hero-sound'
const photos = '/images/hero-photos/'
const projects = '/images/projects/showcase/'
const mark = '/images/brand/wasla-orbit.webp'

const films = {
  welcome: {
    ink: '#203657', paper: '#e9eff8', accent: '#df8b44',
    scenes: [
      { photo: photos+'about.webp', headline: 'Dari ide jadi website', labels: ['Desain', 'Pengembangan'] },
      { screen: projects+'mahameru-baja-indonesia-beranda.webp', phone: projects+'mahameru-baja-indonesia-seluler.webp', headline: 'Website untuk bisnis', labels: ['Mahameru Baja Indonesia'] },
      { screen: projects+'penggajian-wasla-admin-dashboard.webp', phone: projects+'penggajian-wasla-slip-ponsel.webp', headline: 'Aplikasi untuk operasi', labels: ['Dashboard', 'Akses mandiri'] },
      { screen: projects+'surat-pengantar-digital-cimuning-beranda.webp', headline: 'Portal untuk warga', labels: ['Ajukan', 'Periksa', 'Cetak'] },
      { screen: projects+'siak-mutiara-hikmah-sd-dashboard.webp', headline: 'Sistem untuk sekolah', labels: ['Jadwal', 'Absensi', 'Nilai'] },
      { end: true, headline: 'Wasla Informatika', labels: ['Jelajahi project Wasla'] },
    ],
  },
  learning: {
    ink: '#203d36', paper: '#eaf2e8', accent: '#54856d',
    scenes: [
      { photo: photos+'learning.webp', headline: 'Belajar IT dari dasar', labels: ['Baca', 'Coba', 'Uji'] },
      { editor: true, headline: 'Coding Web Dasar', labels: ['HTML', 'CSS', 'JavaScript'] },
      { flow: ['Perangkat', 'Router', 'Internet'], headline: 'Jaringan komputer', labels: ['Pahami alurnya'] },
      { list: ['Gunakan kata sandi unik', 'Aktifkan autentikasi ganda', 'Periksa sumber tautan'], headline: 'Keamanan defensif', labels: ['Latihan untuk keseharian'] },
      { flow: ['Materi', 'Latihan', 'Kuis'], headline: 'Belajar sesuai waktumu', labels: ['Ulangi materi kapan saja'] },
      { end: true, headline: 'Pilih kelas IT', labels: ['E-learning Wasla'] },
    ],
  },
  career: {
    ink: '#4a2b3c', paper: '#f9ebed', accent: '#c8756d',
    scenes: [
      { photo: photos+'careers.webp', headline: 'Temukan peluang karier', labels: ['Lowongan', 'Magang'] },
      { list: ['IT Support', 'Engineering Intern', 'Recruitment Intern'], headline: 'Pilih bidang yang cocok', labels: ['Contoh peran di direktori'] },
      { flow: ['Lokasi', 'Syarat', 'Tenggat'], headline: 'Periksa detailnya', labels: ['Cek status di sumber asli'] },
      { list: ['Ringkas pengalamanmu', 'Pilih project yang relevan', 'Sesuaikan dengan posisi'], headline: 'Siapkan CV dan portofolio', labels: ['Sebelum melamar'] },
      { photo: photos+'contact.webp', headline: 'Lamar dari sumber resmi', labels: ['Buka postingan asli'] },
      { end: true, headline: 'Jelajahi direktori Karier', labels: ['Wasla Informatika'] },
    ],
  },
  offer: {
    ink: '#583d2c', paper: '#f8eee0', accent: '#c37846',
    scenes: [
      { photo: photos+'packages.webp', headline: 'Mulai dari kebutuhanmu', labels: ['Website', 'Anggaran'] },
      { list: ['Tampilkan profil bisnis', 'Perkenalkan produk', 'Terima pertanyaan pelanggan'], headline: 'Tentukan tujuannya', labels: ['Urutkan prioritas'] },
      { screen: projects+'digital-multi-sinergy-beranda.webp', phone: projects+'digital-multi-sinergy-seluler.webp', headline: 'Rancang pengalaman web', labels: ['Desktop', 'Ponsel'] },
      { flow: ['Cakupan', 'Prioritas', 'Anggaran'], headline: 'Bahas fitur dan budget', labels: ['Penawaran sesuai kebutuhan'] },
      { list: ['Siapkan referensi', 'Kumpulkan materi', 'Sampaikan kisaran budget'], headline: 'Siapkan brief singkat', labels: ['Ceritakan rencana project'] },
      { end: true, headline: 'Bahas website Anda', labels: ['Konsultasi dengan Wasla'] },
    ],
  },
}

const args = process.argv.slice(2)
const names = args.filter(value => value in films)
const formats = args.includes('--mobile-only') ? [true] : args.includes('--desktop-only') ? [false] : [false, true]
const selected = names.length ? names : Object.keys(films)
const assets = [...new Set([mark, ...selected.flatMap(name => films[name].scenes.flatMap(scene => [scene.photo, scene.screen, scene.phone].filter(Boolean)))])]
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
await page.route('https://render.wasla.local/**', async route => {
  const pathname = new URL(route.request().url()).pathname
  if (pathname === '/') {
    return route.fulfill({ contentType: 'text/html', body: '<style>@font-face{font-family:Poppins;src:url(/fonts/Poppins-SemiBold.woff2)}body{margin:0}</style><canvas></canvas>' })
  }
  return route.fulfill({ contentType: pathname.endsWith('.woff2') ? 'font/woff2' : 'image/webp', body: await fs.readFile('public' + pathname) })
})
await page.goto('https://render.wasla.local')
await page.evaluate(async paths => {
  await document.fonts.load('32px Poppins')
  window.filmImages = Object.fromEntries(await Promise.all(paths.map(async pathname => {
    const image = new Image()
    image.src = pathname
    await image.decode()
    return [pathname, image]
  })))
}, assets)

function framesFor({ film, mobile, start, count, fps, mark }) {
  const canvas = document.querySelector('canvas')
  const [width, height] = mobile ? [432, 864] : [1152, 690]
  if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height }
  const ctx = canvas.getContext('2d', { alpha: false })
  const images = window.filmImages
  const clamp = p => Math.min(1, Math.max(0, p))
  const ease = p => 1 - Math.pow(1 - clamp(p), 4)
  function shape(x, y, w, h, radius) {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, radius)
  }
  function block(x, y, w, h, radius, color) {
    shape(x,y,w,h,radius)
    ctx.fillStyle = color
    ctx.fill()
  }
  function words(text, x, y, size, color, maxWidth = 468) {
    ctx.textBaseline = 'top'
    ctx.font = size + 'px Poppins'
    ctx.fillStyle = color
    ctx.fillText(text,x,y,maxWidth)
  }
  function imageAt(source, x, y, w, h, radius, top = false, focus = .63) {
    const image = images[source]
    const scale = Math.max(w / image.width, h / image.height)
    const iw = w / scale, ih = h / scale
    ctx.save()
    shape(x,y,w,h,radius)
    ctx.clip()
    ctx.drawImage(image, (image.width-iw)*focus, top ? 0 : (image.height-ih)*.45, iw, ih, x, y, w, h)
    ctx.restore()
  }
  function chip(label, x, y, progress) {
    const a = ease(progress)
    if (a <= 0) return 0
    ctx.save()
    ctx.globalAlpha = a
    ctx.font = '20px Poppins'
    const w = Math.min(460,ctx.measureText(label).width+28)
    block(x, y+(1-a)*15, w, 36, 7, film.ink)
    words(label,x+14,y+5+(1-a)*15,20,'#fffaf3',w-27)
    ctx.restore()
    return w
  }
  function check(x, y, fill) {
    block(x,y,32,32,9,fill)
    ctx.beginPath()
    ctx.moveTo(x+8,y+17);ctx.lineTo(x+14,y+23);ctx.lineTo(x+24,y+10)
    ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke()
  }
  function sceneArt(scene, t) {
    if (scene.photo) {
      const a=ease((t-.32)/.9)
      ctx.save()
      shape(23,84,474,246,12);ctx.clip()
      imageAt(scene.photo,23-(1-a)*35,84,476+(1-a)*35,246,12,false,.77)
      ctx.restore()
    } else if (scene.screen) {
      const a=ease((t-.35)/.7)
      block(25,89+(1-a)*16,449,241,11,'#192327')
      imageAt(scene.screen,31,108+(1-a)*16,437,216,6,true)
      if (scene.phone) {
        const b=ease((t-2.55)/.73)
        ctx.save()
        ctx.globalAlpha=b
        block(393+(1-b)*36,136,103,183,12,'#18252a')
        imageAt(scene.phone,399+(1-b)*36,142,91,170,7,true)
        ctx.restore()
      }
    } else if (scene.editor) {
      block(25,90,470,230,10,'#162721')
      words('index.html',46,107,17,'#afceab')
      const lines=['<main>', '  <h1>Halo, dunia!</h1>', '  <p>Website pertamaku.</p>', '</main>']
      for(const [i,line] of lines.entries()) {
        const a=ease((t-.7-i*.52)/.55)
        ctx.save();ctx.globalAlpha=a
        ctx.font='24px Consolas';ctx.fillStyle=i===1?'#ffd59e':'#ecf7db';ctx.textBaseline='top'
        ctx.fillText(line,49+(1-a)*9,156+i*32)
        ctx.restore()
      }
    } else if (scene.list) {
      for(const [i,line] of scene.list.entries()){
        const a=ease((t-.65-i*.75)/.57)
        const y=89+i*77
        ctx.save();ctx.globalAlpha=a
        block(25+(1-a)*32,y,470,65,10,'#fffcf7')
        check(44+(1-a)*32,y+16,film.accent)
        words(line,90+(1-a)*32,y+17,24,film.ink,375)
        ctx.restore()
      }
    } else if (scene.flow) {
      for(const [i,label] of scene.flow.entries()){
        const a=ease((t-.75-i*.75)/.62)
        const x=24+i*164
        ctx.save();ctx.globalAlpha=a
        block(x,126+(1-a)*23,145,135,12,'#fffaf4')
        block(x+60,151+(1-a)*23,24,24,6,film.accent)
        words(label,x+14,195+(1-a)*23,21,film.ink,118)
        if(i>0){
          ctx.strokeStyle=film.ink;ctx.lineWidth=2.5;ctx.beginPath()
          ctx.moveTo(x-17,191);ctx.lineTo(x-3,191);ctx.stroke()
        }
        ctx.restore()
      }
    } else {
      const a=ease((t-.32)/.86), logo=images[mark]
      ctx.save();ctx.globalAlpha=a
      ctx.drawImage(logo,173,122+(1-a)*18,174,174*logo.height/logo.width)
      ctx.restore()
    }
  }
  function render(time) {
    ctx.setTransform(1,0,0,1,0,0)
    const index = Math.min(5, Math.floor(time/10))
    const scene = film.scenes[index]
    const t = time % 10
    const a = ease(t/.7)
    const depart = ease((t-9.35)/.65)
    const backdrop = ctx.createLinearGradient(0,height,width,0)
    backdrop.addColorStop(0,'#111718')
    backdrop.addColorStop(1,film.ink)
    ctx.fillStyle = backdrop
    ctx.fillRect(0,0,width,height)
    const scale = mobile ? .635 : .99
    const x = mobile ? 51 : 607
    const y = mobile ? 107 : 139
    ctx.save()
    ctx.translate(x+(1-a)*37-depart*41,y+(1-a)*15)
    ctx.scale(scale,scale)
    ctx.globalAlpha = Math.min(1,.28+.72*a)*(1-.84*depart)
    ctx.shadowColor='#0005';ctx.shadowBlur=28;ctx.shadowOffsetY=12
    block(0,0,520,405,17,film.paper)
    ctx.shadowColor='transparent'
    words(scene.headline,23,28,32,film.ink)
    sceneArt(scene,t)
    let chipX=23
    for(const [i,label] of scene.labels.entries()){
      const w=chip(label,chipX,352,(t-.95-i*.55)/.7)
      chipX+=w+8
    }
    const bar=scene.end ? 475*ease(t/4.5) : 475*clamp(t/10)
    block(23,391,bar,3,1.5,film.accent)
    ctx.restore()
  }
  return Array.from({length:count},(_,i)=>{
    render((start+i)/fps)
    return canvas.toDataURL('image/jpeg',.86).split(',')[1]
  })
}

try {
  for (const name of selected) {
    const wav = path.resolve(soundDir, name+'.wav')
    await fs.access(wav)
    for (const mobile of formats) {
      const stem = 'public/videos/hero-explainer-'+name+(mobile?'-mobile':'')
      const render = { film: films[name], mobile, fps, mark }
      const encode = spawn(ffmpeg, [
        '-y','-v','error','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0','-i',wav,
        '-map','0:v:0','-map','1:a:0','-af','loudnorm=I=-20:TP=-2:LRA=8,afade=t=in:d=0.25,afade=t=out:st=59.1:d=0.9','-c:a','aac','-ar','48000','-b:a','96k',
        '-c:v','libx264','-preset','veryfast','-threads','3','-crf',mobile?'25':'24','-g','48','-pix_fmt','yuv420p','-movflags','+faststart',
        '-t',String(seconds),stem+'.mp4',
      ], {stdio:['pipe','inherit','inherit']})
      const done = once(encode,'exit')
      for(let i=0;i<seconds*fps;i+=12) {
        const batch=await page.evaluate(framesFor,{...render,start:i,count:Math.min(12,seconds*fps-i)})
        for(const frame of batch) {
          if(!encode.stdin.write(Buffer.from(frame,'base64'))) await once(encode.stdin,'drain')
        }
      }
      encode.stdin.end()
      if ((await done)[0]!==0) throw Error('Encoding failed: '+stem)
      const [poster]=await page.evaluate(framesFor,{...render,start:42,count:1})
      await sharp(Buffer.from(poster,'base64')).webp({quality:79}).toFile(stem+'.webp')
      console.log(stem)
    }
  }
} finally {
  await browser.close()
}
