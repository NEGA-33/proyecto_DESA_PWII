// Modelos/HistorialPresidente.js
// Mapea la tabla `historial_presidentes`
// Controla cuántos períodos ha ejercido cada persona como presidente.
// La función MySQL contar_periodos_presidente() consulta esta tabla.

const { DataTypes } = require('sequelize');
const sequelize = require('../db/Connection');

const HistorialPresidente = sequelize.define('historial_presidentes', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  dni: {
    type: DataTypes.STRING(15),
    allowNull: false,
  },
  nombre_completo: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  id_organizacion: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  nombre_organizacion: {
    type: DataTypes.STRING(200),
    allowNull: false,
  },
  categoria_org: {
    type: DataTypes.ENUM('patronato', 'junta_agua'),
    allowNull: false,
  },
  fecha_inicio: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  fecha_fin: {
    // NULL mientras el período está activo
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  periodo_numero: {
    // Número de período: 1, 2, 3... Si llega a 3 necesita autorización
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  autorizado_por: {
    // Solo tiene valor si es período 3+ (id del Jefe que autorizó)
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  registrado_por: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  createdAt: 'creado_en',
  updatedAt: false,
});

module.exports = HistorialPresidente;