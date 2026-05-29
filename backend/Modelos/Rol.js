// Modelos/Rol.js
// Mapea la tabla `roles`
// Roles en la BD: Administrador, Jefe de Desarrollo Comunitario, Técnico, Consulta

const { DataTypes } = require('sequelize');
const sequelize = require('../db/Connection');

const Rol = sequelize.define('roles', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nombre: {
    type: DataTypes.STRING(80),
    allowNull: false,
  },
  descripcion: {
    type: DataTypes.STRING(255),
  },
}, {
  createdAt: 'creado_en',
  updatedAt: false,
});

module.exports = Rol;