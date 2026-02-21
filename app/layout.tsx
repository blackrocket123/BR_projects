import type { Metadata } from 'next'
import './globals.css'
import { Providers } from './providers'

export const metadata: Metadata = {
  title: 'SwapDrive — Trueque de coches entre particulares',
  description:
    'Plataforma de trueque de coches entre particulares. Publica tu coche, gana puntos y úsalos para viajar por España.',
  keywords: ['trueque coches', 'alquiler entre particulares', 'compartir coche', 'España'],
  openGraph: {
    title: 'SwapDrive',
    description: 'Trueque de coches entre particulares para viajar por España',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-background antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
