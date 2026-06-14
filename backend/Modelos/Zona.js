// Modelos/Zona.js
// Mapea la tabla `zonas`
// Contiene las 11 zonas del municipio: Altiplano, Villa Santa, Urbana, etc.

const { DataTypes } = require('sequelize');
const sequelize = require('../db/Connection');

const Zona = sequelize.define('zonas', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nombre: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  activo: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
  },
}, {
  createdAt: false,
  updatedAt: false,
});

module.exports = Zona;