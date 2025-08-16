import Templates, { TemplateKey } from './templates.js';
import { createNodemailerProvider } from './providers/nodemailer.js';

const provider = createNodemailerProvider();

export async function sendTemplate(
  to: string | string[],
  templateKey: TemplateKey,
  payload: unknown,
  opts?: { from?: string }
) {
  const render = Templates[templateKey];
  if (!render) throw new Error(`Unknown template: ${templateKey}`);
  const { subject, html, text } = render(payload);
  return provider.send({ to, subject, html, text, from: opts?.from });
}
