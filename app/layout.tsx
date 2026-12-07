import type { Metadata, Viewport } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'
const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
export const metadata: Metadata = { title: 'Trialroom — Monte Carlo Studio', description: 'Model uncertainty and explore outcomes with a customizable Monte Carlo simulation workspace.' }
export const viewport: Viewport = { colorScheme: 'light', themeColor: '#f6f7fb' }
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="en" className="bg-background"><body className={`${geist.variable} font-sans antialiased`}>{children}</body></html>}
