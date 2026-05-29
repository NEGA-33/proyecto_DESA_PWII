// Modelos/DirectivaHistorial.js
// Mapea la tabla `directiva_historial`
// Archivo histórico de todos los integrantes que alguna vez estuvieron
// en una directiva. Se llena automáticamente al renovar o remover miembros.

const { DataTypes } = require('sequelize');
const sequelize = require('../db/Connection');

const DirectivaHistorial = sequelize.define('directiva_historial', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  id_organizacion: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  id_cargo: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  nombre_completo: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  dni: {
    type: DataTypes.STRING(15),
  },
  telefono_personal: {
    type: DataTypes.STRING(15),
  },
  fecha_inicio: {
    type: DataTypes.DATEONLY,
  },
  fecha_fin: {
    // Fecha en que dejó el cargo
    type: DataTypes.DATEONLY,
  },
  motivo_cambio: {
    type: DataTypes.STRING(255),
  },
  registrado_por: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  createdAt: 'creado_en',
  updatedAt: false,
});

module.exports = DirectivaHistorial;