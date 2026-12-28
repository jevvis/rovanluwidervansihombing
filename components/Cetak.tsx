'use client'
// Versi cetak: satu lembar 1440 x 810 per bagian. Dibuka oleh alat/buat-pdf.mjs
import { useEffect, useRef } from 'react'
import { GAMBAR, LANGKAH, PENGALAMAN, PROFIL, SAMPUL } from '@/lib/data'
import { buatGL, selisih, type Pandang } from '@/lib/pompa'
import { Penyedia, useBahasa, useT } from './Alat'
import { Abdi, Keahlian, Kontak, Organisasi, Pengalaman, Sertifikat } from './Bagian'
import { Label } from './Pompa'
let alat: { k: HTMLCanvasElement; l: ReturnType<typeof buatGL> } | null = null
function Mesin({ p, buka = 1, w, h, s, x = 0.5 }: { p: number; buka?: number; w: number; h: number; s: number; x?: number }) {
  const r = useRef<HTMLCanvasElement>(null), { b } = useBahasa()
  useEffect(() => { document.fonts.ready.then(() => { if (!alat) { const k = document.createElement('canvas'); alat = { k, l: buatGL(k) } } const c = r.current!, g = c.getContext('2d')!; c.width = alat.k.width = w * 2; c.height = alat.k.height = h * 2; const q = selisih(p < 2.5 ? 0.1 : 0.42, p < 2.5 ? 0 : -0.3), o: Pandang = { p, buka, pindai: 1, t: 3, putar: 0.5, geserX: x, geserY: !buka ? 0.52 : p ? 0.57 : 0.46, skala: s, dz: q.dz, dy: q.dy, sudut: 0.3, sapu: 0 }; alat.l?.(w, h, o); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(alat.k, 0, 0); g.setTransform(2, 0, 0, 2, 0, 0); if (p === 0 && buka === 1) Label(g, w, h, o, b, 1) }) }, [p, buka, w, h, s, x, b])
  return <canvas ref={r} style={{ width: w, height: h }} />
}
function Isi() {
  const T = useT()
  return <main className="cetak"><section className="c-sampul"><Mesin p={0} buka={0} w={1440} h={810} s={1} x={0.62} /><div className="sampul-teks"><h1>{PROFIL.nama}<small>, {PROFIL.gelar}</small></h1><p className="peran">{T(SAMPUL.peran)}</p><p>{T(SAMPUL.isi)}</p><p>{PROFIL.email}<br />{PROFIL.wa}</p></div><img src="/galeri/potret.webp" alt="" /></section>
    <section className="c-tahap"><div className="kotak4">{[0, 1, 2, 4].map((i) => <figure key={i}><Mesin p={i} w={640} h={300} s={i ? 0.6 : 0.48} /><figcaption><b>{T(LANGKAH[i].j)}</b><br />{T(LANGKAH[i].i)}</figcaption></figure>)}</div></section>
    <Pengalaman />
    <section className="c-lapangan"><h2 className="besar">{T({ id: 'Di lapangan', en: 'On site' })}</h2><div><figure><img src="/galeri/lap-impeller.webp" alt="" /><figcaption>{T(PENGALAMAN.isi[0].c)}</figcaption></figure>{PENGALAMAN.isi[0].jejak!.map((q) => <figure key={q.f}><img src={`/galeri/${q.f}.webp`} alt="" /><figcaption>{T(q.j)}</figcaption></figure>)}</div></section>
    <section className="c-abdi"><Abdi /></section><Organisasi />
    <section className="gambar c-gambar"><h2 className="besar">{T(GAMBAR.judul)}</h2><div>{[1, 2, 4, 5].map((n) => <figure key={n}><img src={`/galeri/gb-${n}.webp`} alt="" /><figcaption>{T(GAMBAR.lembar[n - 1])}</figcaption></figure>)}</div><dl className="kop">{GAMBAR.kop.map(([a, b], i) => <div key={i}><dt>{T(a)}</dt><dd>{T(b)}</dd></div>)}</dl><div className="tws"><img src="/galeri/tws.webp" alt="" /><div><h3>{T(GAMBAR.tws.j)}</h3><p>{T(GAMBAR.tws.i)}</p></div></div></section>
    <section className="c-robot"><div><h2 className="besar">{T(GAMBAR.robot.j)}</h2><p>{T(GAMBAR.robot.i).split('.')[0]}.</p></div><div className="deret">{[1, 2, 3, 4].map((n) => <figure key={n}><img src={`/galeri/robot-${n}.webp`} alt="" /><figcaption>{T(GAMBAR.robot.tahap[[0, 1, 3, 4][n - 1]][1])}</figcaption></figure>)}</div></section>
    <Keahlian /><Sertifikat /><Kontak cetak /></main>
}
export default function Cetak() { return <Penyedia><Isi /></Penyedia> }
