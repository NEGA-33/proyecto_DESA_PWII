// Modelos/CargoDirectiva.js
// Mapea la tabla `cargos_directiva`
// Los 9 cargos: Presidente, Vicepresidente, Secretario, Tesorero,
//               Fiscal, Vocal I, Vocal II, Vocal III, Vocal IV

const { DataTypes } = require('sequelize');
const sequelize = require('../db/Connection');

const CargoDirectiva = sequelize.define('cargos_directiva', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nombre: {
    type: DataTypes.STRING(80),
    allowNull: false,
  },
  orden: {
    // Define el orden en que se muestran los cargos (Presidente = 1, etc.)
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  obligatorio: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
  },
  es_presidente: {
    // Flag para identificar al Presidente y aplicar el control de reelección
    type: DataTypes.TINYINT,
    defaultValue: 0,
  },
}, {
  createdAt: false,
  updatedAt: false,
});

module.exports = CargoDirectiva;