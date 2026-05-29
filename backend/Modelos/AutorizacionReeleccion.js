// Modelos/AutorizacionReeleccion.js
// Mapea la tabla `autorizaciones_reeleccion`
// El Jefe de Desarrollo Comunitario crea una autorización aquí
// cuando necesita permitir que alguien sea presidente por 3ra vez o más.
// El campo activa pasa de 1 a 0 cuando ya fue usada.

const { DataTypes } = require('sequelize');
const sequelize = require('../db/Connection');

const AutorizacionReeleccion = sequelize.define('autorizaciones_reeleccion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  dni: {
    type: DataTypes.STRING(15),
    allowNull: false,
  },
  nombre_persona: {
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
  periodo_solicitado: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  justificacion: {
    // Obligatoria — el Jefe debe explicar por qué autoriza la excepción
    type: DataTypes.TEXT,
    allowNull: false,
  },
  autorizado_por: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  activa: {
    // 1 = pendiente de usar, 0 = ya fue usada o revocada
    type: DataTypes.TINYINT,
    defaultValue: 1,
  },
}, {
  createdAt: 'fecha_autorizacion',
  updatedAt: false,
});

module.exports = AutorizacionReeleccion;