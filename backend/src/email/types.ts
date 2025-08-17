export type SendEmailInput = {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
};

export type EmailSendResult = {
  ok: true;
  id?: string;
  previewUrl?: string;
};

export type EmailProvider = {
  send(input: SendEmailInput): Promise<EmailSendResult>;
};
