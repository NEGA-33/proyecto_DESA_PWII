// Middlewares/verificarRol.js
// Restringe una ruta a ciertos roles.
// Uso en la ruta: router.delete('/:id', verificarToken, verificarRol(['Administrador', 'Jefe de Desarrollo Comunitario']), handler)
//
// Los roles en la BD son:
//   1 = Administrador
//   2 = Jefe de Desarrollo Comunitario
//   3 = Técnico
//   4 = Consulta

const verificarRol = (rolesPermitidos) => {
  return (req, res, next) => {
    // req.usuario lo pone verificarToken antes de llegar aquí
    if (!req.usuario) {
      return res.status(401).json({ mensaje: 'No autenticado.' });
    }

    // Verificamos si el rol del usuario está en la lista de roles permitidos
    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        mensaje: `Acceso denegado. Se requiere uno de estos roles: ${rolesPermitidos.join(', ')}.`,
      });
    }

    next();
  };
};

module.exports = verificarRol;