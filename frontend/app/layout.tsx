// app/layout.tsx
import 'bootstrap/dist/css/bootstrap.min.css'
import type { Metadata } from 'next'
import ProviderAuth from './Provider/ProviderAuth'

export const metadata: Metadata = {
  title: 'Sistema Gestión Comunitaria',
  description: 'Municipalidad de Danlí',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body>
        {/* ProviderAuth envuelve toda la app — igual que el Ing
            con ProviderPersona en el ejercicio de navegación */}
        <ProviderAuth>
          {children}
        </ProviderAuth>
      </body>
    </html>
  )
}