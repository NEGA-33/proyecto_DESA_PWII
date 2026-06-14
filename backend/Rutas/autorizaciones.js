// Rutas/autorizaciones.js
// Usa el PROCEDIMIENTO autorizar_reeleccion() y las VISTAS
// v_autorizaciones_reeleccion y v_control_presidentes.

const express = require('express');
const router = express.Router();

const { consultarVista, llamarProcedimiento, registrarBitacora } = require('../db/helpers');
const verificarToken = require('../Middlewares/verificarToken');
const verificarRol   = require('../Middlewares/verificarRol');

router.use(verificarToken);

// ─── GET /api/autorizaciones ──────────────────────────────────
// VISTA v_autorizaciones_reeleccion — muestra correo del jefe en vez de id
router.get('/', async (req, res) => {
  try {
    const lista = await consultarVista('v_autorizaciones_reeleccion');
    return res.json(lista);
  } catch (err) {
    return res.status(500).json({ mensaje: 'Error al obtener autorizaciones.' });
  }
});

// ─── GET /api/autorizaciones/control-presidentes ──────────────
// VISTA v_control_presidentes — cuántos períodos tiene cada persona
router.get('/control-presidentes', async (req, res) => {
  try {
    const control = await consultarVista('v_control_presidentes');
    return res.json(control);
  } catch (err) {
    return res.status(500).json({ mensaje: 'Error al obtener control de presidentes.' });
  }
});

// ─── GET /api/autorizaciones/control-presidentes/:dni ─────────
router.get('/control-presidentes/:dni', async (req, res) => {
  try {
    const control = await consultarVista(
      'v_control_presidentes',
      'dni = ?',
      [req.params.dni]
    );
    return res.json(control);
  } catch (err) {
    return res.status(500).json({ mensaje: 'Error al buscar presidente.' });
  }
});

// ─── POST /api/autorizaciones ─────────────────────────────────
// Llama el PROCEDIMIENTO autorizar_reeleccion().
// Solo Jefe de Desarrollo Comunitario o Administrador pueden hacer esto.
//
// Body: { dni, nombre_persona, id_organizacion, nombre_organizacion,
//         categoria_org, periodo_solicitado, justificacion }
//
// El SP hace todo en una transacción:
//   - Inserta en autorizaciones_reeleccion con activa = 1
//   - Registra en bitacora con accion = AUTORIZACION_REELECCION
router.post('/',
  verificarRol(['Administrador', 'Jefe de Desarrollo Comunitario']),
  async (req, res) => {
    const { dni, nombre_persona, id_organizacion, nombre_organizacion,
            categoria_org, periodo_solicitado, justificacion } = req.body;

    if (!dni || !nombre_persona || !id_organizacion || !justificacion) {
      return res.status(400).json({ mensaje: 'Faltan campos requeridos.' });
    }

    try {
      // Llamamos el procedimiento almacenado con todos sus parámetros
      await llamarProcedimiento('autorizar_reeleccion', [
        dni,
        nombre_persona,
        id_organizacion,
        nombre_organizacion,
        categoria_org,
        periodo_solicitado,
        justificacion,
        req.usuario.id,   // p_id_jefe = el jefe logueado
      ]);

      // Bitácora adicional desde el backend (el SP también registra, doble seguridad)
      await registrarBitacora(req, 'autorizaciones_reeleccion', null,
        'AUTORIZACION_REELECCION',
        `Autorización creada para ${nombre_persona} (${dni}) — período ${periodo_solicitado}`);

      return res.status(201).json({
        mensaje: 'Autorización creada. Ya puede registrar al presidente.',
      });
    } catch (err) {
      console.error('Error al crear autorización:', err);
      return res.status(500).json({ mensaje: 'Error al crear autorización.', detalle: err.message });
    }
  }
);

module.exports = router;