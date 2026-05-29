// Rutas/organizaciones.js
// Usa el PROCEDIMIENTO actualizar_estados() y las VISTAS:
//   v_organizaciones_completo, v_dashboard_stats, v_alertas_vigencia

const express = require('express');
const router  = express.Router();

const { Organizacion, TipoOrganizacion, Zona,
        DirectivaMiembro, CargoDirectiva } = require('../Modelos');
const { consultarVista, llamarProcedimiento,
        registrarBitacora } = require('../db/helpers');
const verificarToken = require('../Middlewares/verificarToken');
const verificarRol   = require('../Middlewares/verificarRol');

router.use(verificarToken);

// ─── GET /api/organizaciones ──────────────────────────────────
// VISTA v_organizaciones_completo — ya tiene JOIN con tipo, zona
// y calcula dias_para_vencer automáticamente desde MySQL.
// Filtros opcionales: ?estado=activa  ?categoria=patronato
router.get('/', async (req, res) => {
  try {
    const condiciones = [];
    const valores = [];

    if (req.query.estado)    { condiciones.push('estado = ?');    valores.push(req.query.estado); }
    if (req.query.categoria) { condiciones.push('categoria = ?'); valores.push(req.query.categoria); }

    const where = condiciones.join(' AND ');
    const org = await consultarVista('v_organizaciones_completo', where, valores);
    return res.json(org);
  } catch (err) {
    console.error('Error al listar organizaciones:', err);
    return res.status(500).json({ mensaje: 'Error al obtener organizaciones.' });
  }
});

// ─── GET /api/organizaciones/dashboard ───────────────────────
// VISTA v_dashboard_stats — conteos para el panel principal
// Retorna: { total_organizaciones, total_activas, total_proximas_vencer,
//            total_vencidas, total_patronatos, total_juntas_agua }
router.get('/dashboard', async (req, res) => {
  try {
    const filas = await consultarVista('v_dashboard_stats');
    return res.json(filas[0] || {});
  } catch (err) {
    return res.status(500).json({ mensaje: 'Error al obtener estadísticas.' });
  }
});

// ─── GET /api/organizaciones/alertas ─────────────────────────
// VISTA v_alertas_vigencia — solo proxima_vencer y vencidas,
// con dias_para_vencer calculado por MySQL (puede ser negativo si ya venció)
router.get('/alertas', async (req, res) => {
  try {
    const alertas = await consultarVista('v_alertas_vigencia');
    return res.json(alertas);
  } catch (err) {
    return res.status(500).json({ mensaje: 'Error al obtener alertas.' });
  }
});

// ─── POST /api/organizaciones/actualizar-estados ─────────────
// Llama el PROCEDIMIENTO actualizar_estados().
// Normalmente lo ejecuta el evento MySQL cada noche,
// pero esta ruta permite forzarlo manualmente desde el panel de admin.
router.post('/actualizar-estados',
  verificarRol(['Administrador']),
  async (req, res) => {
    try {
      // El SP recorre todas las organizaciones activas y recalcula
      // su estado: activa / proxima_vencer / vencida
      await llamarProcedimiento('actualizar_estados', []);

      await registrarBitacora(req, 'organizaciones', null, 'EDITAR',
        'Estados de organizaciones recalculados manualmente');

      return res.json({ mensaje: 'Estados actualizados correctamente.' });
    } catch (err) {
      console.error('Error al actualizar estados:', err);
      return res.status(500).json({ mensaje: 'Error al actualizar estados.', detalle: err.message });
    }
  }
);

// ─── GET /api/organizaciones/:id ─────────────────────────────
// Detalle completo: datos + directiva activa actual
router.get('/:id', async (req, res) => {
  try {
    const org = await Organizacion.findByPk(req.params.id, {
      include: [
        { model: TipoOrganizacion },
        { model: Zona },
        {
          model: DirectivaMiembro,
          where: { activo: 1 },
          required: false,
          include: [{ model: CargoDirectiva, attributes: ['nombre', 'orden', 'es_presidente'] }],
        },
      ],
    });
    if (!org) return res.status(404).json({ mensaje: 'Organización no encontrada.' });
    return res.json(org);
  } catch (err) {
    return res.status(500).json({ mensaje: 'Error al obtener organización.' });
  }
});

// ─── POST /api/organizaciones ─────────────────────────────────
router.post('/',
  verificarRol(['Administrador', 'Jefe de Desarrollo Comunitario', 'Técnico']),
  async (req, res) => {
    const { nombre, id_tipo, id_zona, colonia_sector, tomo, folio,
            fecha_inscripcion, total_directiva, observaciones } = req.body;

    if (!nombre || !id_tipo || !id_zona || !fecha_inscripcion) {
      return res.status(400).json({ mensaje: 'Faltan campos requeridos.' });
    }

    const dir = total_directiva || 7;
    if (dir !== 7 && dir !== 9) {
      return res.status(400).json({ mensaje: 'La directiva debe tener 7 o 9 integrantes.' });
    }

    try {
      const tipo = await TipoOrganizacion.findByPk(id_tipo);
      if (!tipo) return res.status(400).json({ mensaje: 'Tipo de organización no válido.' });

      // Calcular fecha de vencimiento según vigencia_meses del tipo
      const fechaInsc = new Date(fecha_inscripcion);
      const fechaVenc = new Date(fechaInsc);
      fechaVenc.setMonth(fechaVenc.getMonth() + tipo.vigencia_meses);
      const fechaVencStr = fechaVenc.toISOString().split('T')[0];

      const nueva = await Organizacion.create({
        nombre, id_tipo, id_zona, colonia_sector, tomo, folio,
        fecha_inscripcion, fecha_vencimiento: fechaVencStr,
        total_directiva: dir, observaciones,
        registrado_por: req.usuario.id,
      });

      await registrarBitacora(req, 'organizaciones', nueva.id, 'CREAR',
        `Organización creada: ${nombre}`);

      return res.status(201).json({
        mensaje: 'Organización creada exitosamente.',
        id: nueva.id,
        fecha_vencimiento: fechaVencStr,
      });
    } catch (err) {
      console.error('Error al crear organización:', err);
      return res.status(500).json({ mensaje: 'Error al crear organización.', detalle: err.message });
    }
  }
);

// ─── PUT /api/organizaciones/:id ─────────────────────────────
router.put('/:id',
  verificarRol(['Administrador', 'Jefe de Desarrollo Comunitario', 'Técnico']),
  async (req, res) => {
    try {
      const org = await Organizacion.findByPk(req.params.id);
      if (!org) return res.status(404).json({ mensaje: 'Organización no encontrada.' });

      const { nombre, id_zona, colonia_sector, tomo, folio, observaciones, estado } = req.body;
      await org.update({ nombre, id_zona, colonia_sector, tomo, folio, observaciones, estado });

      await registrarBitacora(req, 'organizaciones', org.id, 'EDITAR',
        `Datos editados: ${JSON.stringify(req.body)}`);

      return res.json({ mensaje: 'Organización actualizada correctamente.' });
    } catch (err) {
      return res.status(500).json({ mensaje: 'Error al actualizar organización.' });
    }
  }
);

// ─── DELETE /api/organizaciones/:id ──────────────────────────
// Borrado lógico — estado = 'inactiva'
router.delete('/:id',
  verificarRol(['Administrador', 'Jefe de Desarrollo Comunitario']),
  async (req, res) => {
    try {
      const org = await Organizacion.findByPk(req.params.id);
      if (!org) return res.status(404).json({ mensaje: 'Organización no encontrada.' });

      await org.update({ estado: 'inactiva' });
      await registrarBitacora(req, 'organizaciones', org.id, 'DESACTIVAR',
        `Desactivada: ${org.nombre}`);

      return res.json({ mensaje: 'Organización desactivada.' });
    } catch (err) {
      return res.status(500).json({ mensaje: 'Error al desactivar organización.' });
    }
  }
);

// ─── POST /api/organizaciones/:id/reactivar ───────────────────
router.post('/:id/reactivar',
  verificarRol(['Administrador', 'Jefe de Desarrollo Comunitario']),
  async (req, res) => {
    try {
      const org = await Organizacion.findByPk(req.params.id);
      if (!org) return res.status(404).json({ mensaje: 'Organización no encontrada.' });

      await org.update({ estado: 'activa' });
      await registrarBitacora(req, 'organizaciones', org.id, 'REACTIVAR',
        `Reactivada: ${org.nombre}`);

      return res.json({ mensaje: 'Organización reactivada.' });
    } catch (err) {
      return res.status(500).json({ mensaje: 'Error al reactivar.' });
    }
  }
);

module.exports = router;