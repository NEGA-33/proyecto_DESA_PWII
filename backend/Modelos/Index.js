// Modelos/index.js
// Este archivo NO define modelos — solo los importa, define las asociaciones
// y los exporta todos juntos.
//
// Las asociaciones le dicen a Sequelize cómo hacer los JOINs:
//   belongsTo → "yo tengo la clave foránea (FK)"
//   hasMany   → "el otro modelo tiene la FK que apunta a mí"

const Rol                  = require('./Rol');
const Usuario              = require('./Usuario');
const Zona                 = require('./Zona');
const TipoOrganizacion     = require('./TipoOrganizacion');
const Organizacion         = require('./Organizacion');
const CargoDirectiva       = require('./CargoDirectiva');
const DirectivaMiembro     = require('./DirectivaMiembro');
const DirectivaHistorial   = require('./DirectivaHistorial');
const HistorialPresidente   = require('./HistorialPresidente');
const Renovacion           = require('./Renovacion');
const AutorizacionReeleccion = require('./AutorizacionReeleccion');
const Certificacion        = require('./Certificacion');
const Configuracion        = require('./Configuracion');
const Bitacora             = require('./Bitacora');

// ─── ASOCIACIONES ─────────────────────────────────────────────

// usuarios ↔ roles
// Un usuario pertenece a un rol (usuarios tiene la FK id_rol)
Usuario.belongsTo(Rol, { foreignKey: 'id_rol' });
Rol.hasMany(Usuario,   { foreignKey: 'id_rol' });

// organizaciones ↔ tipos_organizacion / zonas / usuarios
Organizacion.belongsTo(TipoOrganizacion, { foreignKey: 'id_tipo' });
Organizacion.belongsTo(Zona,             { foreignKey: 'id_zona' });
Organizacion.belongsTo(Usuario,          { foreignKey: 'registrado_por', as: 'registrador' });
TipoOrganizacion.hasMany(Organizacion,   { foreignKey: 'id_tipo' });
Zona.hasMany(Organizacion,               { foreignKey: 'id_zona' });

// directiva_miembros ↔ organizaciones / cargos_directiva / autorizaciones
DirectivaMiembro.belongsTo(Organizacion,         { foreignKey: 'id_organizacion' });
DirectivaMiembro.belongsTo(CargoDirectiva,        { foreignKey: 'id_cargo' });
DirectivaMiembro.belongsTo(AutorizacionReeleccion, { foreignKey: 'id_autorizacion_reeleccion', as: 'autorizacion' });
Organizacion.hasMany(DirectivaMiembro,            { foreignKey: 'id_organizacion' });
CargoDirectiva.hasMany(DirectivaMiembro,          { foreignKey: 'id_cargo' });

// directiva_historial ↔ organizaciones / cargos_directiva
DirectivaHistorial.belongsTo(Organizacion,  { foreignKey: 'id_organizacion' });
DirectivaHistorial.belongsTo(CargoDirectiva, { foreignKey: 'id_cargo' });
Organizacion.hasMany(DirectivaHistorial,    { foreignKey: 'id_organizacion' });

// historial_presidentes ↔ organizaciones
HistorialPresidente.belongsTo(Organizacion, { foreignKey: 'id_organizacion' });
Organizacion.hasMany(HistorialPresidente,   { foreignKey: 'id_organizacion' });

// renovaciones ↔ organizaciones
Renovacion.belongsTo(Organizacion, { foreignKey: 'id_organizacion' });
Organizacion.hasMany(Renovacion,   { foreignKey: 'id_organizacion' });

// certificaciones ↔ organizaciones
Certificacion.belongsTo(Organizacion, { foreignKey: 'id_organizacion' });
Organizacion.hasMany(Certificacion,   { foreignKey: 'id_organizacion' });

// autorizaciones_reeleccion ↔ usuarios
AutorizacionReeleccion.belongsTo(Usuario, { foreignKey: 'autorizado_por', as: 'jefe' });

// bitacora ↔ usuarios
Bitacora.belongsTo(Usuario, { foreignKey: 'id_usuario' });
Usuario.hasMany(Bitacora,   { foreignKey: 'id_usuario' });

// ─── EXPORTAR TODOS LOS MODELOS ───────────────────────────────
// Las rutas y helpers importan desde aquí:
// const { Organizacion, Usuario } = require('../Modelos');

module.exports = {
  Rol,
  Usuario,
  Zona,
  TipoOrganizacion,
  Organizacion,
  CargoDirectiva,
  DirectivaMiembro,
  DirectivaHistorial,
  HistorialPresidente,
  Renovacion,
  AutorizacionReeleccion,
  Certificacion,
  Configuracion,
  Bitacora,
};