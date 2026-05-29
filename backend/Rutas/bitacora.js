// Rutas/bitacora.js
// Consulta del registro de auditoría. Solo lectura.
// Usa la VISTA v_bitacora_detalle que muestra correo del usuario en lugar de id.

const express = require('express');
const router = express.Router();
const { consultarVista } = require('../db/helpers');
const verificarToken = require('../Middlewares/verificarToken');
const verificarRol = require('../Middlewares/verificarRol');

router.use(verificarToken);
router.use(verificarRol(['Administrador', 'Jefe de Desarrollo Comunitario']));

// GET /api/bitacora
// Acepta filtros: ?accion=LOGIN  ?tabla=organizaciones  ?limite=50
router.get('/', async (req, res) => {
  try {
    const condiciones = [];
    const valores = [];

    if (req.query.accion) { condiciones.push('accion = ?'); valores.push(req.query.accion); }
    if (req.query.tabla)  { condiciones.push('tabla_afectada = ?'); valores.push(req.query.tabla); }

    const where = condiciones.length > 0 ? condiciones.join(' AND ') : '';
    let registros = await consultarVista('v_bitacora_detalle', where, valores);

    // Limitar resultados si se pide (por defecto los últimos 100)
    const limite = parseInt(req.query.limite) || 100;
    registros = registros.slice(0, limite);

    return res.json(registros);
  } catch (err) {
    console.error('Error en bitácora:', err);
    return res.status(500).json({ mensaje: 'Error al obtener bitácora.' });
  }
});

module.exports = router;