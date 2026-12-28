// Buat PDF portofolio (ID/EN) dan CV contoh. Situs harus jalan di port 3073: node alat/buat-pdf.mjs
import { spawn } from 'node:child_process'
import fs from 'node:fs'
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms))
const port = 9300 + Math.floor(Math.random() * 90)
const c = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${process.cwd()}/alat/profil/pdf`, '--no-first-run', 'about:blank'], { stdio: 'ignore' })
let l; for (let i = 0; i < 50; i++) { try { l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (l.length) break } catch {} await tunggu(200) }
const ws = new WebSocket(l.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r))
let id = 0; const p = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) p.get(m.id)?.(m.result) }
const kirim = (method, params = {}) => new Promise((r) => { p.set(++id, r); ws.send(JSON.stringify({ id, method, params })) })
const jalankan = async (expression) => (await kirim('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.value
async function cetak(url, keluar, opsi) {
  await kirim('Page.navigate', { url }); await tunggu(2500)
  await jalankan(`Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode().catch(()=>{})})).then(()=>document.fonts.ready).then(()=>1)`); await tunggu(800)
  // Semua gambar wajib selesai dimuat; bila tidak, gagal terang-terangan daripada menghasilkan PDF bolong
  const sisa = await jalankan(`(async()=>{for(let n=0;n<100;n++){const r=[...document.images].filter(i=>!i.complete||!i.naturalWidth);if(!r.length)return '';r.forEach(i=>{if(i.complete)i.src=i.src});await new Promise(q=>setTimeout(q,300))}return [...document.images].filter(i=>!i.naturalWidth).map(i=>i.src).join(' ')})()`); if (sisa) throw new Error('gambar gagal dimuat: ' + sisa)
  // Foto diubah ke JPEG supaya PDF ringan (WebP disimpan tanpa kompresi oleh Chrome)
  await jalankan(`(async()=>{for(const i of document.images){if(!i.src.endsWith('.webp'))continue;const k=document.createElement('canvas');const z=Math.min(1,1500/i.naturalWidth),g=k.getContext('2d');k.width=i.naturalWidth*z;k.height=i.naturalHeight*z;g.drawImage(i,0,0,k.width,k.height);const a=g.getImageData(0,0,k.width,k.height).data;let bening=false;for(let q=3;q<a.length;q+=400)if(a[q]<250){bening=true;break}if(bening){const y=Math.min(1,640/i.naturalWidth);k.width=i.naturalWidth*y;k.height=i.naturalHeight*y;g.drawImage(i,0,0,k.width,k.height);i.src=k.toDataURL('image/png');await i.decode();continue}i.src=k.toDataURL('image/jpeg',.86);await i.decode()}for(const e of document.querySelectorAll('.alasan')){const m=getComputedStyle(e).backgroundImage.match(/url\\("(.+?webp)/);if(!m)continue;const i=new Image();i.src=m[1];await i.decode();const k=document.createElement('canvas');k.width=1440;k.height=1440*i.naturalHeight/i.naturalWidth;k.getContext('2d').drawImage(i,0,0,k.width,k.height);e.style.backgroundImage='url('+k.toDataURL('image/jpeg',.84)+')'}return 1})()`)
  const r = await kirim('Page.printToPDF', { printBackground: true, preferCSSPageSize: true, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0, ...opsi }); fs.writeFileSync(keluar, Buffer.from(r.data, 'base64')); console.log(keluar, fs.statSync(keluar).size)
}
await kirim('Page.enable')
await kirim('Emulation.setDeviceMetricsOverride', { width: 1440, height: 810, deviceScaleFactor: 1, mobile: false })
for (const l of ['id', 'en']) await cetak(`http://localhost:3073/cetak?lang=${l}`, `public/Portofolio_Rovan_${l.toUpperCase()}.pdf`, { paperWidth: 1440 / 96, paperHeight: 810 / 96 })
c.kill(); process.exit(0)
