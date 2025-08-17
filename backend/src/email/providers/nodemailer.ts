import nodemailer from 'nodemailer';
import type { EmailProvider, SendEmailInput, EmailSendResult } from '../types.js';

function env(name: string, def?: string) {
  const v = process.env[name];
  return (v == null || v === '') ? def : v;
}

/**
 * Dev: If no SMTP env is present, uses Ethereal and prints a preview URL.
 * Prod: If SMTP_* env is set, uses those credentials.
 */
export function createNodemailerProvider(): EmailProvider {
  const useSmtp = !!env('SMTP_HOST');

  const transporterPromise = (async () => {
    if (useSmtp) {
      return nodemailer.createTransport({
        host: env('SMTP_HOST', ''),
        port: Number(env('SMTP_PORT', '587')),
        secure: env('SMTP_SECURE', 'false') === 'true',
        auth: {
          user: env('SMTP_USER', ''),
          pass: env('SMTP_PASS', ''),
        },
      });
    }

    // Dev: Ethereal test account
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: { user: testAccount.user, pass: testAccount.pass },
    });
  })();

  return {
    async send(input: SendEmailInput): Promise<EmailSendResult> {
      const transporter = await transporterPromise;
      const from = env('EMAIL_FROM', 'no-reply@bloodbank.local');

      const info = await transporter.sendMail({
        from: input.from ?? from,
        to: Array.isArray(input.to) ? input.to.join(',') : input.to,
        subject: input.subject,
        html: input.html,
        text: input.text,
      });

      const testUrl = nodemailer.getTestMessageUrl(info);
const previewUrl = typeof testUrl === 'string' ? testUrl : undefined;
      if (previewUrl) console.log('[email.preview]', previewUrl);

      return { ok: true, id: info.messageId, previewUrl };
    },
  };
}
