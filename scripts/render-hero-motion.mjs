import fs from 'node:fs/promises'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from '@playwright/test'

const fps = 24
const duration = 5
const ffmpeg = process.env.WASLA_FFMPEG || 'ffmpeg'
const work = '/images/projects/showcase/'
const photo = '/images/hero-photos/'
const filmFrames = [
  work+'mahameru-baja-indonesia-beranda.webp',
  work+'surat-pengantar-digital-cimuning-beranda.webp',
  work+'siak-mutiara-hikmah-yayasan-dashboard.webp'
]
const panels = {
  welcome: { image: photo+'about.webp', frames: [work+'digital-multi-sinergy-beranda.webp',work+'mahameru-baja-indonesia-seluler.webp'], tint: '#303b3c' },
  learning: { image: photo+'learning.webp', frames: [], tint: '#393c31' },
  career: { image: photo+'careers.webp', frames: [], tint: '#3a3533' },
  offer: { image: photo+'packages.webp', frames: [work+'kbihu-bani-saleh-beranda.webp',work+'digital-multi-sinergy-seluler.webp'], tint: '#413a34' },
}
const mark = '/images/brand/wasla-orbit.webp'
const assets = [...new Set([mark,...filmFrames,...Object.values(panels).flatMap(item=>[item.image,...item.frames])])]
const browser = await chromium.launch({channel:'chrome'})
const mime = file => file.endsWith('.woff2') ? 'font/woff2' : 'image/webp'
const page = await browser.newPage()
await page.route('https://render.wasla.local/**', async route => {
  const path = new URL(route.request().url()).pathname
  if (path==='/') return route.fulfill({contentType:'text/html',body:'<style>@font-face{font-family:Poppins;src:url(/fonts/Poppins-SemiBold.woff2)}body{margin:0}</style><canvas></canvas>'})
  return route.fulfill({contentType:mime(path),body:await fs.readFile('public'+path)})
})
await page.goto('https://render.wasla.local')
await page.evaluate(async paths=>{
  await document.fonts.load('30px Poppins')
  const records = await Promise.all(paths.map(async path=>{
    const img = new Image()
    img.src = path
    await img.decode()
    return [path,img]
  }))
  window.motionImages = Object.fromEntries(records)
},assets)

function draw({name,mobile,start,count,fps,panels,filmFrames,mark}) {
  const canvas = document.querySelector('canvas')
  const [W,H] = mobile ? [432,864] : [1280,768]
  canvas.width=W; canvas.height=H
  const ctx=canvas.getContext('2d',{alpha:false})
  const media=window.motionImages
  const clamp=v=>Math.min(1,Math.max(0,v))
  const ease=v=>1-Math.pow(1-clamp(v),4)
  const smooth=v=>{const x=clamp(v);return x*x*(3-2*x)}
  const paint=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  function photoAt(path,x,y,w,h,focus=.5) {
    const img=media[path]
    const scale=Math.max(w/img.width,h/img.height)
    const iw=w/scale,ih=h/scale
    ctx.drawImage(img,(img.width-iw)*focus,(img.height-ih)*.5,iw,ih,x,y,w,h)
  }
  function tile(path,x,y,w,h,{phone=false,photo=false,opacity=1,shift=0}={}) {
    if (opacity<=0) return
    ctx.save()
    ctx.globalAlpha=opacity
    ctx.translate(x+w/2+shift,y+h/2)
    ctx.transform(1,0,photo?-.055:0,1,0,0)
    const radius=phone?14:9
    ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=28;ctx.shadowOffsetY=14
    ctx.fillStyle=photo?'#bbb1a3':'#1a1d1e'
    ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,radius);ctx.fill()
    ctx.shadowColor='transparent'
    ctx.beginPath()
    const bezel=phone?6:photo?0:6
    const bar=phone?8:photo?0:17
    ctx.roundRect(-w/2+bezel,-h/2+bar,w-2*bezel,h-bar-bezel,Math.max(5,radius-bezel))
    ctx.clip()
    photoAt(path,-w/2+bezel,-h/2+bar,w-2*bezel,h-bar-bezel,photo ? .68 : .5)
    ctx.restore()
  }
  function maskedWords(lines,x,y,step,size,progress) {
    ctx.textBaseline='top';ctx.font=size+'px Poppins'
    for(const [i,line] of lines.entries()){
      const a=ease(progress-i*.17)
      if(a<=0)continue
      ctx.save()
      ctx.beginPath();ctx.rect(x-2,y+i*step,W-x,step);ctx.clip()
      ctx.fillStyle=i? '#d6cabc':'#faf7f0'
      ctx.fillText(line,x,y+i*step+step*(1-a))
      ctx.restore()
    }
  }
  function background(a,b) {
    const color=ctx.createLinearGradient(0,H,W,0)
    color.addColorStop(0,a);color.addColorStop(1,b);paint(color,0,0,W,H)
  }
  function opener(t) {
    background('#121717','#353932')
    const beats = [
      { at:0, path:filmFrames[0], lines:['Website untuk','bisnis Anda.'] },
      { at:2.55, path:filmFrames[1], lines:['Layanan digital','untuk warga.'] },
      { at:5.1, path:filmFrames[2], lines:['Sistem yang','mendukung sekolah.'] }
    ]
    if(t>=7.65){
      const a=ease((t-7.65)/.65),img=media[mark], w=mobile?126:158, h=w*img.height/img.width
      ctx.save();ctx.globalAlpha=a;ctx.drawImage(img,(W-w)/2,H*.39-(1-a)*20,w,h);ctx.restore()
      ctx.textAlign='center';ctx.textBaseline='top';ctx.font=(mobile?30:44)+'px Poppins'
      ctx.fillStyle='rgba(250,247,240,'+a+')';ctx.fillText('Wasla Informatika',W/2,H*.55+(1-a)*18);ctx.textAlign='start'
      return
    }
    const beat=beats.findLast(item=>item.at<=t)
    const local=t-beat.at
    const x=mobile?64:68,y=mobile?H*.57:H*.36
    const arrive=ease(local/.62)
    const depart=smooth((local-2.18)/.36)
    const props=mobile?[51,170,330,221]:[605,200,565,325]
    tile(beat.path,...props,{shift:45*(1-arrive)-36*depart,opacity:(.15+.85*arrive)*(1-depart)})
    ctx.save();ctx.globalAlpha=1-depart
    maskedWords(beat.lines,x,y,mobile?45:67,mobile?30:56,local/.63)
    ctx.restore()
  }
  function chapter(t) {
    const item=panels[name]
    background('#161817',item.tint)
    const p=t/5
    const pulse=(1-Math.cos(p*Math.PI*2))/2
    if(item.frames.length){
      const base=mobile?[34,129,364,215]:[656,205,526,315]
      const detail=mobile?[300,176,91,158]:[1070,323,119,214]
      const photo=mobile?[43,97,358,237]:[681,151,483,343]
      tile(item.image,...photo,{photo:true,shift:20-30*pulse,opacity:.48})
      tile(item.frames[0],...base,{shift:-11+31*pulse})
      tile(item.frames[1],...detail,{phone:true,shift:15-26*pulse})
    }else{
      const lead=mobile?[32,108,372,257]:[660,133,524,464]
      const detail=mobile?[66,146,335,205]:[697,176,472,355]
      tile(item.image,...lead,{photo:true,shift:-21+40*pulse,opacity:.40})
      const [x,y,w,h]=detail
      ctx.save()
      const phase=smooth(pulse)
      const edge=w*(.24+.78*phase)
      ctx.beginPath();ctx.rect(x-26,y-38,edge+42,h+85);ctx.clip()
      tile(item.image,x,y,w,h,{photo:true,shift:18-30*phase})
      ctx.restore()
      ctx.save()
      ctx.globalAlpha=.35*(1-phase)
      tile(item.image,x,y,w,h,{photo:true,shift:18})
      ctx.restore()
    }
  }
  const frames=[]
  for(let index=start;index<start+count;index++){
    ctx.setTransform(1,0,0,1,0,0)
    const t=index/fps
    if(name==='film')opener(t+.43);else chapter(t)
    frames.push(canvas.toDataURL('image/jpeg',.91).split(',')[1])
  }
  return frames
}

try {
 const requested = process.argv.slice(2).filter(arg=>arg!=='--mobile-only')
 const formats = process.argv.includes('--mobile-only') ? [true] : [false,true]
 for(const name of ['film',...Object.keys(panels)].filter(name=>!requested.length||requested.includes(name))) for(const mobile of formats){
   const stem='public/videos/hero-motion-'+name+(mobile?'-mobile':'')
   const frames=(name==='film'?10:duration)*fps
   const child=spawn(ffmpeg,['-y','-v','error','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-threads','3','-crf',mobile?'23':'22','-pix_fmt','yuv420p','-movflags','+faststart',stem+'.mp4'],{stdio:['pipe','inherit','inherit']})
   const done=once(child,'exit')
   for(let i=0;i<frames;i+=8){
     const batch=await page.evaluate(draw,{name,mobile,start:i,count:Math.min(8,frames-i),fps,panels,filmFrames,mark})
     for(const frame of batch) if(!child.stdin.write(Buffer.from(frame,'base64'))) await once(child.stdin,'drain')
   }
   child.stdin.end()
   if((await done)[0]!==0)throw Error('Failed '+stem)
   const [poster]=await page.evaluate(draw,{name,mobile,start:name==='film'?0:43,count:1,fps,panels,filmFrames,mark})
   const {default:sharp}=await import('sharp')
   await sharp(Buffer.from(poster,'base64')).resize({width:mobile?432:1100}).webp({quality:80}).toFile(stem+'.webp')
   console.log(stem)
 }
} finally {
 await browser.close()
}
