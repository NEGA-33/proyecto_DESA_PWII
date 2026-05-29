// Modelos/Renovacion.js
// Mapea la tabla `renovaciones`
// Registra cada vez que se renueva la vigencia de una organización.
// Guarda la fecha anterior y la nueva para tener un historial completo.

const { DataTypes } = require('sequelize');
const sequelize = require('../db/Connection');

const Renovacion = sequelize.define('renovaciones', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  id_organizacion: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  fecha_renovacion: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  fecha_vencimiento_ant: {
    // Vencimiento ANTES de la renovación — para trazabilidad
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  fecha_vencimiento_nueva: {
    // Vencimiento DESPUÉS de la renovación
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  tomo_nuevo: {
    type: DataTypes.STRING(20),
  },
  folio_nuevo: {
    type: DataTypes.STRING(20),
  },
  observaciones: {
    type: DataTypes.TEXT,
  },
  registrado_por: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  createdAt: 'creado_en',
  updatedAt: false,
});

module.exports = Renovacion;