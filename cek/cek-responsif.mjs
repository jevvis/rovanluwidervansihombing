// Monitoring responsif situs portofolio di berbagai ukuran layar (Chrome headless via CDP).
// Pakai (situs harus sedang berjalan):  node cek-responsif.mjs <url-atau-port> <folder-hasil>
//   contoh: node cek-responsif.mjs 3058 C:/.../scratchpad/resp/o58
// Hasil di <folder-hasil>: hero_<ukuran>.png (beranda ID tiap ukuran), bagian_<lebar>_<id>.png (tiap bagian di HP, tablet,
// desktop), hasil.json. Kode keluar 1 bila ada kombinasi bermasalah. Setelah itu buat lembar: python -I lembar-responsif.py <folder-hasil>
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'

// Penyesuaian Order 73: satu halaman, panel tahap diperiksa, bisa dibagi: node cek/cek-responsif.mjs 3073 <hasil> <bagian 0-2>
const [target, OUT, BAGIAN = '0', DARI = '1'] = process.argv.slice(2)
if (!target || !OUT) { console.error('Pakai: node cek-responsif.mjs <url-atau-port> <folder-hasil>'); process.exit(2) }
mkdirSync(OUT, { recursive: true })
const base = (/^\d+$/.test(target) ? `http://localhost:${target}` : target).replace(/\/$/, '')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
if (!(await fetch(base).catch(() => null))?.ok) { console.error(`${base} tidak bisa dibuka. Jalankan situsnya dulu.`); process.exit(2) }

const dbg = 9500 + Math.floor(Math.random() * 400)
const exe = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const chrome = spawn(exe, ['--headless=new', '--hide-scrollbars', `--remote-debugging-port=${dbg}`, `--user-data-dir=${tmpdir()}/resp-${dbg}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' })
let list
for (let i = 0; i < 50; i++) { try { list = await (await fetch(`http://127.0.0.1:${dbg}/json/list`)).json(); if (list.some((t) => t.type === 'page')) break } catch {} await sleep(300) }
const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl)
await new Promise((r) => (ws.onopen = r))
let id = 0
const pending = new Map()
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id) } }
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })) })
const ev = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value
const snap = async (file) => { const s = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(`${OUT}/${file}`, Buffer.from(s.result.data, 'base64')) }

await send('Page.enable')
let scriptId = null
async function setLang(lang) {
  if (scriptId) await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: scriptId })
  scriptId = (await send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('o73', '${lang}') } catch {}; document.addEventListener('DOMContentLoaded', () => document.documentElement.classList.add('intro-done', 'hero-go'))` })).result.identifier
}

// teks keluar layar, teks terpotong "...", navbar keluar/tumpang, gambar rusak atau gepeng
const AUDIT = `(() => {
  const vw = __LEBAR__ // lebar yang diminta: di mode HP, window.innerWidth ikut melebar mengikuti isi yang kepanjangan
  const out = { overflowX: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - vw, offscreen: [], truncated: [], nav: [], images: [] }
  const faded = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (+s.opacity < 0.6 || s.display === 'none' || s.visibility === 'hidden') return true } return false }
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('.print-doc, [data-intro]')) continue
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
    if (!own) continue
    const r = el.getBoundingClientRect()
    if (!r.width || !r.height || faded(el)) continue
    const label = el.textContent.trim().slice(0, 34)
    if (r.right > vw + 1.5 || r.left < -1.5) out.offscreen.push([label, Math.round(r.left), Math.round(r.right)])
    const s = getComputedStyle(el)
    if (el.scrollWidth > el.clientWidth + 1 && s.overflow !== 'visible' && s.textOverflow === 'ellipsis') out.truncated.push(label)
  }
  for (const i of document.images) {
    if (i.closest('.print-doc, [data-intro]') || !i.offsetParent) continue
    const name = (i.getAttribute('src') || '').split('/').pop()
    if (i.complete && !i.naturalWidth) { out.images.push('rusak ' + name); continue }
    if (getComputedStyle(i).objectFit === 'fill' && i.offsetWidth && i.offsetHeight && i.naturalWidth) {
      const k = (i.offsetWidth / i.offsetHeight) / (i.naturalWidth / i.naturalHeight)
      if (k < 0.97 || k > 1.03) out.images.push('gepeng ' + name)
    }
  }
  const nav = document.querySelector('header nav')
  if (nav) {
    const n = nav.getBoundingClientRect()
    const items = [...nav.querySelectorAll('a, button')].map((e) => [e, e.getBoundingClientRect()]).filter(([, b]) => b.width && b.height)
    for (const [e, b] of items) if (b.right > n.right + 1 || b.left < n.left - 1) out.nav.push('keluar navbar: ' + (e.textContent.trim() || e.getAttribute('aria-label')))
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const [a, A] = items[i], [c, C] = items[j]
      if (a.contains(c) || c.contains(a)) continue
      if (A.left < C.right - 2 && C.left < A.right - 2 && A.top < C.bottom - 2 && C.top < A.bottom - 2) out.nav.push('tumpang: ' + (a.textContent.trim() || a.getAttribute('aria-label')) + ' x ' + (c.textContent.trim() || c.getAttribute('aria-label')))
    }
  }
  return out
})()`

// hero Template 1: foto profil tidak boleh menimpa teks, teks tidak keluar tinggi layar
const OVERLAP = `(async () => { const o = [], R = (e) => e.getBoundingClientRect(), q = (x) => document.querySelector(x), atas = R(q('.atas')).bottom
  const h = R(q('.sampul h1')), s = R(q('.sampul')); if (h.top < atas - 4) o.push(['judul', 'menabrak bilah atas ' + Math.round(h.top - atas)]); if (R(q('.sampul .tombol')).bottom > innerHeight) o.push(['tombol sampul', 'di luar layar'])
  const f = R(q('.orang img')), muka = { l: f.left + f.width * .22, r: f.left + f.width * .62, b: f.top + f.height * .23 }; for (const e of document.querySelectorAll('.sampul h1,.sampul p')) { if (e.closest('.orang')) continue; const g = document.createRange(); g.selectNodeContents(e); for (const t of g.getClientRects()) if (t.right > muka.l && t.left < muka.r && t.top < muka.b && t.bottom > f.top) { o.push([e.textContent.slice(0, 20), 'menimpa wajah']); break } }
  for (let i = 0; i < 5; i++) { const l = q('#langkah-' + i); l.scrollIntoView({ behavior: 'instant' }); await new Promise((r) => setTimeout(r, 160)); const p = R(l.querySelector('.papan')), b = R(q('.tahap ol')); if (p.bottom > b.top + 2) o.push(['panel ' + i, 'menabrak bilah tahap ' + Math.round(p.bottom - b.top)]); if (p.top < atas - 6) o.push(['panel ' + i, 'menabrak bilah atas ' + Math.round(atas - p.top)]) } scrollTo({ top: 0, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 900)); return o })()`

// HP tegak, HP mendatar, tablet tegak/mendatar, laptop, desktop, 2K
const SIZES = [[320, 568], [360, 740], [390, 844], [430, 932], [667, 375], [844, 390], [768, 1024], [834, 1112], [1024, 768], [1280, 720], [1280, 1024], [1440, 820], [1536, 864], [1920, 1080], [2560, 1440]]
const SECTION_WIDTHS = [390, 768, 1440]
const results = []
for (const lang of ['id', 'en']) {
  await setLang(lang)
  for (const [w, h] of SIZES.filter((_, i) => i % +DARI === +BAGIAN)) {
    for (const path of ['/']) {
      if (path === '/contact' && ![320, 390, 768].includes(w)) continue
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: Math.min(w, h) < 500 })
      await send('Page.navigate', { url: base + path })
      await sleep(path === '/' ? 3400 : 1800)
      let overlap = []
      if (path === '/') {
        overlap = (await ev(OVERLAP)) || []
        if (lang === 'id') await snap(`hero_${w}x${h}.png`)
      }
      await ev(`(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += ${Math.round(h * 0.7)}) { window.scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 140)) } })()`)
      await sleep(900)
      const a = await ev(AUDIT.replace('__LEBAR__', String(w)))
      if (!a) throw new Error(`audit gagal: ${lang} ${w}x${h} ${path}`)
      results.push({ lang, w, h, path, overlap, ...a })
      if (path === '/' && lang === 'id' && SECTION_WIDTHS.includes(w)) {
        const ids = (await ev(`[...document.querySelectorAll('main section[id]')].map((e) => e.id)`)) || []
        for (const [n, sec] of ids.entries()) {
          await ev(`(() => { const e = document.getElementById(${JSON.stringify(sec)}); scrollTo({ top: e.getBoundingClientRect().top + scrollY, behavior: 'instant' }) })()`)
          await sleep(1100)
          await snap(`bagian_${w}_${String(n + 1).padStart(2, '0')}-${sec}.png`)
        }
      }
    }
  }
}
writeFileSync(`${OUT}/hasil-${BAGIAN}.json`, JSON.stringify(results, null, 1))
let bad = 0
for (const r of results) {
  const issues = []
  if (r.overflowX > 1) issues.push(`geser samping ${r.overflowX}px`)
  if (r.offscreen.length) issues.push('teks di luar layar: ' + r.offscreen.slice(0, 5).map((x) => `"${x[0]}" [${x[1]}..${x[2]}]`).join(', ') + (r.offscreen.length > 5 ? ` (+${r.offscreen.length - 5})` : ''))
  if (r.truncated.length) issues.push('terpotong "...": ' + [...new Set(r.truncated)].join(', '))
  if (r.images.length) issues.push('gambar: ' + [...new Set(r.images)].slice(0, 4).join(', '))
  if (r.nav.length) issues.push('navbar: ' + [...new Set(r.nav)].slice(0, 4).join('; '))
  if (r.overlap.length) issues.push('hero: ' + r.overlap.map((x) => `"${x[0]}" ${x[1]}`).join(', '))
  if (issues.length) { bad++; console.log(`${r.lang} ${r.w}x${r.h} ${r.path} -> ${issues.join(' | ')}`) }
}
console.log(`${results.length} kombinasi diuji, ${bad} bermasalah. Hasil: ${OUT}`)
ws.close(); chrome.kill()
process.exit(bad ? 1 : 0)
