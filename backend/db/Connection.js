const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'mysql',

    }
);

sequelize.authenticate()
    .then(()=> console.log('Conexión exitosa'))
    .catch(err => {
        console.error('Error de conexión:', err);
});

module.exports = sequelize;