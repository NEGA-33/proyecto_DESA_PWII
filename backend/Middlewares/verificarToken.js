// Middlewares/verificarToken.js
// Se ejecuta ANTES de cualquier ruta protegida.
// Si el token es válido, agrega req.usuario con los datos del token
// para que la ruta sepa quién está haciendo la petición.

const jwt = require('jsonwebtoken');
require('dotenv').config();

const verificarToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ mensaje: 'Acceso denegado. Token requerido.' });
  }

  // El header viene así: "Bearer eyJhbGci..."
  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ mensaje: 'Formato de token inválido.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = decoded;   // { id, correo, id_rol, rol }
    next();
  } catch (err) {
    return res.status(403).json({ mensaje: 'Token inválido o expirado.' });
  }
};

module.exports = verificarToken;