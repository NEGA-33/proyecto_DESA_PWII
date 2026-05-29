// app/(general)/login/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { loginService } from '../../services/authService'
import { useAuth } from '../../Context/ContextAuth'

export default function LoginPage() {
  const [correo, setCorreo]     = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [cargando, setCargando] = useState(false)

  const { guardarSesion } = useAuth()
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setCargando(true)

   try {
  const data = await loginService(correo, password)
  guardarSesion(data.token, data.usuario)
  router.push('/dashboard')
} catch (err: unknown) {
  if (err instanceof Error) {
    setError(err.message)
  } else {
    setError('Error al iniciar sesión')
  }
} finally {
  setCargando(false)
}
  }

  return (
    <div className="min-vh-100 d-flex">

      {/* ── LADO IZQUIERDO ── */}
      <div className="d-none d-md-flex flex-column justify-content-between p-5 text-white"
        style={{ width: '55%', background: 'linear-gradient(135deg, #1a3a5c 0%, #2563a8 100%)' }}>

        <div>
          <div className="mb-4 p-3 rounded-3 d-inline-flex align-items-center justify-content-center"
            style={{ background: '#e8a030', fontSize: 28 }}>
            🏛️
          </div>
          <h1 className="fw-black mb-3" style={{ fontSize: 42, letterSpacing: '-1px' }}>
            ¡Bienvenido al<br />sistema <span style={{ color: '#e8a030' }}>comunitario</span>!
          </h1>
          <p style={{ color: 'rgba(255,255,255,.6)', fontSize: 15, lineHeight: 1.75 }}>
            Plataforma digital para el registro y control de Patronatos
            y Juntas Administradoras de Agua del municipio de Danlí, El Paraíso.
          </p>
        </div>

        <div className="d-grid gap-2" style={{ gridTemplateColumns: '1fr 1fr', display: 'grid' }}>
          {[
            { ico: '🟢', t: 'Semáforo de vigencia', s: 'Control en tiempo real' },
            { ico: '🔒', t: 'Acceso por niveles',   s: 'Según cargo del empleado' },
            { ico: '👥', t: 'Control de directivas', s: 'Y reelección presidentes' },
            { ico: '📄', t: 'Certificaciones',       s: 'Documentos oficiales PDF' },
          ].map((f, i) => (
            <div key={i} className="d-flex align-items-start gap-2"
              style={{ borderTop: '1px solid rgba(255,255,255,.08)', paddingTop: 16 }}>
              <div className="rounded-2 d-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width: 30, height: 30, background: 'rgba(255,255,255,.1)', fontSize: 14 }}>
                {f.ico}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{f.t}</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,.5)' }}>{f.s}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── LADO DERECHO — FORMULARIO ── */}
      <div className="d-flex flex-column justify-content-center p-5"
        style={{ flex: 1, background: '#fff' }}>

        <div style={{ maxWidth: 400, width: '100%', margin: '0 auto' }}>

          {/* Logo */}
          <div className="d-flex align-items-center gap-2 mb-4">
            <div className="rounded-2 d-flex align-items-center justify-content-center"
              style={{ width: 38, height: 38, background: '#1a3a5c', fontSize: 18 }}>
              🏛️
            </div>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#1a3a5c' }}>
              Gestión Comunitaria
            </span>
          </div>

          <h2 className="fw-black mb-1" style={{ fontSize: 26, letterSpacing: '-0.5px' }}>
            ¡Bienvenido de vuelta!
          </h2>
          <p className="text-muted mb-4" style={{ fontSize: 14 }}>
            Ingrese con sus credenciales institucionales.
          </p>

          {/* Mensaje de error */}
          {error && (
            <div className="alert alert-danger d-flex align-items-center gap-2 py-2 mb-3"
              style={{ fontSize: 13 }}>
              ⚠️ {error}
            </div>
          )}

          {/* Formulario */}
          <form onSubmit={handleLogin}>
            <div className="mb-3">
              <label className="form-label fw-semibold" style={{ fontSize: 12 }}>
                CORREO INSTITUCIONAL
              </label>
              <input
                type="email"
                className="form-control"
                placeholder="correo@municipalidadhn.info"
                value={correo}
                onChange={e => setCorreo(e.target.value)}
                required
              />
            </div>

            <div className="mb-1">
              <label className="form-label fw-semibold" style={{ fontSize: 12 }}>
                CONTRASEÑA
              </label>
              <input
                type="password"
                className="form-control"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
              <div className="form-text">
                La sesión expira automáticamente después de 8 horas.
              </div>
            </div>

            <button
              type="submit"
              className="btn w-100 mt-4 fw-bold text-white"
              style={{ background: '#1a3a5c', padding: '12px' }}
              disabled={cargando}
            >
              {cargando ? 'Verificando...' : 'Ingresar al sistema →'}
            </button>
          </form>

          {/* Pie */}
          <div className="d-flex justify-content-between align-items-center mt-4 pt-3"
            style={{ borderTop: '1px solid #e2e8f0' }}>
            <span style={{ fontSize: 11, color: '#94a3b8' }}>
              Municipalidad de Danlí © 2026
            </span>
            <span className="badge" style={{ background: '#f1f5f9', color: '#64748b', fontSize: 11 }}>
              v1.0.0
            </span>
          </div>

        </div>
      </div>

    </div>
  )
}