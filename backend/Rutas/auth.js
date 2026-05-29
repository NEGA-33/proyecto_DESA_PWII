// Rutas/auth.js
// Autenticación: login, perfil del usuario logueado, logout

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const { Usuario, Rol } = require('../Modelos');
const { registrarBitacora } = require('../db/helpers');
const verificarToken = require('../Middlewares/verificarToken');

// ─── POST /api/auth/login ─────────────────────────────────────
// Body: { "correo": "admin@municipalidadhn.info", "password": "tu_clave" }
router.post('/login', async (req, res) => {
  const { correo, password } = req.body;

  if (!correo || !password) {
    return res.status(400).json({ mensaje: 'Correo y contraseña son requeridos.' });
  }

  try {
    // Buscamos el usuario con su rol para incluir el nombre del rol en el token
    const usuario = await Usuario.findOne({
  where: { correo, activo: 1 },
  include: [{ 
    model: Rol, 
    attributes: ['nombre'] 
  }],
});

    if (!usuario) {
      return res.status(401).json({ mensaje: 'Credenciales incorrectas.' });
    }

    // bcrypt.compare: compara "password" (texto plano) contra el hash guardado
    const passwordValida = await bcrypt.compare(password, usuario.password_hash);

    if (!passwordValida) {
      return res.status(401).json({ mensaje: 'Credenciales incorrectas.' });
    }

    // Lo que guardamos DENTRO del token (no poner datos sensibles aquí)
    const payload = {
  id:     usuario.id,
  correo: usuario.correo,
  id_rol: usuario.id_rol,
  rol:    usuario.role?.nombre ?? 'Sin rol',
};

const token = jwt.sign(payload, process.env.JWT_SECRET, {
  expiresIn: process.env.JWT_EXPIRES_IN,
});

    // Registramos el login en la bitácora
    // Nota: aquí no usamos registrarBitacora() porque esa función usa req.usuario
    // que aún no existe — lo creamos manualmente
    const { Bitacora } = require('../Modelos');
    await Bitacora.create({
      id_usuario:     usuario.id,
      tabla_afectada: 'usuarios',
      id_registro:    usuario.id,
      accion:         'LOGIN',
      detalle:        `Ingreso al sistema desde IP: ${req.ip}`,
      ip_origen:      req.ip,
    }).catch(() => {}); // si falla el log no bloqueamos el login

    return res.json({
  mensaje: 'Login exitoso',
  token,
  usuario: {
    id:     usuario.id,
    correo: usuario.correo,
    rol:    usuario.role?.nombre ?? 'Sin rol',
  },
});
  } catch (err) {
    console.error('Error en login:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor.' });
  }
});

// ─── GET /api/auth/perfil ─────────────────────────────────────
// Devuelve los datos del usuario actualmente logueado
router.get('/perfil', verificarToken, async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.usuario.id, {
      attributes: { exclude: ['password_hash'] },
      include: [{ model: Rol, attributes: ['nombre', 'descripcion'] }],
    });

    if (!usuario) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado.' });
    }

    return res.json(usuario);
  } catch (err) {
    console.error('Error en perfil:', err);
    return res.status(500).json({ mensaje: 'Error interno.' });
  }
});

// ─── POST /api/auth/logout ────────────────────────────────────
// El token JWT no se puede invalidar del lado del servidor (no hay sesión),
// pero registramos el logout en bitácora para trazabilidad.
router.post('/logout', verificarToken, async (req, res) => {
  await registrarBitacora(req, 'usuarios', req.usuario.id, 'LOGOUT', 'Cierre de sesión');
  return res.json({ mensaje: 'Sesión cerrada.' });
});

module.exports = router;