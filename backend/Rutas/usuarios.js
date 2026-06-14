// Rutas/usuarios.js
// Gestión de usuarios del sistema (solo Administrador)

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');

const { Usuario, Rol } = require('../Modelos');
const { registrarBitacora } = require('../db/helpers');
const verificarToken = require('../Middlewares/verificarToken');
const verificarRol = require('../Middlewares/verificarRol');

router.use(verificarToken);
router.use(verificarRol(['Administrador']));

// GET /api/usuarios
router.get('/', async (req, res) => {
  try {
    const usuarios = await Usuario.findAll({
      attributes: { exclude: ['password_hash'] },
      include: [{ model: Rol, attributes: ['nombre'] }],
      order: [['id', 'ASC']],
    });
    return res.json(usuarios);
  } catch (err) {
    return res.status(500).json({ mensaje: 'Error al obtener usuarios.' });
  }
});

// GET /api/usuarios/:id
router.get('/:id', async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id, {
      attributes: { exclude: ['password_hash'] },
      include: [{ model: Rol }],
    });
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado.' });
    return res.json(usuario);
  } catch (err) {
    return res.status(500).json({ mensaje: 'Error.' });
  }
});

// POST /api/usuarios
// Body: { id_empleado, correo, password, id_rol }
router.post('/', async (req, res) => {
  const { id_empleado, correo, password, id_rol } = req.body;

  if (!id_empleado || !correo || !password || !id_rol) {
    return res.status(400).json({ mensaje: 'Faltan campos requeridos.' });
  }

  try {
    // bcrypt.hash: genera el hash de la contraseña (10 = costo del hash)
    const password_hash = await bcrypt.hash(password, 10);

    const nuevo = await Usuario.create({
      id_empleado, correo, password_hash, id_rol,
      creado_por: req.usuario.id,
    });

    await registrarBitacora(req, 'usuarios', nuevo.id, 'CREAR',
      `Usuario creado: ${correo}`);

    return res.status(201).json({ mensaje: 'Usuario creado.', id: nuevo.id });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ mensaje: 'El correo o ID empleado ya existe.' });
    }
    return res.status(500).json({ mensaje: 'Error al crear usuario.' });
  }
});

// PUT /api/usuarios/:id/cambiar-password
router.put('/:id/cambiar-password', async (req, res) => {
  const { nueva_password } = req.body;
  if (!nueva_password) return res.status(400).json({ mensaje: 'nueva_password es requerida.' });

  try {
    const usuario = await Usuario.findByPk(req.params.id);
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado.' });

    const hash = await bcrypt.hash(nueva_password, 10);
    await usuario.update({ password_hash: hash });

    await registrarBitacora(req, 'usuarios', usuario.id, 'EDITAR', 'Contraseña actualizada');
    return res.json({ mensaje: 'Contraseña actualizada.' });
  } catch (err) {
    return res.status(500).json({ mensaje: 'Error al actualizar contraseña.' });
  }
});

// PUT /api/usuarios/:id/toggle-activo
// Activa o desactiva un usuario
router.put('/:id/toggle-activo', async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id);
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado.' });

    const nuevoEstado = usuario.activo ? 0 : 1;
    await usuario.update({ activo: nuevoEstado });

    const accion = nuevoEstado ? 'REACTIVAR' : 'DESACTIVAR';
    await registrarBitacora(req, 'usuarios', usuario.id, accion,
      `Usuario ${nuevoEstado ? 'activado' : 'desactivado'}: ${usuario.correo}`);

    return res.json({ mensaje: `Usuario ${nuevoEstado ? 'activado' : 'desactivado'}.` });
  } catch (err) {
    return res.status(500).json({ mensaje: 'Error al cambiar estado.' });
  }
});

module.exports = router;