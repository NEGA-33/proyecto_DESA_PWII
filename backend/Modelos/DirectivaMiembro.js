// Modelos/DirectivaMiembro.js
// Mapea la tabla `directiva_miembros`
// Integrantes ACTIVOS de la directiva de cada organización.
// Regla clave: un mismo DNI no puede estar en un Patronato y
// en una Junta de Agua al mismo tiempo (validada con función MySQL).

const { DataTypes } = require('sequelize');
const sequelize = require('../db/Connection');

const DirectivaMiembro = sequelize.define('directiva_miembros', {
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
    allowNull: false,
  },
  telefono_personal: {
    type: DataTypes.STRING(15),
  },
  telefono_alternativo: {
    type: DataTypes.STRING(15),
  },
  activo: {
    // 1 = está en la directiva actual, 0 = fue removido
    type: DataTypes.TINYINT,
    defaultValue: 1,
  },
  fecha_inicio: {
    type: DataTypes.DATEONLY,
  },
  id_autorizacion_reeleccion: {
    // Solo tiene valor cuando el presidente fue autorizado para un 3er período
    type: DataTypes.INTEGER,
    allowNull: true,
  },
}, {
  createdAt: false,
  updatedAt: false,
});

module.exports = DirectivaMiembro;