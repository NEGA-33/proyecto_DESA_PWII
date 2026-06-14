// Rutas/configuracion.js
// Parámetros del sistema: días de alerta, nombre de firmante, etc.
// Solo Administrador puede modificar. Todos pueden leer.

const express = require('express');
const router = express.Router();
const { Configuracion } = require('../Modelos');
const { registrarBitacora } = require('../db/helpers');
const verificarToken = require('../Middlewares/verificarToken');
const verificarRol = require('../Middlewares/verificarRol');

router.use(verificarToken);

// GET /api/configuracion — todos los parámetros
router.get('/', async (req, res) => {
  try {
    const config = await Configuracion.findAll({ order: [['clave', 'ASC']] });
    return res.json(config);
  } catch (err) {
    return res.status(500).json({ mensaje: 'Error al obtener configuración.' });
  }
});

// GET /api/configuracion/:clave — valor de un parámetro específico
// Ejemplo: GET /api/configuracion/dias_alerta_vencimiento
router.get('/:clave', async (req, res) => {
  try {
    const param = await Configuracion.findOne({ where: { clave: req.params.clave } });
    if (!param) return res.status(404).json({ mensaje: 'Parámetro no encontrado.' });
    return res.json(param);
  } catch (err) {
    return res.status(500).json({ mensaje: 'Error.' });
  }
});

// PUT /api/configuracion/:clave — actualizar un parámetro
// Body: { "valor": "nuevo valor" }
router.put('/:clave', verificarRol(['Administrador']), async (req, res) => {
  const { valor } = req.body;
  if (valor === undefined) {
    return res.status(400).json({ mensaje: 'El campo valor es requerido.' });
  }

  try {
    const param = await Configuracion.findOne({ where: { clave: req.params.clave } });
    if (!param) return res.status(404).json({ mensaje: 'Parámetro no encontrado.' });

    await param.update({ valor });
    await registrarBitacora(req, 'configuracion', param.id, 'EDITAR',
      `Parámetro "${req.params.clave}" actualizado a: "${valor}"`);

    return res.json({ mensaje: 'Parámetro actualizado.', clave: param.clave, valor: param.valor });
  } catch (err) {
    return res.status(500).json({ mensaje: 'Error al actualizar.' });
  }
});

module.exports = router;