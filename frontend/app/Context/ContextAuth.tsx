// app/Context/ContextAuth.tsx
// Define qué datos comparte el contexto con toda la app
// Sigue el mismo patrón del Ing: createContext con valor por defecto

'use client'

import { createContext, useContext } from 'react'
import { Usuario } from '../models/Usuario'

// Forma del contexto — qué expone al resto de la app
interface ContextoAuthTipo {
  usuario: Usuario | null
  token: string | null
  guardarSesion: (token: string, usuario: Usuario) => void
  cerrarSesion: () => void
}

// Valor por defecto — igual al patrón del Ing con createContext
export const ContextoAuth = createContext<ContextoAuthTipo>({
  usuario: null,
  token: null,
  guardarSesion: () => {},
  cerrarSesion: () => {},
})

// Hook para usar el contexto — igual al patrón useBancoContext() del Ing
export const useAuth = () => useContext(ContextoAuth)