// Modelos/TipoOrganizacion.js
// Mapea la tabla `tipos_organizacion`
// Los 4 tipos: Patronato Urbano (12m), Patronato Rural (12m),
//              Junta Agua Urbana (24m), Junta Agua Rural (24m)

const { DataTypes } = require('sequelize');
const sequelize = require('../db/Connection');

const TipoOrganizacion = sequelize.define('tipos_organizacion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nombre: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  categoria: {
    type: DataTypes.ENUM('patronato', 'junta_agua'),
    allowNull: false,
  },
  vigencia_meses: {
    type: DataTypes.INTEGER,
    allowNull: false,
    // patronato = 12, junta_agua = 24
  },
  descripcion: {
    type: DataTypes.STRING(255),
  },
  activo: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
  },
}, {
  createdAt: false,
  updatedAt: false,
});

module.exports = TipoOrganizacion;