'use client'
// Tujuh lembar gambar robot (berkas asli klien, warna dibalik lewat CSS) dengan kaca pembesar, dan model rantai TWS.
import { useEffect, useRef, useState } from 'react'
import { GAMBAR } from '@/lib/data'
import { useT } from './Alat'
// Video proses pembuatan robot: jalan sendiri tanpa suara saat terlihat, tombol tahap melompat ke detiknya.
function Robot() {
  const T = useT(), R = GAMBAR.robot, v = useRef<HTMLVideoElement>(null), [kini, setKini] = useState(-1)
  useEffect(() => { const e = v.current!; if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) e.play().catch(() => {}); else e.pause() }, { threshold: 0.4 }); o.observe(e); return () => o.disconnect() }, [])
  const waktu = () => { const s = v.current!.currentTime; let n = -1; R.tahap.forEach(([m], i) => { if (s >= m - 0.3) n = i }); setKini(n) }
  return <div className="robot"><div><h3>{T(R.j)}</h3><p>{T(R.i)}</p><ol>{R.tahap.map(([m, n], i) => <li key={i}><button aria-current={i === kini ? 'step' : undefined} onClick={() => { const e = v.current!; e.currentTime = m; e.play().catch(() => {}); if (innerWidth <= 800) e.scrollIntoView({ block: 'nearest' }) }}>{T(n)}</button></li>)}</ol></div>
    <video ref={v} src="/robot.mp4" poster="/galeri/robot-1.webp" muted loop playsInline controls preload="metadata" width={540} height={960} aria-label={T(R.a)} onTimeUpdate={waktu} /></div>
}
export default function Gambar() {
  const T = useT(), [n, setN] = useState(0), [z, setZ] = useState(false), k = useRef<HTMLDivElement>(null)
  // Ketujuh lembar dimuat saat bagian ini mendekat, supaya pergantian lembar tidak pernah kosong
  useEffect(() => { const o = new IntersectionObserver(([x]) => { if (!x.isIntersecting) return; o.disconnect(); GAMBAR.lembar.forEach((_, i) => { new Image().src = `/galeri/gb-${i + 1}.webp` }) }, { rootMargin: '1500px' }); o.observe(k.current!); return () => o.disconnect() }, [])
  const arah = (e: React.PointerEvent) => { const r = k.current!.getBoundingClientRect(); k.current!.style.setProperty('--x', `${((e.clientX - r.left) / r.width) * 100}%`); k.current!.style.setProperty('--y', `${((e.clientY - r.top) / r.height) * 100}%`) }
  return <section id="gambar" className="gambar"><h2 className="besar">{T(GAMBAR.judul)}</h2><p className="antar"><span className="layar-besar">{T(GAMBAR.isi)}</span><span className="layar-kecil">{T(GAMBAR.isiHp)}</span></p>
    <div className="lembar"><div className="daftar" role="group" aria-label={T(GAMBAR.judul)}>{GAMBAR.lembar.map((l, i) => <button key={i} aria-pressed={i === n} onClick={() => { setN(i); setZ(false) }}><i>{i + 1}</i>{T(l)}</button>)}<a href={`/galeri/lembar-${n + 1}.webp`} target="_blank" rel="noreferrer">{T(GAMBAR.penuh)}</a></div>
      <div className="kertas" ref={k} data-besar={z} onPointerMove={(e) => { if (z && e.pointerType === 'mouse') arah(e) }} onPointerLeave={() => setZ(false)} onClick={(e) => { arah(e as unknown as React.PointerEvent); setZ(!z) }}><img key={n} src={`/galeri/gb-${n + 1}.webp`} alt={`${T(GAMBAR.lembar[n])}, ${n + 1}/7`} width={1640} height={1240} loading={n ? 'eager' : 'lazy'} /></div>
      <dl className="kop">{GAMBAR.kop.map(([a, b], i) => <div key={i}><dt>{T(a)}</dt><dd>{T(b)}</dd></div>)}</dl></div>
    <Robot /><div className="tws"><img src="/galeri/tws.webp" alt={T(GAMBAR.tws.a)} width={840} height={586} loading="lazy" /><div><h3>{T(GAMBAR.tws.j)}</h3><p>{T(GAMBAR.tws.i)}</p></div></div></section>
}
