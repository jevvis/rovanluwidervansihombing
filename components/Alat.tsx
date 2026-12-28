'use client'
import { createContext, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import type { Bahasa, D } from '@/lib/data'
const K = createContext<{ b: Bahasa; ganti: () => void }>({ b: 'id', ganti: () => {} })
export function Penyedia({ children }: { children: ReactNode }) {
  const [b, setB] = useState<Bahasa>('id')
  useEffect(() => { const q = new URLSearchParams(location.search).get('lang'); let s: string | null = null; try { s = localStorage.getItem('o73') } catch {} const n = q ?? s; if (n === 'en' || n === 'id') setB(n) }, [])
  useEffect(() => { document.documentElement.lang = b }, [b])
  return <K.Provider value={{ b, ganti: () => setB((x) => { const n = x === 'id' ? 'en' : 'id'; try { localStorage.setItem('o73', n) } catch {} return n }) }}>{children}</K.Provider>
}
const useTata = typeof window === 'undefined' ? useEffect : useLayoutEffect
export const useBahasa = () => useContext(K)
export const useT = () => { const { b } = useContext(K); return (x: D) => x[b] }
// Teks yang mengetik sendiri. Seluruh teks tetap memakan tempat, jadi tata letak tidak bergeser.
export function Ketik({ t, tunda = 0, lama = 900 }: { t: string; tunda?: number; lama?: number }) {
  const [n, setN] = useState(Infinity)
  useTata(() => {
    let r = 0; const a = performance.now() + tunda; setN(0)
    const f = (w: number) => { const u = (w - a) / lama; setN(u >= 1 ? Infinity : Math.max(0, Math.floor(u * t.length))); if (u < 1) r = requestAnimationFrame(f) }
    r = requestAnimationFrame(f); return () => cancelAnimationFrame(r)
  }, [t, tunda, lama])
  return <>{t.slice(0, n)}{n < t.length && <span className="belum">{t.slice(n)}</span>}</>
}
