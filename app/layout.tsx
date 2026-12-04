import type { Metadata, Viewport } from 'next'
import { Onest } from 'next/font/google'
import { ServiceWorkerRegister } from '@/components/sw-register'
import './globals.css'

const onest = Onest({ subsets: ['latin', 'cyrillic'], variable: '--font-onest' })

export const metadata: Metadata = {
  title: 'Мой тренер',
  description: 'Личный помощник для тренировок: план, прохождение упражнений, дневник боли и прогресс. Работает офлайн.',
  applicationName: 'Мой тренер',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Мой тренер', statusBarStyle: 'black-translucent' },
  icons: { icon: '/icon.svg', apple: '/apple-icon.png' },
}

export const viewport: Viewport = {
  themeColor: '#0a0a0c',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" className={`${onest.variable} bg-background`}>
      <body className="font-sans antialiased">
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  )
}
