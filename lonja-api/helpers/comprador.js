// Ocultar credenciales y tokens
export const atributosPublicos = [
  'codigo_cpr', 'nombre', 'apellido_paterno', 'apellido_materno', 'direccion',
  'correo', 'usuario', 'rol', 'confirmar', 'activo'
];
export const perfilPublico = (modelo) => {
  const datos = modelo.get ? modelo.get({ plain: true }) : modelo;
  return Object.fromEntries(atributosPublicos.map((campo) => [campo, datos[campo]]));
};
