'use client'
import { useEffect, useState } from 'react'
import { NAV, PROFIL, UI } from '@/lib/data'
import { Penyedia, useBahasa, useT } from './Alat'
import { Keahlian, Kontak, Organisasi, Pengalaman, Sertifikat } from './Bagian'
import Gambar from './Gambar'
import Pompa from './Pompa'
function Isi() {
  const T = useT(), { b, ganti } = useBahasa(), [buka, setBuka] = useState(false), [di, setDi] = useState('pompa')
  useEffect(() => { const o = new IntersectionObserver((e) => e.forEach((x) => x.isIntersecting && setDi(x.target.id)), { rootMargin: '-45% 0px -50% 0px' }); NAV.forEach((n) => { const e = document.getElementById(n.h); if (e) o.observe(e) }); return () => o.disconnect() }, [])
  useEffect(() => { if (!buka) return; const f = (e: KeyboardEvent) => e.key === 'Escape' && setBuka(false); addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [buka])
  return <><header className="atas" data-buka={buka}><a href="#pompa" className="merek" onClick={() => setBuka(false)}>{PROFIL.pendek}</a>
    <nav id="menu">{NAV.map((n) => <a key={n.h} href={`#${n.h}`} aria-current={di === n.h ? 'true' : undefined} onClick={() => setBuka(false)}>{T(n.n)}</a>)}</nav>
    <button className="bahasa" onClick={ganti} aria-label={T(UI.bahasa)}>{b === 'id' ? 'EN' : 'ID'}</button><button className="tombol-menu" aria-expanded={buka} aria-controls="menu" onClick={() => setBuka(!buka)}>{T(buka ? UI.tutup : UI.menu)}</button></header>
    <main><Pompa /><div className="terang"><Pengalaman /><Organisasi /></div><Gambar /><div className="terang"><Keahlian /></div><Sertifikat /><Kontak /></main></>
}
export default function Utama() { return <Penyedia><Isi /></Penyedia> }
