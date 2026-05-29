// index.js
// Punto de entrada del servidor.
// Carga los modelos, registra las rutas y levanta Express en el puerto 5000.

require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const app     = express();

// ─── MIDDLEWARES GLOBALES ─────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── CARGAR MODELOS Y ASOCIACIONES ───────────────────────────
// Al importar Modelos/index.js se ejecutan las 14 definiciones
// de modelos y todas las asociaciones entre ellos.
// Solo se importa aquí — las rutas lo importan también pero Node.js
// cachea los módulos, así que solo se ejecuta una vez.
require('./Modelos');

// ─── RUTAS ────────────────────────────────────────────────────
app.use('/api/auth',           require('./Rutas/auth'));
app.use('/api/organizaciones', require('./Rutas/organizaciones'));
app.use('/api/directiva',      require('./Rutas/directiva'));
app.use('/api/renovaciones',   require('./Rutas/renovaciones'));
app.use('/api/autorizaciones', require('./Rutas/autorizaciones'));
app.use('/api/usuarios',       require('./Rutas/usuarios'));
app.use('/api/catalogos',      require('./Rutas/catalogos'));
app.use('/api/bitacora',       require('./Rutas/bitacora'));
app.use('/api/configuracion',  require('./Rutas/configuracion'));

// ─── RUTA RAÍZ ───────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    sistema:  'API Gestión Comunitaria — Municipalidad de Danlí',
    version:  '1.0.0',
    estado:   'activo',
    endpoints: [
      'POST   /api/auth/login',
      'GET    /api/auth/perfil',
      'POST   /api/auth/logout',
      'GET    /api/organizaciones',
      'GET    /api/organizaciones/dashboard',
      'GET    /api/organizaciones/alertas',
      'POST   /api/organizaciones/actualizar-estados',
      'GET    /api/organizaciones/:id',
      'POST   /api/organizaciones',
      'PUT    /api/organizaciones/:id',
      'DELETE /api/organizaciones/:id',
      'POST   /api/organizaciones/:id/reactivar',
      'GET    /api/directiva/organizacion/:id',
      'GET    /api/directiva/verificar-dni',
      'GET    /api/directiva/verificar-presidente',
      'POST   /api/directiva',
      'POST   /api/directiva/renovar/:id_org',
      'PUT    /api/directiva/:id',
      'DELETE /api/directiva/:id',
      'GET    /api/renovaciones/organizacion/:id',
      'POST   /api/renovaciones',
      'GET    /api/autorizaciones',
      'GET    /api/autorizaciones/control-presidentes',
      'GET    /api/autorizaciones/control-presidentes/:dni',
      'POST   /api/autorizaciones',
      'GET    /api/usuarios',
      'GET    /api/usuarios/:id',
      'POST   /api/usuarios',
      'PUT    /api/usuarios/:id/cambiar-password',
      'PUT    /api/usuarios/:id/toggle-activo',
      'GET    /api/catalogos/zonas',
      'GET    /api/catalogos/tipos',
      'GET    /api/catalogos/cargos',
      'GET    /api/catalogos/roles',
      'GET    /api/bitacora',
      'GET    /api/configuracion',
      'GET    /api/configuracion/:clave',
      'PUT    /api/configuracion/:clave',
    ],
  });
});

// ─── INICIAR SERVIDOR ─────────────────────────────────────────
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`\n🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📋 Endpoints disponibles: GET http://localhost:${PORT}/\n`);
});