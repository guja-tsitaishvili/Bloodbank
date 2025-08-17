import Templates, { TemplateKey } from './templates.js';
import { createNodemailerProvider } from './providers/nodemailer.js';

const provider = createNodemailerProvider();

export async function sendTemplate(
  to: string | string[],
  templateKey: TemplateKey,
  payload: any, // allow any payload; each template validates its own shape
  opts?: { from?: string }
) {
  const render = Templates[templateKey];
  if (!render) throw new Error(`Unknown template: ${templateKey}`);
  const { subject, html, text } = render(payload as any);
  return provider.send({ to, subject, html, text, from: opts?.from });
}

// Back-compat alias (some files might still import this name)
export const sendTemplatedEmail = sendTemplate;
