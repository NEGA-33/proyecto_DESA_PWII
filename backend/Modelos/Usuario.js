// Modelos/Usuario.js
// Mapea la tabla `usuarios`
// La contraseña NUNCA se guarda en texto plano — siempre en hash bcrypt

const { DataTypes } = require('sequelize');
const sequelize = require('../db/Connection');

const Usuario = sequelize.define('usuarios', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  id_empleado: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  correo: {
    type: DataTypes.STRING(120),
    allowNull: false,
    unique: true,
  },
  password_hash: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  id_rol: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  activo: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
  },
  creado_por: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
}, {
  createdAt: 'creado_en',
  updatedAt: 'actualizado_en',
});

module.exports = Usuario;