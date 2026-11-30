const soloAdmin = (req, res, next) => {
  if (!req.usuario || req.usuario.rol !== 'admin') {
    return res.status(403).render("errores/403", {
      titulo: "Acceso restringido"
    });
  }

  return next();
};

export default soloAdmin;
