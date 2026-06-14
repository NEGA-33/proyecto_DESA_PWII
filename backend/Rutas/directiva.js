// Rutas/directiva.js
// Gestión de directiva usando las FUNCIONES MySQL para las validaciones:
//   verificar_conflicto_org(dni, id_org) → detecta DNI en organización opuesta
//   contar_periodos_presidente(dni)       → cuenta períodos como presidente
//   tiene_autorizacion_activa(dni, id_org)→ verifica si hay autorización especial
// Y el PROCEDIMIENTO renovar_directiva() para cambiar directiva completa.

const express = require('express');
const router = express.Router();

const { DirectivaMiembro, DirectivaHistorial, HistorialPresidente,
        AutorizacionReeleccion, Organizacion, CargoDirectiva,
        TipoOrganizacion } = require('../Modelos');
const { consultarVista, llamarProcedimiento, llamarFuncion,
        registrarBitacora } = require('../db/helpers');
const verificarToken = require('../Middlewares/verificarToken');
const verificarRol   = require('../Middlewares/verificarRol');

router.use(verificarToken);

// ─── GET /api/directiva/organizacion/:id ─────────────────────
// Usa la VISTA v_directiva_activa: devuelve miembros activos con cargo,
// ordenados por cargo.orden. Ya tiene el JOIN con cargos_directiva.
router.get('/organizacion/:id', async (req, res) => {
  try {
    const directiva = await consultarVista(
      'v_directiva_activa',
      'id_organizacion = ?',
      [req.params.id]
    );
    return res.json(directiva);
  } catch (err) {
    console.error('Error al obtener directiva:', err);
    return res.status(500).json({ mensaje: 'Error al obtener directiva.' });
  }
});

// ─── GET /api/directiva/verificar-dni ────────────────────────
// Llama la FUNCIÓN verificar_conflicto_org(dni, id_org).
// Retorna 1 si el DNI ya está en una organización del tipo opuesto.
// El frontend llama esto antes de mostrar el formulario de registro.
//
// Ejemplo: GET /api/directiva/verificar-dni?dni=0703-1996-02083&id_organizacion=3
router.get('/verificar-dni', async (req, res) => {
  const { dni, id_organizacion } = req.query;

  if (!dni || !id_organizacion) {
    return res.status(400).json({ mensaje: 'Se requieren dni e id_organizacion.' });
  }

  try {
    // Llamamos la función MySQL — retorna 1 (conflicto) o 0 (libre)
    const tieneConflicto = await llamarFuncion('verificar_conflicto_org', [dni, id_organizacion]);

    if (tieneConflicto === 1) {
      return res.json({
        puede_registrar: false,
        motivo: 'Este DNI ya pertenece a la directiva activa de una organización del tipo opuesto.',
      });
    }

    return res.json({ puede_registrar: true });
  } catch (err) {
    console.error('Error verificando DNI:', err);
    return res.status(500).json({ mensaje: 'Error al verificar DNI.' });
  }
});

// ─── GET /api/directiva/verificar-presidente ─────────────────
// Usa dos FUNCIONES MySQL:
//   contar_periodos_presidente(dni)          → cuántos períodos tiene
//   tiene_autorizacion_activa(dni, id_org)   → si hay autorización pendiente de usar
//
// Ejemplo: GET /api/directiva/verificar-presidente?dni=0703-1996-02083&id_organizacion=1
router.get('/verificar-presidente', async (req, res) => {
  const { dni, id_organizacion } = req.query;

  if (!dni || !id_organizacion) {
    return res.status(400).json({ mensaje: 'Se requieren dni e id_organizacion.' });
  }

  try {
    // Función 1: cuántos períodos totales tiene este DNI como presidente
    const totalPeriodos = await llamarFuncion('contar_periodos_presidente', [dni]);

    // Función 2: ¿tiene una autorización especial activa para esta org?
    const tieneAutorizacion = await llamarFuncion('tiene_autorizacion_activa', [dni, id_organizacion]);

    const puedeSerPresidente = totalPeriodos < 2 || tieneAutorizacion === 1;

    return res.json({
      puede_ser_presidente: puedeSerPresidente,
      total_periodos: totalPeriodos || 0,
      tiene_autorizacion: tieneAutorizacion === 1,
      mensaje: !puedeSerPresidente
        ? 'La persona seleccionada ya cumplió dos períodos como presidente. Solo el Jefe de Desarrollo Comunitario puede autorizar nuevamente este registro.'
        : null,
    });
  } catch (err) {
    console.error('Error verificando presidente:', err);
    return res.status(500).json({ mensaje: 'Error al verificar presidente.' });
  }
});

// ─── POST /api/directiva ──────────────────────────────────────
// Agregar un miembro a la directiva. Valida con funciones MySQL antes de insertar.
// Body: { id_organizacion, id_cargo, nombre_completo, dni,
//         telefono_personal, telefono_alternativo, fecha_inicio }
router.post('/',
  verificarRol(['Administrador', 'Jefe de Desarrollo Comunitario', 'Técnico']),
  async (req, res) => {
    const { id_organizacion, id_cargo, nombre_completo, dni,
            telefono_personal, telefono_alternativo, fecha_inicio } = req.body;

    if (!id_organizacion || !id_cargo || !nombre_completo || !dni) {
      return res.status(400).json({ mensaje: 'Faltan campos requeridos.' });
    }

    try {
      // ── VALIDACIÓN 1: función verificar_conflicto_org ──────────────
      // MySQL ya tiene el trigger, pero validamos antes para dar mensaje claro
      const tieneConflicto = await llamarFuncion('verificar_conflicto_org', [dni, id_organizacion]);
      if (tieneConflicto === 1) {
        return res.status(409).json({
          mensaje: 'Este DNI ya pertenece a la directiva activa de una organización del tipo opuesto.',
          codigo: 'DNI_DUPLICADO',
        });
      }

      // ── VALIDACIÓN 2: si el cargo es Presidente, verificar períodos ─
      const cargo = await CargoDirectiva.findByPk(id_cargo);

      if (cargo && cargo.es_presidente) {
        const totalPeriodos  = await llamarFuncion('contar_periodos_presidente', [dni]);
        const tieneAutoriz   = await llamarFuncion('tiene_autorizacion_activa', [dni, id_organizacion]);

        if (totalPeriodos >= 2 && !tieneAutoriz) {
          return res.status(409).json({
            mensaje: 'La persona seleccionada ya cumplió dos períodos como presidente. Solo el Jefe de Desarrollo Comunitario puede autorizar nuevamente este registro.',
            codigo: 'LIMITE_PRESIDENCIA',
            total_periodos: totalPeriodos,
          });
        }
      }

      // ── INSERTAR MIEMBRO ───────────────────────────────────────────
      const nuevo = await DirectivaMiembro.create({
        id_organizacion, id_cargo, nombre_completo, dni,
        telefono_personal, telefono_alternativo,
        fecha_inicio: fecha_inicio || new Date().toISOString().split('T')[0],
      });

      await registrarBitacora(req, 'directiva_miembros', nuevo.id, 'CREAR',
        `Miembro agregado: ${nombre_completo} (${dni}) en org ${id_organizacion}`);

      return res.status(201).json({ mensaje: 'Miembro agregado a la directiva.', id: nuevo.id });
    } catch (err) {
      console.error('Error al agregar miembro:', err);
      // Si el trigger de MySQL dispara un error, lo capturamos aquí
      if (err.message && err.message.includes('ER_SIGNAL_EXCEPTION')) {
        return res.status(409).json({ mensaje: err.message, codigo: 'ERROR_BD' });
      }
      return res.status(500).json({ mensaje: 'Error al agregar miembro.', detalle: err.message });
    }
  }
);

// ─── POST /api/directiva/renovar/:id_org ─────────────────────
// Llama el PROCEDIMIENTO renovar_directiva(p_id_org, p_id_usuario, p_motivo).
// Este SP hace todo en una transacción:
//   1. Archiva la directiva actual en directiva_historial
//   2. Cierra el período activo en historial_presidentes
//   3. Desactiva todos los miembros actuales (activo = 0)
// El frontend luego puede registrar los nuevos miembros uno a uno.
router.post('/renovar/:id_org',
  verificarRol(['Administrador', 'Jefe de Desarrollo Comunitario', 'Técnico']),
  async (req, res) => {
    const { motivo } = req.body;
    const id_org = req.params.id_org;

    if (!motivo) {
      return res.status(400).json({ mensaje: 'El campo motivo es requerido.' });
    }

    try {
      // Llamamos el procedimiento almacenado
      await llamarProcedimiento('renovar_directiva', [
        id_org,
        req.usuario.id,  // id del usuario logueado
        motivo,
      ]);

      await registrarBitacora(req, 'directiva_miembros', id_org, 'CAMBIO_DIRECTIVA',
        `Directiva renovada. Motivo: ${motivo}`);

      return res.json({
        mensaje: 'Directiva archivada correctamente. Ya puede registrar los nuevos integrantes.',
      });
    } catch (err) {
      console.error('Error al renovar directiva:', err);
      return res.status(500).json({ mensaje: 'Error al renovar directiva.', detalle: err.message });
    }
  }
);

// ─── PUT /api/directiva/:id ───────────────────────────────────
router.put('/:id',
  verificarRol(['Administrador', 'Jefe de Desarrollo Comunitario', 'Técnico']),
  async (req, res) => {
    try {
      const miembro = await DirectivaMiembro.findByPk(req.params.id);
      if (!miembro) return res.status(404).json({ mensaje: 'Miembro no encontrado.' });

      const { nombre_completo, telefono_personal, telefono_alternativo } = req.body;
      await miembro.update({ nombre_completo, telefono_personal, telefono_alternativo });

      await registrarBitacora(req, 'directiva_miembros', miembro.id, 'EDITAR',
        `Datos editados: ${miembro.dni}`);

      return res.json({ mensaje: 'Miembro actualizado.' });
    } catch (err) {
      return res.status(500).json({ mensaje: 'Error al actualizar miembro.' });
    }
  }
);

// ─── DELETE /api/directiva/:id ────────────────────────────────
// Desactiva un miembro y lo archiva en directiva_historial manualmente
// (para remover integrantes individuales sin renovar toda la directiva)
router.delete('/:id',
  verificarRol(['Administrador', 'Jefe de Desarrollo Comunitario', 'Técnico']),
  async (req, res) => {
    const { motivo_cambio } = req.body;

    try {
      const miembro = await DirectivaMiembro.findByPk(req.params.id);
      if (!miembro) return res.status(404).json({ mensaje: 'Miembro no encontrado.' });

      await DirectivaHistorial.create({
        id_organizacion: miembro.id_organizacion,
        id_cargo:        miembro.id_cargo,
        nombre_completo: miembro.nombre_completo,
        dni:             miembro.dni,
        telefono_personal: miembro.telefono_personal,
        fecha_inicio:    miembro.fecha_inicio,
        fecha_fin:       new Date().toISOString().split('T')[0],
        motivo_cambio:   motivo_cambio || 'Baja de directiva',
        registrado_por:  req.usuario.id,
      });

      // Si era presidente, cerrar su período
      const cargo = await CargoDirectiva.findByPk(miembro.id_cargo);
      if (cargo && cargo.es_presidente) {
        await HistorialPresidente.update(
          { fecha_fin: new Date().toISOString().split('T')[0] },
          { where: { id_organizacion: miembro.id_organizacion, dni: miembro.dni, fecha_fin: null } }
        );
      }

      await miembro.update({ activo: 0 });

      await registrarBitacora(req, 'directiva_miembros', miembro.id, 'CAMBIO_DIRECTIVA',
        `Miembro removido: ${miembro.nombre_completo}`);

      return res.json({ mensaje: 'Miembro removido de la directiva.' });
    } catch (err) {
      return res.status(500).json({ mensaje: 'Error al remover miembro.' });
    }
  }
);

module.exports = router;