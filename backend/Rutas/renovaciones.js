// Rutas/renovaciones.js
// Renueva la vigencia de una organización.
// Al renovar: actualiza fecha_vencimiento en organizaciones,
// cambia estado a 'activa', guarda el registro histórico en renovaciones.

const express = require('express');
const router = express.Router();

const { Renovacion, Organizacion, TipoOrganizacion } = require('../Modelos');
const { registrarBitacora } = require('../db/helpers');
const verificarToken = require('../Middlewares/verificarToken');
const verificarRol = require('../Middlewares/verificarRol');

router.use(verificarToken);

// ─── GET /api/renovaciones/organizacion/:id ───────────────────
// Historial de todas las renovaciones de una organización
router.get('/organizacion/:id', async (req, res) => {
  try {
    const renovaciones = await Renovacion.findAll({
      where: { id_organizacion: req.params.id },
      order: [['creado_en', 'DESC']],
    });
    return res.json(renovaciones);
  } catch (err) {
    return res.status(500).json({ mensaje: 'Error al obtener renovaciones.' });
  }
});

// ─── POST /api/renovaciones ───────────────────────────────────
// Body: { id_organizacion, fecha_renovacion, tomo_nuevo, folio_nuevo, observaciones }
router.post('/', verificarRol(['Administrador', 'Jefe de Desarrollo Comunitario', 'Técnico']),
  async (req, res) => {
    const { id_organizacion, fecha_renovacion, tomo_nuevo, folio_nuevo, observaciones } = req.body;

    if (!id_organizacion || !fecha_renovacion) {
      return res.status(400).json({ mensaje: 'id_organizacion y fecha_renovacion son requeridos.' });
    }

    try {
      const org = await Organizacion.findByPk(id_organizacion, {
        include: [{ model: TipoOrganizacion }],
      });

      if (!org) return res.status(404).json({ mensaje: 'Organización no encontrada.' });

      // La nueva vigencia se calcula desde HOY (fecha de renovación), no desde el vencimiento anterior
      const fechaRen = new Date(fecha_renovacion);
      const nuevaFechaVenc = new Date(fechaRen);
      nuevaFechaVenc.setMonth(nuevaFechaVenc.getMonth() + org.tipo_organizacion.vigencia_meses);
      const nuevaFechaVencStr = nuevaFechaVenc.toISOString().split('T')[0];

      // Guardamos el registro histórico de la renovación
      const renovacion = await Renovacion.create({
        id_organizacion,
        fecha_renovacion,
        fecha_vencimiento_ant: org.fecha_vencimiento,   // guardamos la anterior
        fecha_vencimiento_nueva: nuevaFechaVencStr,
        tomo_nuevo, folio_nuevo, observaciones,
        registrado_por: req.usuario.id,
      });

      // Actualizamos la organización con los nuevos datos
      await org.update({
        fecha_vencimiento: nuevaFechaVencStr,
        estado: 'activa',
        tomo: tomo_nuevo || org.tomo,
        folio: folio_nuevo || org.folio,
      });

      await registrarBitacora(req, 'organizaciones', id_organizacion, 'RENOVAR',
        `Renovada hasta: ${nuevaFechaVencStr}`);

      return res.status(201).json({
        mensaje: 'Organización renovada exitosamente.',
        fecha_vencimiento_nueva: nuevaFechaVencStr,
        id_renovacion: renovacion.id,
      });
    } catch (err) {
      console.error('Error al renovar:', err);
      return res.status(500).json({ mensaje: 'Error al renovar organización.' });
    }
  }
);

module.exports = router;