import nodemailer from 'nodemailer';

const escaparHTML = (texto) => String(texto ?? '')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#039;');

export const enviarCorreoConfirmacion = async ({ nombre, email, token }) => {
  const { CORREO_HOST, CORREO_USER, CORREO_PASS } = process.env;
  const sinAuth = process.env.CORREO_AUTH === 'false';
  if (!CORREO_HOST || (!sinAuth && (!CORREO_USER || !CORREO_PASS))) {
    throw new Error('Configura CORREO_HOST, CORREO_USER y CORREO_PASS para enviar correo.');
  }
  const puerto = Number(process.env.CORREO_PORT || 587);
  const confirmacionCliente = process.env.CLIENTE_CONFIRMACION_URL;
  const enlace = confirmacionCliente
    ? `${confirmacionCliente.replace(/\/$/, '')}/${encodeURIComponent(token)}`
    : `http://localhost:${process.env.PORT || 2900}/api/auth/confirmar/${encodeURIComponent(token)}`;
  const transportador = nodemailer.createTransport({
    host: CORREO_HOST, port: puerto,
    secure: process.env.CORREO_SECURE === 'true' || puerto === 465,
    ...(sinAuth ? {} : { auth: { user: CORREO_USER, pass: CORREO_PASS } })
  });
  return transportador.sendMail({
    from: process.env.CORREO_FROM || CORREO_USER || "lonja@example.invalid", to: email,
    subject: 'Confirma tu cuenta | Lonja de Veracruz',
    text: `Hola ${nombre}. El administrador te ha registrado como comprador en Sistema Lonja. Confirma tu cuenta: ${enlace} (válido por 24 horas).`,
    html: `<div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;color:#203344">
       <div style="background:#102d47;padding:22px;color:white"><h2>Lonja de Veracruz</h2><p>Confirmación de cuenta</p></div>
       <div style="padding:26px;border:1px solid #e4ebf1"><p>Hola <b>${escaparHTML(nombre)}</b>, el administrador ha creado tu cuenta.</p>
       <p>Para activarla, confirma tu correo:</p><p><a href="${escaparHTML(enlace)}" style="display:inline-block;background:#0d9488;color:white;text-decoration:none;padding:12px 20px;border-radius:8px">Confirmar mi cuenta</a></p>
       <small>El enlace es válido por 24 horas.</small></div></div>`
  });
};
