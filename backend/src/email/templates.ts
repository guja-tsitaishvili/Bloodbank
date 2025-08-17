type TemplateFn<T = any> = (payload: T) => { subject: string; html: string; text?: string };

// Optional base URL for links in emails.
// If not set, fall back to localhost backend.
const BASE = process.env.PUBLIC_BASE_URL || 'http://localhost:3001';

export const Templates = {
  low_inventory: ((p: { blood_type: string; count: number; min: number }) => {
    const subject = `Low inventory: ${p.blood_type} (${p.count}/${p.min})`;
    const html = `
      <div style="font-family:Arial,Helvetica,sans-serif">
        <h2>Low Inventory Alert</h2>
        <p><strong>Blood type:</strong> ${p.blood_type}</p>
        <p><strong>Available units:</strong> ${p.count}</p>
        <p><strong>Threshold:</strong> ${p.min}</p>
        <p>Please restock or review active requests.</p>
      </div>`;
    const text = `Low inventory: ${p.blood_type} (${p.count}/${p.min})`;
    return { subject, html, text };
  }) as TemplateFn,

  urgent_request: ((p: { request_id: string }) => {
    const subject = `Urgent request ${p.request_id}`;
    const html = `
      <div style="font-family:Arial,Helvetica,sans-serif">
        <h2>Urgent Request</h2>
        <p>Request <code>${p.request_id}</code> has been marked as urgent.</p>
        <p>Open dashboard to review and match.</p>
      </div>`;
    const text = `Urgent request ${p.request_id}`;
    return { subject, html, text };
  }) as TemplateFn,

  verify_email: ((p: { email: string; token: string }) => {
    const link = `${BASE}/api/auth/verify?token=${encodeURIComponent(p.token)}`;
    const subject = `Verify your email for Blood & Organ`;
    const html = `
      <div style="font-family:Arial,Helvetica,sans-serif">
        <h2>Verify your email</h2>
        <p>Hello ${p.email}, please verify your email by clicking the button below.</p>
        <p><a href="${link}" style="background:#1976d2;color:#fff;padding:10px 14px;border-radius:6px;text-decoration:none">Verify Email</a></p>
        <p>If the button doesn’t work, copy & paste this link:<br /><code>${link}</code></p>
      </div>`;
    const text = `Verify your email: ${link}`;
    return { subject, html, text };
  }) as TemplateFn,
} as const;

export type TemplateKey = keyof typeof Templates;
export default Templates;
