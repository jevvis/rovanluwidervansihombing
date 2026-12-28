// Pemeriksa isi: kata terlarang, data wajib, berkas rujukan, dan dua bahasa. node cek/cek-isi.mjs
import fs from 'node:fs'
const c = JSON.parse(fs.readFileSync('cek/cek-config.json', 'utf8')), m = [], isi = {}
for (const d of ['app', 'components', 'lib']) for (const f of fs.readdirSync(d, { recursive: true })) { const p = d + '/' + String(f).replaceAll('\\', '/'); if (/\.(tsx?|css)$/.test(p)) isi[p] = fs.readFileSync(p, 'utf8') }
for (const [p, s] of Object.entries(isi)) for (const k of c.terlarang) if (s.toLowerCase().includes(k.toLowerCase())) m.push(`${p}: kata terlarang "${k}"`)
const data = isi['lib/data.ts']; for (const w of c.wajib) if (!data.includes(w)) m.push('data wajib tidak ada: ' + w)
const f = new Set([...Object.values(isi).join().matchAll(/\/galeri\/([\w-]+\.webp)/g)].map((x) => x[1])); for (const x of data.matchAll(/'(s-[\w-]+)'/g)) f.add(x[1] + '.webp'); for (const x of ['tawar', 'belawan', 'kunjungan', 'desalinasi', 'lab', 'lap-impeller', 'lap-kanal', 'lap-baut', 'robot-1', 'robot-2', 'robot-3', 'robot-4']) f.add(x + '.webp')
for (const x of f) if (!fs.existsSync('public/galeri/' + x)) m.push('berkas tidak ada: ' + x)
// Teks tunggal d('x') hanya boleh untuk istilah yang sama di kedua bahasa; ditampilkan untuk ditinjau
console.log('teks sama di ID/EN:', [...data.matchAll(/\bd\('([^']+)'\)/g)].map((x) => x[1]).join(' | ')); console.log(m.length ? m.join('\n') : 'LOLOS'); process.exit(m.length ? 1 : 0)
