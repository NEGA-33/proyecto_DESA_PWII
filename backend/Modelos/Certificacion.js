// Modelos/Certificacion.js
// Mapea la tabla `certificaciones`
// Registra cada PDF oficial generado para una organización.
// La generación del PDF en sí es para versiones futuras del sistema.

const { DataTypes } = require('sequelize');
const sequelize = require('../db/Connection');

const Certificacion = sequelize.define('certificaciones', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  id_organizacion: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  numero_certificado: {
    // Correlativo único: ej. "CERT-2026-001"
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  generado_por: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  ruta_archivo: {
    // Ruta en disco donde se guarda el PDF generado
    type: DataTypes.STRING(255),
  },
  observaciones: {
    type: DataTypes.STRING(255),
  },
}, {
  createdAt: 'fecha_generacion',
  updatedAt: false,
});

module.exports = Certificacion;