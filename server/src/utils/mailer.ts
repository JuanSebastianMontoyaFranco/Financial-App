import nodemailer from 'nodemailer';
import env from '../config/env';
import logger from '../config/logger';

type MailOptions = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

const hasSmtpConfig = Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);

const transporter = hasSmtpConfig
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: 587,
      secure: false,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass
      }
    })
  : null;

type PasswordResetTemplateInput = {
  name: string;
  resetUrl: string;
  expiresInMinutes: number;
  brandName?: string;
};

export function buildPasswordResetEmail({
  name,
  resetUrl,
  expiresInMinutes,
  brandName = 'Proyecto Base'
}: PasswordResetTemplateInput) {
  const safeName = name || 'Usuario';
  const safeBrand = brandName || 'Proyecto Base';

  const text = [
    `Hola ${safeName},`,
    '',
    'Recibimos una solicitud para cambiar tu contraseña.',
    `Abre este enlace para continuar: ${resetUrl}`,
    '',
    `Este enlace expira en ${expiresInMinutes} minutos.`,
    '',
    'Si no solicitaste este cambio, ignora este mensaje.'
  ].join('\n');

  const html = `
    <div style="margin:0;padding:0;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f4f6f8;padding:32px 0;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:620px;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 20px 60px rgba(15, 23, 42, 0.12);">
              <tr>
                <td style="background:linear-gradient(135deg, #7c1d40 0%, #a61c52 100%);padding:28px 32px;color:#ffffff;">
                  <div style="font-size:13px;letter-spacing:0.14em;text-transform:uppercase;opacity:0.85;">${safeBrand}</div>
                  <div style="font-size:28px;line-height:1.2;font-weight:700;margin-top:10px;">Recuperación de contraseña</div>
                </td>
              </tr>
              <tr>
                <td style="padding:32px;">
                  <p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Hola ${safeName},</p>
                  <p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#4b5563;">
                    Recibimos una solicitud para cambiar la contraseña de tu cuenta. Haz clic en el botón de abajo para crear una nueva.
                  </p>

                  <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px;">
                    <tr>
                      <td>
                        <a
                          href="${resetUrl}"
                          style="display:inline-block;background:#7c1d40;color:#ffffff;text-decoration:none;padding:14px 22px;border-radius:12px;font-size:15px;font-weight:700;"
                        >
                          Cambiar contraseña
                        </a>
                      </td>
                    </tr>
                  </table>

                  <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:14px;padding:16px 18px;margin-bottom:18px;">
                    <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#111827;">Si el botón no funciona, copia y pega este enlace:</p>
                    <p style="margin:0;word-break:break-all;font-size:13px;line-height:1.6;color:#7c1d40;">${resetUrl}</p>
                  </div>

                  <p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#6b7280;">
                    Este enlace expira en <strong>${expiresInMinutes} minutos</strong>.
                  </p>
                  <p style="margin:0;font-size:13px;line-height:1.6;color:#6b7280;">
                    Si no solicitaste este cambio, puedes ignorar este correo.
                  </p>
                </td>
              </tr>
              <tr>
                <td style="padding:0 32px 28px;">
                  <div style="border-top:1px solid #e5e7eb;padding-top:18px;font-size:12px;line-height:1.6;color:#9ca3af;">
                    Este es un mensaje automático de ${safeBrand}. No respondas a este correo.
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>
  `;

  return { html, text };
}

export async function sendMail(options: MailOptions) {
  if (!transporter) {
    logger.log('SMTP no configurado, enlace de recuperación generado en modo desarrollo', {
      to: options.to,
      subject: options.subject,
      preview: options.text
    });
    return;
  }

  await transporter.sendMail({
    from: env.smtp.user,
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text
  });
}
