// db/helpers.js
// Funciones utilitarias para todo lo que no tiene modelo Sequelize:
//   consultarVista()       → SELECT * FROM v_nombre
//   llamarProcedimiento()  → CALL sp_nombre(params)
//   llamarFuncion()        → SELECT fn_nombre(params)
//   registrarBitacora()    → INSERT en tabla bitacora

const sequelize = require('./Connection');

// Importamos Bitacora desde la nueva ubicación — Modelos/ está al mismo nivel que db/
const { Bitacora } = require('../Modelos');

// ─── CONSULTAR VISTA ──────────────────────────────────────────
// Las vistas son SELECTs guardados en MySQL con nombre propio.
// Se usan exactamente igual que una tabla, pero con sequelize.query()
// porque Sequelize no define modelos para vistas.
//
// Uso: const filas = await consultarVista('v_dashboard_stats');
//      const alertas = await consultarVista('v_alertas_vigencia', 'estado = ?', ['vencida']);

const consultarVista = async (nombreVista, condicionWhere = '', valores = []) => {
  const sql = condicionWhere
    ? `SELECT * FROM \`${nombreVista}\` WHERE ${condicionWhere}`
    : `SELECT * FROM \`${nombreVista}\``;

  // sequelize.query devuelve [filas, metadatos] — solo usamos las filas
  const [filas] = await sequelize.query(sql, {
    replacements: valores,
    type: sequelize.QueryTypes.SELECT,
  });
  return filas;
};

// ─── LLAMAR PROCEDIMIENTO ALMACENADO ─────────────────────────
// Los procedimientos se ejecutan con CALL.
// Procedimientos disponibles en la BD:
//   actualizar_estados()
//   renovar_directiva(p_id_org, p_id_usuario, p_motivo)
//   autorizar_reeleccion(p_dni, p_nombre, p_id_org, p_nombre_org,
//                        p_categoria, p_periodo, p_justificacion, p_id_jefe)
//
// Uso: await llamarProcedimiento('actualizar_estados', []);
//      await llamarProcedimiento('renovar_directiva', [id_org, id_usuario, motivo]);

const llamarProcedimiento = async (nombreSP, params = []) => {
  const placeholders = params.map(() => '?').join(', ');
  const sql = `CALL ${nombreSP}(${placeholders})`;

  const [resultado] = await sequelize.query(sql, {
    replacements: params,
    type: sequelize.QueryTypes.RAW,
  });
  return resultado;
};

// ─── LLAMAR FUNCIÓN MYSQL ─────────────────────────────────────
// Las funciones MySQL retornan un solo valor escalar.
// Funciones disponibles en la BD:
//   contar_periodos_presidente(p_dni)          → INT
//   tiene_autorizacion_activa(p_dni, p_id_org) → 1 o 0
//   verificar_conflicto_org(p_dni, p_id_org)   → 1 o 0
//
// Uso: const n = await llamarFuncion('contar_periodos_presidente', ['0703-1996-02083']);

const llamarFuncion = async (nombreFn, params = []) => {
  const placeholders = params.map(() => '?').join(', ');
  const sql = `SELECT ${nombreFn}(${placeholders}) AS resultado`;

  const [filas] = await sequelize.query(sql, {
    replacements: params,
    type: sequelize.QueryTypes.SELECT,
  });
  return filas[0]?.resultado ?? null;
};

// ─── REGISTRAR EN BITÁCORA ────────────────────────────────────
// Graba cada acción importante. Si falla el log no interrumpe
// la operación principal — solo muestra advertencia en consola.
//
// Uso: await registrarBitacora(req, 'organizaciones', nueva.id, 'CREAR', 'descripción');

const registrarBitacora = async (req, tabla, idRegistro, accion, detalle = null) => {
  try {
    await Bitacora.create({
      id_usuario:     req.usuario.id,
      tabla_afectada: tabla,
      id_registro:    idRegistro,
      accion,
      detalle,
      ip_origen: req.ip || null,
    });
  } catch (err) {
    console.error('⚠️  Error al registrar en bitácora:', err.message);
  }
};

module.exports = { consultarVista, llamarProcedimiento, llamarFuncion, registrarBitacora };