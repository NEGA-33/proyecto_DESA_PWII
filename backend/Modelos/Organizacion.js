// Modelos/Organizacion.js
// Mapea la tabla `organizaciones` — el núcleo del sistema
// El campo estado es el semáforo: activa / proxima_vencer / vencida / inactiva

const { DataTypes } = require('sequelize');
const sequelize = require('../db/Connection');

const Organizacion = sequelize.define('organizaciones', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nombre: {
    type: DataTypes.STRING(200),
    allowNull: false,
  },
  id_tipo: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  id_zona: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  colonia_sector: {
    type: DataTypes.STRING(150),
  },
  tomo: {
    type: DataTypes.STRING(20),
  },
  folio: {
    type: DataTypes.STRING(20),
  },
  fecha_inscripcion: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  fecha_vencimiento: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  total_directiva: {
    type: DataTypes.INTEGER,
    defaultValue: 7,
    // La BD ya tiene CHECK constraint: solo acepta 7 o 9
  },
  estado: {
    type: DataTypes.ENUM('activa', 'proxima_vencer', 'vencida', 'inactiva'),
    defaultValue: 'activa',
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
  updatedAt: 'actualizado_en',
});

module.exports = Organizacion;