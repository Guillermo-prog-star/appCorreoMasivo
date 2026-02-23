// src/templates.js - Motor de plantillas para correos HTML

/**
 * Reemplaza {{variables}} en una plantilla con datos del destinatario
 * Soporta cualquier campo del CSV automáticamente
 */
function renderTemplate(template, data) {
  return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    return data[key] !== undefined ? data[key] : match;
  });
}

/**
 * Plantilla de ejemplo: Campaña de marketing/oferta
 */
const TEMPLATE_MARKETING = {
  subject: '🎉 {{nombre}}, tienes una oferta exclusiva del {{descuento}}',
  html: `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Oferta Especial</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f4f4; font-family: 'Helvetica Neue', Arial, sans-serif;">

  <!-- Contenedor principal -->
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4; padding: 40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff; border-radius:12px; overflow:hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">

          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align:center;">
              <h1 style="color:#ffffff; margin:0; font-size:28px; font-weight:700; letter-spacing:-0.5px;">
                🚀 Oferta Especial para Ti
              </h1>
              <p style="color:rgba(255,255,255,0.85); margin:10px 0 0; font-size:16px;">
                Exclusiva para clientes seleccionados
              </p>
            </td>
          </tr>

          <!-- Cuerpo -->
          <tr>
            <td style="padding: 40px 48px;">
              <p style="font-size:18px; color:#333; margin:0 0 16px;">Hola, <strong style="color:#667eea;">{{nombre}}</strong> 👋</p>
              <p style="font-size:15px; color:#555; line-height:1.7; margin:0 0 24px;">
                En <strong>{{empresa}}</strong> has sido seleccionado para recibir un descuento exclusivo.
                Queremos agradecerte tu confianza con una oferta que no encontrarás en ningún otro lugar.
              </p>

              <!-- Badge de descuento -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding: 24px 0;">
                    <div style="display:inline-block; background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                                border-radius: 100px; padding: 20px 48px;">
                      <span style="font-size: 42px; font-weight:800; color:#fff; letter-spacing:-1px;">
                        {{descuento}} OFF
                      </span>
                    </div>
                  </td>
                </tr>
              </table>

              <p style="font-size:15px; color:#555; line-height:1.7; margin:0 0 32px; text-align:center;">
                Válido por las próximas <strong>48 horas</strong>. ¡No dejes pasar esta oportunidad!
              </p>

              <!-- Botón CTA -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <a href="https://tuempresa.com/oferta?ref={{email}}"
                       style="display:inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                              color:#ffffff; text-decoration:none; font-size:16px; font-weight:600;
                              padding: 16px 48px; border-radius:50px; letter-spacing:0.3px;">
                      ¡Reclamar mi descuento →
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f9f9f9; padding: 24px 48px; border-top: 1px solid #eee; text-align:center;">
              <p style="font-size:12px; color:#999; margin:0;">
                Recibiste este correo porque eres cliente de <strong>Mi Empresa</strong>.<br>
                <a href="https://tuempresa.com/unsubscribe?email={{email}}" style="color:#667eea;">
                  Cancelar suscripción
                </a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>
  `.trim(),
};

/**
 * Plantilla simple de bienvenida / newsletter
 */
const TEMPLATE_NEWSLETTER = {
  subject: 'Newsletter de {{mes}} - Novedades de Mi Empresa',
  html: `
<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"></head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
  <h2 style="color: #667eea;">Hola {{nombre}},</h2>
  <p>Estas son las novedades del mes para <strong>{{empresa}}</strong>:</p>
  <ul>
    <li>📦 Nuevos productos disponibles</li>
    <li>🎓 Próximos webinars y eventos</li>
    <li>💡 Consejos y tutoriales</li>
  </ul>
  <a href="https://tuempresa.com" style="background:#667eea; color:white; padding:12px 24px;
     text-decoration:none; border-radius:6px; display:inline-block; margin-top:16px;">
    Ver más →
  </a>
  <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
  <p style="font-size:11px; color:#aaa;">
    <a href="https://tuempresa.com/unsubscribe?email={{email}}" style="color:#aaa;">Cancelar suscripción</a>
  </p>
</body>
</html>
  `.trim(),
};

module.exports = { renderTemplate, TEMPLATE_MARKETING, TEMPLATE_NEWSLETTER };
