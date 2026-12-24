import fs from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import sharp from 'sharp'
import { chromium } from '@playwright/test'

const fps = 24
const seconds = 60
const ffmpeg = process.env.WASLA_FFMPEG || 'ffmpeg'
const openingFilm = 'public/videos/wasla-introduction.mp4'
const soundtrack = [
  '[1:a]asetpts=N/SR/TB,asplit=3[first][second][third]',
  '[first][second]acrossfade=d=0.6[twice]',
  `[twice][third]acrossfade=d=0.6,atrim=duration=${seconds},afade=t=out:st=${seconds - 0.8}:d=0.8[audio]`,
].join(';')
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
const keepAudio = args.includes('--keep-audio')
const names = args.filter(value => value in films)
const formats = args.includes('--mobile-only') ? [true] : args.includes('--desktop-only') ? [false] : [false, true]
const selected = names.length ? names : Object.keys(films)
const portraitPath = name => '/images/hero-motion/' + name + '.webp'
const assets = [...new Set([mark, ...selected.map(portraitPath), ...selected.flatMap(name => films[name].scenes.flatMap(scene => [scene.photo, scene.screen, scene.phone].filter(Boolean)))])]
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
await page.route('https://render.wasla.local/**', async route => {
  const pathname = new URL(route.request().url()).pathname
  if (pathname === '/') {
    return route.fulfill({ contentType: 'text/html', body: '<style>@font-face{font-family:Wasla;src:url(/fonts/PlusJakartaSans-Latin.woff2);font-weight:200 800}body{margin:0}</style><canvas></canvas>' })
  }
  return route.fulfill({ contentType: pathname.endsWith('.woff2') ? 'font/woff2' : 'image/webp', body: await fs.readFile('public' + pathname) })
})
await page.goto('https://render.wasla.local')
await page.evaluate(async paths => {
  await document.fonts.load('760 48px Wasla')
  window.filmImages = Object.fromEntries(await Promise.all(paths.map(async pathname => {
    const image = new Image()
    image.src = pathname
    await image.decode()
    return [pathname, image]
  })))
}, assets)

function framesFor({ film, mobile, start, count, fps, mark, talent }) {
  const canvas = document.querySelector('canvas')
  const [width, height] = mobile ? [432, 768] : [1152, 648]
  const [pixelWidth, pixelHeight] = mobile ? [1080, 1920] : [2560, 1440]
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth
    canvas.height = pixelHeight
  }
  const ctx = canvas.getContext('2d', { alpha: false })
  const images = window.filmImages
  const cuts = [0, 7.5, 17, 27.5, 38, 49, 60]
  const clamp = p => Math.min(1, Math.max(0, p))
  const land = p => 1 - Math.pow(1 - clamp(p), 4)
  const ease = p => { const q = clamp(p); return q*q*(3-2*q) }
  const glyphs = {
    window: new Path2D('M3 4h18v16H3zM3 8h18m-15-2h.01m3 0h.01'),
    code: new Path2D('m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-3 16'),
    document: new Path2D('M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6'),
    grid: new Path2D('M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z'),
    phone: new Path2D('M7 3h10v18H7zm3 15h4'),
    router: new Path2D('M3 15h18v5H3zm4 2.5h.01m4 0h.01M7 10a7 7 0 0 1 10 0m-12-3a10 10 0 0 1 14 0m-9 5a3 3 0 0 1 4 0'),
    globe: new Path2D('M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3c4 4 4 14 0 18-4-4-4-14 0-18Z'),
    shield: new Path2D('m12 3 8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6zm-4 9 3 3 5-6'),
    check: new Path2D('M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0Zm5 0 3 3 5-6'),
    briefcase: new Path2D('M3 8h18v12H3zM8 8V4h8v4M3 13h18m-10 0v2h2v-2'),
    coin: new Path2D('M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0Zm9-5v10m3-8h-4a1.5 1.5 0 0 0 0 3h2a1.5 1.5 0 0 1 0 3H9'),
  }

  function icon(name, x, y, size, color) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(size/24, size/24)
    ctx.strokeStyle = color
    ctx.lineWidth = 1.65
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.stroke(glyphs[name])
    ctx.restore()
  }

  function labelIcon(value) {
    if (/anggaran|budget|penawaran/i.test(value)) return 'coin'
    if (/router|alur/i.test(value)) return 'router'
    if (/internet|website/i.test(value)) return 'globe'
    if (/aman|sandi|tautan|autentikasi/i.test(value)) return 'shield'
    if (/baca|materi|ajukan|cetak|brief/i.test(value)) return 'document'
    if (/css|html|javascript|coba|latihan/i.test(value)) return 'code'
    if (/magang|lowongan|intern|karier|profil/i.test(value)) return 'briefcase'
    if (/ponsel|perangkat/i.test(value)) return 'phone'
    if (/dashboard|jadwal|cakupan|operasi/i.test(value)) return 'grid'
    if (/uji|cek|kuis|periksa|absensi/i.test(value)) return 'check'
    return 'window'
  }

  function round(x, y, w, h, radius, color) {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, radius)
    ctx.fillStyle = color
    ctx.fill()
  }

  function text(value, x, y, size, color, maxWidth = 505, weight = 620) {
    ctx.font = weight + ' ' + size + 'px Wasla'
    const measured = ctx.measureText(value).width
    if (measured > maxWidth) ctx.font = weight + ' ' + Math.floor(size * maxWidth / measured) + 'px Wasla'
    ctx.textBaseline = 'top'
    ctx.fillStyle = color
    ctx.fillText(value, x, y)
  }

  function typeIn(value, x, y, size, color, progress, maxWidth = 505) {
    const a = land(progress)
    if (a <= 0) return
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - 3, y - 2, maxWidth + 6, size * 1.24)
    ctx.clip()
    text(value, x, y + (1-a) * size * 1.25, size, color, maxWidth, 770)
    ctx.restore()
  }

  function portraitHeadline(value, progress) {
    const size = 44
    ctx.font = '770 ' + size + 'px Wasla'
    const rows = ['']
    for (const word of value.split(' ')) {
      const index = rows.length - 1
      const line = rows[index] ? rows[index] + ' ' + word : word
      if (ctx.measureText(line).width > 358 && rows[index]) rows.push(word)
      else rows[index] = line
    }
    rows.forEach((row, index) => typeIn(row, 36, 427 + index * 51, size, '#fff9ef', progress - index * .15, 358))
  }

  function photo(source, x, y, w, h, radius, focus = .5, top = false) {
    const image = images[source]
    const sizing = Math.max(w / image.width, h / image.height)
    const iw = w / sizing
    const ih = h / sizing
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, radius)
    ctx.clip()
    ctx.drawImage(image, (image.width-iw)*focus, top ? 0 : (image.height-ih)*.42, iw, ih, x, y, w, h)
    ctx.restore()
  }

  function labelWidth(value, size) {
    ctx.font = '620 ' + size + 'px Wasla'
    return Math.ceil(ctx.measureText(value).width) + size + 28
  }

  function label(value, x, y, angle, progress, color, background, size = 25, aligned = false) {
    const a = land(progress)
    if (a <= 0) return
    ctx.save()
    ctx.translate(x+(aligned ? 0 : (1-a)*29), y+(1-a)*(aligned ? 8 : 25))
    ctx.rotate(angle)
    ctx.globalAlpha *= a
    const textX = size + 15
    const w = labelWidth(value, size)
    const h = size + 16
    round(0, 0, w, h, 8, background)
    icon(labelIcon(value), 9, (h - size) / 2, size, color)
    ctx.textBaseline = 'middle'
    ctx.fillStyle = color
    ctx.fillText(value, textX, h / 2)
    ctx.restore()
  }

  function line(x, y, x2, y2, stroke, thickness = 2) {
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x2, y2)
    ctx.strokeStyle = stroke
    ctx.lineWidth = thickness
    ctx.lineCap = 'round'
    ctx.stroke()
  }

  function fieldPath(progress, lean) {
    const shift = 175 * (1-land(progress))
    ctx.beginPath()
    ctx.moveTo(128 + shift, 44)
    ctx.lineTo(552 + shift, 10 + lean)
    ctx.lineTo(552 + shift, 395)
    ctx.lineTo(179 + shift, 354 + lean)
    ctx.lineTo(45 + shift, 264)
    ctx.closePath()
  }

  function planarField(color, progress, lean = 0) {
    fieldPath(progress, lean)
    ctx.fillStyle=color
    ctx.fill()
  }

  function fieldTitle(value, x, y, size, progress, fieldProgress, lean = 0, maxWidth = 505) {
    typeIn(value, x, y, size, '#fff8ee', progress, maxWidth)
    ctx.save()
    fieldPath(fieldProgress, lean)
    ctx.clip()
    typeIn(value, x, y, size, film.ink, progress, maxWidth)
    ctx.restore()
  }

  function subject(t, length, scene, useCutout) {
    const a = land(t /.8)
    const drift = Math.sin(t * .55) * 9
    planarField(film.paper, t /.65, 24)
    if (!mobile) fieldTitle(scene.headline, 29, 43, 58, (t-.18)/.76, t/.65, 24, 490)
    if (useCutout) {
      const image = images[talent]
      const scale = Math.min(401 / image.width, 372 / image.height) * (.92 + a*.08)
      const w = image.width * scale
      const h = image.height * scale
      ctx.save()
      ctx.translate(318+drift+(1-a)*77, 207+(1-a)*32)
      ctx.rotate(-.05+.1*(1-a)+Math.sin(t*.45)*.025)
      ctx.globalAlpha *= a
      ctx.shadowColor = '#18232158'
      ctx.shadowBlur = 30
      ctx.shadowOffsetY = 14
      ctx.drawImage(image,-w*.48,-h*.49,w,h)
      ctx.restore()
    } else {
      ctx.save()
      ctx.translate(268+drift,226+(1-a)*50)
      ctx.rotate(-.1+.13*ease(t/length))
      photo(scene.photo,-215,-127,430,254,5,.72)
      ctx.restore()
    }
    const points = [[16,235,-.13],[339,283,.09],[165,348,-.035]]
    scene.labels.forEach((item,i)=>{
      const [x,y,angle] = points[i]
      label(item,x+(i===0?drift:-drift),y,angle,(t-.95-i*.45)/.6,i===1?film.ink:'#fff8ed',i===1?film.paper:film.ink)
    })
  }

  function screen(scene, t) {
    const a=land(t/.72)
    const veryLate=ease((t-5.2)/1.5)
    planarField(film.paper,t/.65,-23)
    if (!mobile) fieldTitle(scene.headline, 21, 27, 49, (t-.23)/.78, t/.65, -23)
    ctx.save()
    ctx.translate(278+(1-a)*115-veryLate*19,223+(1-a)*51)
    ctx.transform(1,.018,-.085,1,0,0)
    ctx.rotate(-.115+veryLate*.08)
    ctx.shadowColor='#0008'
    ctx.shadowBlur=31
    ctx.shadowOffsetY=15
    round(-213,-109,425,223,10,'#161b1d')
    ctx.shadowColor='transparent'
    ctx.save()
    ctx.beginPath()
    ctx.rect(-206,-91,412,199*land((t-.25)/.8))
    ctx.clip()
    photo(scene.screen,-206,-91,411,198,4,.5,true)
    ctx.restore()
    ctx.restore()
    if(scene.phone){
      const b=land((t-1.25)/.66)
      ctx.save()
      ctx.translate(439+(1-b)*65+veryLate*8,263+(1-b)*49)
      ctx.rotate(.13-veryLate*.17)
      ctx.globalAlpha*=b
      round(-49,-112,98,205,14,'#161b1d')
      photo(scene.phone,-43,-104,86,189,9,.5,true)
      ctx.restore()
    }
    const gap = 12
    const size = 20
    const widths = scene.labels.map(value => labelWidth(value, size))
    const groupWidth = widths.reduce((total, width) => total + width, 0) + gap * (widths.length - 1)
    let x = Math.max(22, (520 - groupWidth) / 2)
    const y = scene.phone ? 374 : 365
    scene.labels.forEach((value, i) => {
      label(value, x, y, 0, (t - 1.95 - i * .30) / .52, film.ink, film.paper, size, true)
      x += widths[i] + gap
    })
  }

  function editor(scene,t){
    const a=land(t/.7)
    planarField(film.paper,t/.8,13)
    if (!mobile) fieldTitle(scene.headline,25,36,48,(t-.25)/.7,t/.8,13)
    ctx.save()
    ctx.translate(42+(1-a)*116,124)
    ctx.rotate(-.075)
    round(0,0,329,221,11,'#182923')
    text('index.html',20,14,16,'#b6d5c1',295)
    const code=['<main>','  <h1>Halo, dunia!</h1>','  <p>Website pertamaku.</p>','</main>']
    code.forEach((value,i)=>{
      const a=clamp((t-.55-i*.62)/1.22)
      ctx.font='21px Consolas'
      ctx.fillStyle=i===1?'#ffd8a7':'#edf7dc'
      ctx.fillText(value.slice(0,Math.floor(value.length*a)),22,60+i*32)
    })
    ctx.restore()
    const b=land((t-2.1)/.78)
    if(b>0){
      ctx.save()
      ctx.translate(306+(1-b)*75,191+(1-b)*38)
      ctx.rotate(.09)
      ctx.globalAlpha*=b
      round(0,0,223,157,7,'#fffdf7')
      text('Halo, dunia!',19,40,29,film.ink,189)
      text('Website pertamaku.',20,84,15,film.ink,186)
      ctx.restore()
    }
    scene.labels.forEach((value,i)=>label(value,33+i*120,363,i*.04-.06,(t-2-i*.55)/.6,film.ink,film.paper,21))
  }

  function list(scene,t){
    const lead=land(t/.65)
    ctx.save()
    ctx.translate(270+(1-lead)*136,209+(1-lead)*34)
    ctx.rotate(-.12+.12*ease(t/6))
    ctx.fillStyle=film.paper
    ctx.beginPath()
    ctx.moveTo(-227,-112);ctx.lineTo(253,-139);ctx.lineTo(214,138);ctx.lineTo(-244,173);ctx.closePath();ctx.fill()
    ctx.restore()
    if (!mobile) typeIn(scene.headline,27,22,48,'#fff9ef',(t-.16)/.71)
    for(const [i,value] of scene.list.entries()){
      const a=land((t-.65-i*.68)/.57)
      const emphasis=ease((t-4-i*.65)/.4)
      ctx.save();ctx.globalAlpha*=a
      const x=32+i*19+(1-a)*72, y=124+i*74
      ctx.translate(x,y)
      ctx.rotate(-.045+i*.035)
      const bg=emphasis > .5 ? film.ink : '#fffdf8'
      const fg=emphasis > .5 ? '#fffdf8' : film.ink
      round(0,0,447-i*15,60,7,bg)
      icon(labelIcon(value), 13, 16, 28, emphasis > .5 ? film.paper : film.ink)
      text(value,55,10,29,fg,374-i*15)
      ctx.restore()
    }
    label(scene.labels[0],253,355,.07,(t-2.75)/.65,'#fffaf3',film.ink,20)
  }

  function flow(scene,t){
    const a=land(t/.7)
    if (!mobile) typeIn(scene.headline,23,37,53,'#fff9ef',(t-.16)/.77)
    const nodes=[[83,236],[265,169],[444,232]]
    let previous=null
    for(const [i,value] of scene.flow.entries()){
      const [x,y]=nodes[i], p=land((t-.9-i*.72)/.66)
      if(previous) {
        const [px,py]=previous
        line(px,py,px+(x-px)*p,py+(y-py)*p,film.paper,3)
      }
      ctx.save();ctx.globalAlpha*=p
      ctx.translate(x+(1-p)*21,y+(1-p)*31)
      ctx.rotate(-.11+.1*i)
      const highlight=ease((t-3.5-i*.7)/.45)
      ctx.beginPath();ctx.arc(0,0,58,0,Math.PI*2);ctx.fillStyle=highlight>.5?film.ink:film.paper;ctx.fill()
      ctx.beginPath();ctx.arc(0,0,45+(1-a)*7,0,Math.PI*2);ctx.strokeStyle=highlight>.5?film.paper:film.ink;ctx.lineWidth=2;ctx.stroke()
      const ink=highlight>.5?'#fffaf1':film.ink
      icon(labelIcon(value), -14, -30, 28, ink)
      ctx.textAlign='center'
      text(value,0,4,19,ink,86)
      ctx.restore()
      previous=[x,y]
    }
    label(scene.labels[0],43,346,-.045,(t-2.65)/.7,film.ink,film.paper,23)
  }

  function end(scene,t) {
    const a=land(t/.82)
    planarField(film.paper,t/.75,10)
    const logo=images[mark]
    const w=196+(1-a)*34
    ctx.save()
    ctx.globalAlpha*=a
    ctx.translate(294,178+(1-a)*41)
    ctx.rotate(-.08*(1-a))
    ctx.drawImage(logo,-w/2,-w*logo.height/logo.width/2,w,w*logo.height/logo.width)
    ctx.restore()
    if (!mobile) fieldTitle(scene.headline,24,253,53,(t-.58)/.8,t/.75,10)
    label(scene.labels[0],95,338,-.035,(t-1.4)/.72,'#fff9ef',film.ink,23)
  }

  function render(time){
    ctx.setTransform(pixelWidth/width,0,0,pixelHeight/height,0,0)
    const index=cuts.findLastIndex(mark=>mark<=time)
    const scene=film.scenes[index]
    const t=time-cuts[index], length=cuts[index+1]-cuts[index]
    const a=land(t/.56), exit=ease((t-length+.43)/.43)
    const backdrop=ctx.createLinearGradient(0,height,width,0)
    backdrop.addColorStop(0,'#101517')
    backdrop.addColorStop(1,film.ink)
    ctx.fillStyle=backdrop
    ctx.fillRect(0,0,width,height)
    ctx.save()
    const scale = mobile ? .68 : 1.02
    ctx.translate((mobile?24:580)+(1-a)*17-exit*73,mobile?84:111)
    ctx.scale(scale,scale)
    ctx.globalAlpha=(.35+.65*a)*(1-.93*exit)
    if(scene.photo)subject(t,length,scene,index===0)
    else if(scene.screen)screen(scene,t)
    else if(scene.editor)editor(scene,t)
    else if(scene.list)list(scene,t)
    else if(scene.flow)flow(scene,t)
    else end(scene,t)
    ctx.restore()
    if (mobile) {
      ctx.save()
      ctx.globalAlpha = 1 - exit
      portraitHeadline(scene.headline, (t-.22)/.78)
      const logo = images[mark]
      ctx.globalAlpha *= land((t-.6)/.8)
      ctx.drawImage(logo,36,677,58,58*logo.height/logo.width)
      ctx.restore()
    }
  }

  return Array.from({length:count},(_,i)=>{
    render((start+i)/fps)
    return canvas.toDataURL('image/jpeg',.93).split(',')[1]
  })
}

try {
  for (const name of selected) {
    for (const mobile of formats) {
      const variant = name + (mobile ? '-mobile' : '')
      const stem = 'public/videos/hero-motion-icons-' + variant
      const output = stem + '.mp4'
      const posterPath = stem + '.webp'
      const encoded = keepAudio ? stem + '.revised.mp4' : output
      const audio = keepAudio
        ? ['-i',output,'-map','0:v:0','-map','1:a:0','-c:a','copy']
        : ['-i',openingFilm,'-filter_complex',soundtrack,'-map','0:v:0','-map','[audio]','-c:a','aac','-ar','48000','-b:a','144k']
      const render = { film: films[name], mobile, fps, mark, talent: portraitPath(name) }
      const encode = spawn(ffmpeg, [
        '-y','-v','error','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0',...audio,
        '-c:v','libx264','-preset','veryfast','-threads','2','-crf',mobile?'23':'22','-g','48','-pix_fmt','yuv420p','-movflags','+faststart',
        '-t',String(seconds),encoded,
      ], {stdio:['pipe','inherit','inherit']})
      const done = once(encode,'exit')
      for(let i=0;i<seconds*fps;i+=12) {
        const batch=await page.evaluate(framesFor,{...render,start:i,count:Math.min(12,seconds*fps-i)})
        for(const frame of batch) {
          if(!encode.stdin.write(Buffer.from(frame,'base64'))) await once(encode.stdin,'drain')
        }
      }
      encode.stdin.end()
      if ((await done)[0]!==0) throw Error('Encoding failed: '+output)
      if (keepAudio) await fs.rename(encoded, output)
      const [poster]=await page.evaluate(framesFor,{...render,start:62,count:1})
      await sharp(Buffer.from(poster,'base64')).resize({width:mobile?720:1440}).webp({quality:82}).toFile(posterPath)
      console.log(output)
    }
  }
} finally {
  await browser.close()
}
