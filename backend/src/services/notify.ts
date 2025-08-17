import nodemailer from 'nodemailer';

function env(name: string, def?: string) {
  const v = process.env[name];
  return (v == null || v === '') ? def : v;
}

const EMAIL_ENABLED = env('EMAIL_ENABLED', 'true') === 'true';
const APP_BASE_URL  = env('APP_BASE_URL', 'http://localhost:3001');

type TemplateFn = (payload: any) => { subject: string; html: string; text?: string };

const Templates: Record<string, TemplateFn> = {
  // used already by alerts
  low_inventory: (p: { blood_type: string; count: number; min: number }) => ({
    subject: `Low inventory: ${p.blood_type} (${p.count}/${p.min})`,
    html: `
      <div style="font-family:Arial,Helvetica,sans-serif">
        <h2>Low Inventory</h2>
        <p><b>Type:</b> ${p.blood_type}</p>
        <p><b>Available:</b> ${p.count}</p>
        <p><b>Threshold:</b> ${p.min}</p>
      </div>`,
    text: `Low inventory: ${p.blood_type} (${p.count}/${p.min})`,
  }),

  urgent_request: (p: { request_id: string }) => ({
    subject: `Urgent request ${p.request_id}`,
    html: `
      <div style="font-family:Arial,Helvetica,sans-serif">
        <h2>Urgent Request</h2>
        <p>Request <code>${p.request_id}</code> marked urgent.</p>
      </div>`,
    text: `Urgent request ${p.request_id}`,
  }),

  // NEW: for registration
  verify_email: (p: { token: string; email: string }) => {
    const url = `${APP_BASE_URL}/api/auth/verify?token=${encodeURIComponent(p.token)}`;
    return {
      subject: 'Verify your email',
      html: `
        <div style="font-family:Arial,Helvetica,sans-serif">
          <h2>Verify your email</h2>
          <p>Please verify <b>${p.email}</b> to activate your account.</p>
          <p><a href="${url}">Click here to verify</a></p>
        </div>`,
      text: `Verify your email: ${url}`,
    };
  },
};

async function getTransport() {
  if (!EMAIL_ENABLED) {
    // disabled – log only
    return {
      sendMail: async (opts: any) => {
        console.log('[email.disabled]', opts.subject, 'to:', opts.to);
        return { messageId: 'disabled' };
      }
    } as any;
  }

  const host = env('SMTP_HOST');
  if (host) {
    return nodemailer.createTransport({
      host,
      port: Number(env('SMTP_PORT', '587')),
      secure: env('SMTP_SECURE', 'false') === 'true',
      auth: { user: env('SMTP_USER', ''), pass: env('SMTP_PASS', '') },
    });
  }

  // Dev: Ethereal preview
  const test = await nodemailer.createTestAccount();
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: { user: test.user, pass: test.pass },
  });
}

export async function sendEmail(to: string | string[], templateKey: string, payload: any) {
  const tpl = Templates[templateKey];
  if (!tpl) throw new Error(`Unknown email template: ${templateKey}`);

  const { subject, html, text } = tpl(payload);
  const t = await getTransport();
  const info = await t.sendMail({
    from: env('EMAIL_FROM', 'no-reply@bloodbank.local'),
    to: Array.isArray(to) ? to.join(',') : to,
    subject, html, text,
  });

  const preview = nodemailer.getTestMessageUrl?.(info);
  if (preview) console.log('[email.preview]', preview);

  return { ok: true, id: info.messageId, previewUrl: preview };
}

// keep SMS as a stub (your original API uses it)
export async function sendSMS(to: string, templateKey: string, payload: any) {
  console.log('[sms]', { to, templateKey, payload });
  return { ok: true };
}
