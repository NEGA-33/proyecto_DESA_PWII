// app/models/Usuario.ts
// Define la forma del objeto usuario que devuelve el backend
// cuando hace login exitoso

export interface Usuario {
  id: number
  correo: string
  rol: string
}

export interface RespuestaLogin {
  mensaje: string
  token: string
  usuario: Usuario
}