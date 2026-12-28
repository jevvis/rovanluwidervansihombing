'use client'
import { useEffect, useRef, useState } from 'react'
import { KEAHLIAN, ORGANISASI, PENGALAMAN, PROFIL, SAMPUL, SERTIFIKAT, UI } from '@/lib/data'
import { useBahasa, useT } from './Alat'
export function Pengalaman() {
  const T = useT()
  return <section id="pengalaman" className="pengalaman"><h2 className="besar">{T(PENGALAMAN.judul)}</h2>
    {PENGALAMAN.isi.map((x, i) => <article key={i} className={`kerja-${i}`}><div className="kolase">{x.f.map((f, k) => <img key={f} src={`/galeri/${f}.webp`} alt={T(x.a[k])} width={1300} height={f === 'lap-impeller' ? 1733 : f === 'belawan' ? 1300 : f[0] === 's' ? 920 : 975} loading={i ? 'lazy' : 'eager'} />)}<p className="tangan">{T(x.c)}</p></div>
      <div className="uraian"><h3>{T(x.j)}</h3><p className="tempat">{T(x.t)}</p><ul>{x.b.map((q, k) => <li key={k}>{T(q)}</li>)}</ul></div>{x.jejak && <div className="jejak">{x.jejak.map((q) => <figure key={q.f}><img src={`/galeri/${q.f}.webp`} alt="" width={q.w} height={q.h} loading="lazy" /><figcaption>{T(q.j)}</figcaption></figure>)}</div>}</article>)}
  </section>
}
export function Organisasi() {
  const T = useT()
  return <section id="organisasi" className="organisasi"><h2 className="besar">{T(ORGANISASI.judul)}</h2>
    <Abdi /><div className="duet">{ORGANISASI.foto.map((x) => <figure key={x.f}><img src={`/galeri/${x.f}.webp`} alt={T(x.a)} width={x.w} height={x.h} loading="lazy" /><figcaption><h3>{T(x.j)}</h3><p>{T(x.i)}</p></figcaption></figure>)}</div>
    <ul className="riwayat">{ORGANISASI.daftar.map(([w, j, i], k) => <li key={k}><span>{T(w)}</span><b>{T(j)}</b><p>{T(i)}</p></li>)}</ul></section>
}
export function Abdi() {
  const T = useT(), x = ORGANISASI.abdi
  return <div className="abdi"><figure><img src="/galeri/kincir.webp" alt={T(x.a)} width={1200} height={881} loading="lazy" /><figcaption className="tangan">{T(x.c)}</figcaption></figure><div><h3>{T(x.j)}</h3><p className="tempat">{T(x.t)}</p><p>{T(x.i)}</p><img src="/galeri/pengabdian.webp" alt={T(x.a2)} width={1300} height={640} loading="lazy" /></div></div>
}
export function Keahlian() {
  const T = useT(), k = KEAHLIAN.didik
  return <section id="keahlian" className="keahlian"><h2 className="besar">{T(KEAHLIAN.judul)}</h2><p className="tentang">{T(KEAHLIAN.tentang)}</p>
    <div className="didik"><img src="/galeri/wisuda.webp" alt={T(k.a)} width={1300} height={920} loading="lazy" /><div><h3>{T(k.j)}</h3><p className="tempat">{T(k.t)}</p><p className="ipk"><b>{T(k.ipk)}</b> {T(k.dari)}</p><p><b>{T(k.mj)}</b><br />{T(k.m)}</p></div></div>
    <div className="kolom">{KEAHLIAN.kolom.map((x, i) => <div key={i}><h3>{T(x.j)}</h3><ul>{x.i.map((q, n) => <li key={n}>{T(q)}</li>)}</ul></div>)}</div>
    <dl className="diri">{KEAHLIAN.diri.map(([a, b], i) => <div key={i}><dt>{T(a)}</dt><dd>{T(b)}</dd></div>)}</dl></section>
}
export function Sertifikat() {
  const T = useT(), S = SERTIFIKAT, u = S.utama, dg = useRef<HTMLDialogElement>(null), [f, setF] = useState<[string, string] | null>(null)
  useEffect(() => { if (f) dg.current!.showModal() }, [f])
  return <section id="sertifikat" className="sertifikat"><h2 className="besar">{T(S.judul)}</h2><p className="antar">{T(S.isi)}</p>
    <div className="dinding"><button className="utama-s" onClick={() => setF([u.f, T(u.j)])}><img src={`/galeri/${u.f}.webp`} alt="" width={u.w} height={u.h} loading="lazy" /><span><b>{T(u.j)}</b>{T(u.i)}</span></button>
      <div className="kartu">{S.isiKartu.map(([n, h, j, p]) => <button key={n} onClick={() => setF([n, T(j)])}><img src={`/galeri/${n}.webp`} alt="" width={1200} height={h} loading="lazy" /><span><b>{T(j)}</b>{T(p)}</span></button>)}</div></div>
    <dialog ref={dg} onClose={() => setF(null)} onClick={(e) => e.target === dg.current && dg.current!.close()} aria-label={f?.[1]}>{f && <img src={`/galeri/${f[0]}.webp`} alt={f[1]} />}<button onClick={() => dg.current!.close()}>{T(S.tutup)}</button></dialog></section>
}
export function Kontak({ cetak }: { cetak?: boolean }) {
  const T = useT()
  return <section id="kontak" className="kontak"><div><h2 className="besar">{T(UI.sapa)}</h2><p>{T(UI.balas)}</p><p><a className="surat" href={`mailto:${PROFIL.email}`}>{PROFIL.email}</a></p>
    <p className="saluran"><a href={PROFIL.waTaut} target="_blank" rel="noreferrer">WhatsApp {PROFIL.wa}</a><a href={PROFIL.linkedin} target="_blank" rel="noreferrer">LinkedIn{cetak ? ' linkedin.com/in/rovanluwid' : ''}</a><span>{T(PROFIL.kota)}</span></p>
    {!cetak && <Unduh />}</div><img src="/galeri/potret2.webp" alt="" width={730} height={1295} loading="lazy" /></section>
}
function Unduh() { const T = useT(), { b } = useBahasa(); return <p className="tombol"><a className="utama" href={PROFIL.cv} download>{T(SAMPUL.cv)}</a><a href={`/Portofolio_Rovan_${b.toUpperCase()}.pdf`} download>{T(UI.porto)}</a></p> }
