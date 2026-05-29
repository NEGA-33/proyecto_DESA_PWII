// app/Provider/ProviderAuth.tsx
// Contiene el estado real y las funciones
// Sigue el patrón BancoProvider.tsx del Ing: useState aquí, no en el Context

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ContextoAuth } from '../Context/ContextAuth'
import { Usuario } from '../models/Usuario'

export default function ProviderAuth({
  children,
}: {
  children: React.ReactNode
}) {
  // Estado del usuario logueado — empieza en null (no hay sesión)
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [token, setToken]     = useState<string | null>(null)
  const router = useRouter()

  // Guarda el token y usuario cuando el login es exitoso
  const guardarSesion = (nuevoToken: string, nuevoUsuario: Usuario) => {
    setToken(nuevoToken)
    setUsuario(nuevoUsuario)
    // Guardamos en localStorage para que sobreviva al recargar la página
    localStorage.setItem('token', nuevoToken)
    localStorage.setItem('usuario', JSON.stringify(nuevoUsuario))
  }

  // Limpia todo al cerrar sesión
  const cerrarSesion = () => {
    setToken(null)
    setUsuario(null)
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    router.push('/login')
  }

  return (
    <ContextoAuth.Provider value={{ usuario, token, guardarSesion, cerrarSesion }}>
      {children}
    </ContextoAuth.Provider>
  )
}