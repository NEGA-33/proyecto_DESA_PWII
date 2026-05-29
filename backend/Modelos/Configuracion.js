// Modelos/Configuracion.js
// Mapea la tabla `configuracion`
// Parámetros del sistema editables sin tocar el código:
//   dias_alerta_vencimiento, nombre_firmante_pdf, max_periodos_presidente, etc.

const { DataTypes } = require('sequelize');
const sequelize = require('../db/Connection');

const Configuracion = sequelize.define('configuracion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  clave: {
    // Nombre del parámetro, ej: "dias_alerta_vencimiento"
    type: DataTypes.STRING(80),
    allowNull: false,
  },
  valor: {
    // Valor del parámetro siempre en texto — se convierte en la ruta si es necesario
    type: DataTypes.TEXT,
    allowNull: false,
  },
  descripcion: {
    type: DataTypes.STRING(255),
  },
}, {
  createdAt: false,
  updatedAt: 'actualizado_en',
});

module.exports = Configuracion;