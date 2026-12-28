// Rekam intro lalu guliran halus seluruh halaman situs yang sedang berjalan. Pakai: node rekam-video.mjs <port> <folder-bingkai>
// Hasil: bingkai JPEG + list.txt (durasi tiap bingkai) untuk ffmpeg concat (lihat SKILL.md Langkah 9).
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const port0 = process.argv[2] || '3000'
const out = process.argv[3]
const port = 9385
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, '--hide-scrollbars', '--lang=id-ID', '--force-device-scale-factor=1.5', '--window-size=1280,720', `--user-data-dir=${process.env.TEMP}/rek10-${Date.now()}`, 'about:blank'], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let target
for (let i = 0; i < 50 && !target; i++) { await sleep(300); target = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null) }
const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((r) => (ws.onopen = r))
let id = 0
const wait = new Map(), frames = [], errors = []
const send = (method, params = {}) => new Promise((r) => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })) })
ws.onmessage = (e) => {
  const m = JSON.parse(e.data)
  if (m.id && wait.has(m.id)) wait.get(m.id)(m.result)
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text)
  if (m.method === 'Page.screencastFrame') { frames.push({ t: m.params.metadata.timestamp, data: m.params.data }); send('Page.screencastFrameAck', { sessionId: m.params.sessionId }) }
}
await send('Page.enable'); await send('Runtime.enable'); await send('Emulation.setLocaleOverride', { locale: 'id-ID' }).catch(() => {})
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1.5, mobile: false })
await send('Page.startScreencast', { format: 'jpeg', quality: 95, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 })
await send('Page.navigate', { url: `http://localhost:${port0}/` })
await sleep(5200)
// bagian pendek dipusatkan; bagian tinggi ditampilkan dari atas lalu digulir sampai bawah
const hasil = await send('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(async () => {
  document.documentElement.style.scrollBehavior = 'auto'
  const halus = (t) => t * t * (3 - 2 * t)
  const jeda = (ms) => new Promise((r) => setTimeout(r, ms))
  const geser = (b, lama) => new Promise((done) => { const a = scrollY, t0 = performance.now(); const f = (n) => { const t = Math.min(1, (n - t0) / lama); scrollTo(0, a + (b - a) * halus(t)); t < 1 ? requestAnimationFrame(f) : done() }; requestAnimationFrame(f) })
  let kedua = 0
  for (const [i, s] of [...document.querySelectorAll('section[id]')].entries()) {
    if (i === 0) { const isi = (e, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })) }
      for (let k = 0; k < 5; k++) { const l = document.querySelector('#langkah-' + k); await geser(l.getBoundingClientRect().top + scrollY + innerHeight * 0.11, 1700); await jeda(k === 4 ? 2200 : 900)
        if (k === 2) { const [a, b] = l.querySelectorAll('input'); for (let n = 1; n <= 40; n++) { isi(a, 0.1 + 0.32 * n / 40); await jeda(32) } for (let n = 1; n <= 40; n++) { isi(b, -0.3 * n / 40); await jeda(32) } await jeda(1100) } }
      continue }
    const h = s.offsetHeight, atas = s.getBoundingClientRect().top + scrollY, maks = document.body.scrollHeight - innerHeight
    const tinggi = h > innerHeight + 40
    await geser(Math.min(tinggi ? atas : atas - (innerHeight - h) / 2, maks), 900)
    await jeda(1000)
    if (i === 0) kedua = Date.now() / 1000
    if (tinggi) {
      const sisa = Math.min(s.getBoundingClientRect().top + scrollY + h - innerHeight, maks) - scrollY
      if (sisa > 20) { await geser(scrollY + sisa, Math.max(900, sisa * 1.75)); await jeda(700) }
    }
  }
  await jeda(900)
  return kedua
})()` })
await send('Page.stopScreencast')
let list = ''
frames.forEach((f, i) => {
  const name = `f${String(i).padStart(5, '0')}.jpg`
  writeFileSync(`${out}/${name}`, Buffer.from(f.data, 'base64'))
  const next = frames[i + 1]?.t ?? f.t + 1
  list += `file '${name}'\nduration ${Math.max(0.016, next - f.t).toFixed(3)}\n`
})
writeFileSync(`${out}/list.txt`, list)
console.log(frames.length, 'bingkai, galat', errors.length, 'potong', (hasil.result.value - frames[0].t).toFixed(2))
chrome.kill()
process.exit(0)
