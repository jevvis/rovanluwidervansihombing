'use client'
// Adegan pompa: kanvas menempel, halaman yang digulir menentukan tahap (p = 0..4).
import { useEffect, useRef, useState } from 'react'
import { LANGKAH, LURUS, NAMA, PROFIL, SAMPUL } from '@/lib/data'
import { BATAS, baca, buatGL, halus, letak, proyeksi, selisih, urai, type Pandang } from '@/lib/pompa'
import { useBahasa, useT } from './Alat'
export const useAngka = () => { const { b } = useBahasa(); return (n: number, d = 2, tanda = false) => (tanda && n > 0.004 ? '+' : '') + (Math.abs(n) < 0.005 ? 0 : n).toLocaleString(b === 'id' ? 'id-ID' : 'en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }) }
export function Label(g: CanvasRenderingContext2D, W: number, H: number, o: Pandang, b: 'id' | 'en', kuat: number) {
  if (kuat < 0.01) return; const hp = W < 800 || H < 500, atasMin = H > 320 && H < 700 && W < 900 ? 76 : 20; g.save(); g.globalAlpha = kuat; g.font = `700 ${hp ? 13 : 17}px ${getComputedStyle(document.body).fontFamily}`; g.textAlign = 'center'; g.strokeStyle = '#9dbdff'; g.fillStyle = '#fff'; g.lineWidth = 1.5
  NAMA.forEach(([n, t], i) => { const [x, y] = proyeksi(o, W, H, letak(o, n)), atas = i % 2 === 1, tj = hp ? [30, 40, 56][i >> 1] : 74, y2 = atas ? Math.max(atasMin, y - tj) : y + (hp ? [52, 26, 34][i >> 1] : 62); g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y2); g.stroke(); const l = g.measureText(t[b]).width / 2 + 6; g.fillText(t[b], Math.min(W - l, Math.max(l, x)), atas ? y2 - 8 : y2 + (hp ? 14 : 20)) }); g.restore()
}
export function Dial({ dz, dy }: { dz: number; dy: number }) {
  return <svg className="muka-dial" viewBox="0 0 120 120" aria-hidden="true" data-dz={dz} data-dy={dy}><circle cx="60" cy="60" r="56" />{Array.from({ length: 40 }, (_, i) => <path key={i} d={i % 5 ? 'M60 9v6' : 'M60 9v11'} transform={`rotate(${i * 9} 60 60)`} />)}{[['0', 60, 34], ['+', 88, 64], ['−', 32, 64]].map(([t, x, y]) => <text key={t} x={x} y={y}>{t}</text>)}<g className="jarum"><path d="M60 70V16" /></g><circle className="poros" cx="60" cy="60" r="5" /></svg>
}
export function Ukuran({ ganjal, samping }: { ganjal: number; samping: number }) {
  const T = useT(), a = useAngka(), { dz, dy, r } = selisih(ganjal, samping), pas = r <= BATAS
  return <div className="ukuran"><Dial dz={dz} dy={dy} /><dl>{LURUS.posisi.map((n, i) => <div key={i}><dt>{T(n)}</dt><dd>{a(baca(dz, dy, (i * Math.PI) / 2), 2, true)}</dd></div>)}</dl><p role="status" data-pas={pas}>{T(pas ? LURUS.pas : LURUS.belum).replace('{x}', a(r))}</p></div>
}
export default function Pompa() {
  const T = useT(), { b } = useBahasa(), a = useAngka(), kv = useRef<HTMLCanvasElement>(null), kt = useRef<HTMLCanvasElement>(null), wadah = useRef<HTMLElement>(null), [aktif, setAktif] = useState(-1), [ganjal, setGanjal] = useState(0.1), [samping, setSamping] = useState(0)
  const { dz, dy, r } = selisih(ganjal, samping), st = useRef({ dz, dy, kz: dz, ky: dy, putar: 0.5, tuju: 0.5, seret: false, b }); st.current.dz = dz; st.current.dy = dy; st.current.b = b
  useEffect(() => {
    const c = kv.current!, w = wadah.current!, g = c.getContext('2d')!, dalam = kt.current!, lukis = buatGL(dalam), s = st.current; let W = 0, H = 0, raf = 0, tampak = true, lalu = 0, kini = -2, sudut = 0, sapu = 0, laju = 0
    if (!lukis) dalam.dataset.gambar = '1'
    const mulai = performance.now(); s.putar = s.tuju = innerWidth < 800 && innerHeight > innerWidth * 0.8 ? 0.62 : 0.5
    const ukur = () => { const q = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.75); if (!q.width) return; W = q.width; H = q.height; c.width = Math.round(W * d); c.height = Math.round(H * d); dalam.width = c.width; dalam.height = c.height; g.setTransform(d, 0, 0, d, 0, 0) }
    ukur(); const ro = new ResizeObserver(ukur); ro.observe(c); const io = new IntersectionObserver((e) => { tampak = e[0].isIntersecting }); io.observe(w)
    const langkah = [...w.querySelectorAll<HTMLElement>('.langkah')], jarum = w.querySelector<SVGGElement>('.jarum')!
    const f = (t: number) => { raf = requestAnimationFrame(f); if (!tampak || !W) return; const dt = Math.min(0.05, (t - lalu) / 1000); lalu = t
      const vh = innerHeight, puncak = langkah.map((e) => e.getBoundingClientRect().top); let p = 0, dekat = -1; for (let i = 0; i < puncak.length; i++) { if (puncak[i] < vh * 0.5) dekat = i; if (i) p += halus(0, 1, (vh * 0.95 - puncak[i]) / (vh * 0.8)) }
      if (dekat !== kini) { kini = dekat; setAktif(dekat) }
      const k = 1 - Math.pow(0.0005, dt); s.kz += (s.dz - s.kz) * k; s.ky += (s.dy - s.ky) * k; s.putar += (s.tuju - s.putar) * k
      const hp = W < 800 && H > W * 0.8, buka = halus(0, 1, (vh - puncak[0]) / vh), detik = (t - mulai) / 1000; laju += (halus(3.25, 3.8, p) * 13 - laju) * k; const gilir = halus(1.6, 2, p) * (1 - halus(2.2, 2.5, p)); sudut += (laju + gilir * 0.9) * dt; if (gilir > 0.05) sapu += 0.9 * dt
      const o: Pandang = { p, buka, pindai: Math.min(1, Math.max(0, (detik - 0.4) / 2.6)), t: detik, putar: s.putar + (1 - buka) * 0.12 * Math.sin(detik * 0.35) - (hp ? 0.12 : 0.1) * p * 0.4, geserX: hp ? 0.53 - 0.03 * halus(0.1, 0.9, p) : 0.705 + (H < 500 ? 0.045 : -0.035) * buka, geserY: hp ? 0.45 - 0.15 * buka - 0.08 * gilir : 0.62 - 0.1 * buka, skala: 1, dz: s.kz, dy: s.ky, sudut, sapu }
      const e = urai(o), dekati = gilir * (hp ? -0.06 : 0.16); o.skala = hp ? (W / 390) * (0.37 + 0.27 * (1 - e) + dekati) : Math.min(W / 1440, H / 760) * (H < 500 ? 0.86 : 1) * (0.8 + 0.12 * buka + 0.42 * (1 - e) + dekati)
      if (lukis) lukis(W, H, o); g.clearRect(0, 0, W, H); if (lukis) Label(g, W, H, o, s.b, halus(0.75, 1, buka) * (1 - halus(0.12, 0.5, p)))
      jarum.setAttribute('transform', `rotate(${(baca(s.kz, s.ky, sapu) / 1) * 180} 60 60)`)
      document.documentElement.dataset.siap = '1'
    }
    raf = requestAnimationFrame(f)
    let x0 = 0, a0 = 0; const turun = (e: PointerEvent) => { if ((e.target as HTMLElement).closest('a,button,input,label,.papan,.sampul-teks')) return; s.seret = true; x0 = e.clientX; a0 = s.tuju }
    const jalan = (e: PointerEvent) => { if (s.seret) s.tuju = Math.max(-1.2, Math.min(1.35, a0 - (e.clientX - x0) * 0.005)) }, lepas = () => { s.seret = false }
    w.addEventListener('pointerdown', turun); addEventListener('pointermove', jalan); addEventListener('pointerup', lepas); addEventListener('pointercancel', lepas)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); w.removeEventListener('pointerdown', turun); removeEventListener('pointermove', jalan); removeEventListener('pointerup', lepas); removeEventListener('pointercancel', lepas) }
  }, [])
  return <section id="pompa" className="lapangan" ref={wadah}>
    <div className="bentang"><div className="layar" aria-hidden="true"><canvas ref={kt} /><canvas ref={kv} /></div></div>
    <div className="sampul"><div className="sampul-teks"><h1>{PROFIL.nama}<small><i>, </i>{PROFIL.gelar}</small></h1><p className="peran">{T(SAMPUL.peran)}</p><p>{T(SAMPUL.isi)}</p><p className="tombol"><a className="utama" href="#langkah-0">{T(SAMPUL.mulai)}</a><a href={PROFIL.cv} download>{T(SAMPUL.cv)}</a></p></div>
      <div className="orang"><img src="/galeri/potret.webp" alt={PROFIL.nama} width={736} height={1329} /><p className="tangan">{T(SAMPUL.catatan)}<svg viewBox="0 0 90 60" aria-hidden="true"><path d="M4 8c34-8 62 8 70 40" strokeDasharray="6 6" /><path d="M63 40l12 10 7-14" /></svg></p></div></div>
    {LANGKAH.map((l, i) => <div className="langkah" id={`langkah-${i}`} key={i}><div className="papan"><h2>{T(l.j)}</h2><p>{T(l.i)}</p>
      {i === 2 && <><label className="geser">{T(LURUS.ganjal)} <output>{a(ganjal)} mm</output><input type="range" min={0} max={0.8} step={0.02} value={ganjal} onChange={(e) => setGanjal(+e.target.value)} /></label><label className="geser">{T(LURUS.samping)} <output>{a(samping, 2, true)} mm</output><input type="range" min={-0.6} max={0.6} step={0.02} value={samping} onChange={(e) => setSamping(+e.target.value)} /></label><Ukuran ganjal={ganjal} samping={samping} /><p className="kecil">{T(LURUS.cara)}</p></>}
      {i === 4 && <p className="putaran" role="status" data-pas={r <= BATAS}>{r <= BATAS ? T(LURUS.tenang) : <>{T(LURUS.getar).replace('{x}', a(r))} <a href="#langkah-2">{T(LURUS.kembali)}</a></>}</p>}
    </div></div>)}
    <nav className="tahap" data-tampil={aktif >= 0} aria-label={T(LURUS.putar)}><p>{T(LURUS.putar)}</p><ol>{LANGKAH.map((l, i) => <li key={i}><a href={`#langkah-${i}`} data-lewat={i <= aktif} aria-current={i === aktif ? 'step' : undefined}>{T(l.n)}</a></li>)}</ol><a className="lewati" href="#pengalaman">{T(LURUS.lewati)}</a></nav>
  </section>
}
