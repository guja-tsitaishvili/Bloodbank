export async function sendEmail(to: string, templateKey: string, payload: unknown) {
  console.log('[email] to:', to, 'template:', templateKey, 'payload:', payload);
  return { ok: true };
}

export async function sendSMS(to: string, templateKey: string, payload: unknown) {
  console.log('[sms] to:', to, 'template:', templateKey, 'payload:', payload);
  return { ok: true };
}
