export async function sendEmail(to, templateKey, payload){
  console.log('[email] to:', to, 'template:', templateKey, 'payload:', payload);
  return { ok: true };
}

export async function sendSMS(to, templateKey, payload){
  console.log('[sms] to:', to, 'template:', templateKey, 'payload:', payload);
  return { ok: true };
}