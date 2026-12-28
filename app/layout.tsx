import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'
const isi = localFont({ src: [{ path: './huruf/isi.woff2', weight: '400' }, { path: './huruf/tebal.woff2', weight: '700' }], variable: '--isi' })
const tangan = localFont({ src: './huruf/tangan.woff2', variable: '--tangan' })
export const metadata: Metadata = { title: 'Rovan Luwid Ervan Sihombing, S.T. | Portofolio Teknik Mesin', description: 'Portofolio Rovan Luwid Ervan Sihombing: pemeliharaan pembangkit, pump alignment, desain Autodesk Inventor, dan Ahli K3 Umum BNSP.' }
export const viewport: Viewport = { themeColor: '#0c0d10' }
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="id" suppressHydrationWarning><body className={`${isi.variable} ${tangan.variable}`}>{children}</body></html> }
