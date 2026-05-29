// Rutas/catalogos.js
// Catálogos de solo lectura para llenar selects en el frontend.
// No modifican datos, solo consultan.

const express = require('express');
const router = express.Router();
const { Zona, TipoOrganizacion, CargoDirectiva, Rol } = require('../Modelos');
const verificarToken = require('../Middlewares/verificarToken');

router.use(verificarToken);

// GET /api/catalogos/zonas
router.get('/zonas', async (req, res) => {
  try {
    const zonas = await Zona.findAll({ where: { activo: 1 }, order: [['nombre', 'ASC']] });
    return res.json(zonas);
  } catch (err) { return res.status(500).json({ mensaje: 'Error.' }); }
});

// GET /api/catalogos/tipos
router.get('/tipos', async (req, res) => {
  try {
    const tipos = await TipoOrganizacion.findAll({ where: { activo: 1 }, order: [['nombre', 'ASC']] });
    return res.json(tipos);
  } catch (err) { return res.status(500).json({ mensaje: 'Error.' }); }
});

// GET /api/catalogos/cargos
router.get('/cargos', async (req, res) => {
  try {
    const cargos = await CargoDirectiva.findAll({ order: [['orden', 'ASC']] });
    return res.json(cargos);
  } catch (err) { return res.status(500).json({ mensaje: 'Error.' }); }
});

// GET /api/catalogos/roles
router.get('/roles', async (req, res) => {
  try {
    const roles = await Rol.findAll({ order: [['id', 'ASC']] });
    return res.json(roles);
  } catch (err) { return res.status(500).json({ mensaje: 'Error.' }); }
});

module.exports = router;