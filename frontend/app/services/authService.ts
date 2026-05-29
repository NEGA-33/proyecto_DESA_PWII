// app/services/authService.ts
// Función que llama al backend para hacer login
// Toda la comunicación con la API va aquí

import { RespuestaLogin } from '../models/Usuario'

// URL base del backend — ajusta si cambias de puerto
const API_URL = 'http://localhost:5000'

export async function loginService(
  correo: string,
  password: string
): Promise<RespuestaLogin> {

  const respuesta = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ correo, password }),
  })

  // Si el servidor responde con error (401, 400, 500) lanzamos excepción
  // para que el componente de login lo capture y muestre el mensaje
  if (!respuesta.ok) {
    const error = await respuesta.json()
    throw new Error(error.mensaje || 'Error al iniciar sesión')
  }

  return respuesta.json()
}