// Modelos/Bitacora.js
// Mapea la tabla `bitacora`
// Registro de auditoría de cada acción importante en el sistema.
// Nunca se edita ni elimina — solo se inserta.

const { DataTypes } = require('sequelize');
const sequelize = require('../db/Connection');

const Bitacora = sequelize.define('bitacora', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  id_usuario: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  tabla_afectada: {
    type: DataTypes.STRING(60),
    allowNull: false,
  },
  id_registro: {
    // ID del registro que fue afectado (puede ser null en acciones globales)
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  accion: {
    type: DataTypes.ENUM(
      'CREAR', 'EDITAR', 'DESACTIVAR', 'REACTIVAR', 'RENOVAR',
      'GENERAR_PDF', 'LOGIN', 'LOGOUT', 'CAMBIO_DIRECTIVA',
      'AUTORIZACION_REELECCION', 'RECHAZO_VALIDACION'
    ),
    allowNull: false,
  },
  detalle: {
    type: DataTypes.TEXT,
  },
  ip_origen: {
    type: DataTypes.STRING(45),
  },
}, {
  createdAt: 'creado_en',
  updatedAt: false,
});

module.exports = Bitacora;