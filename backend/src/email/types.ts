export type EmailAddress = string;

export type SendEmailInput = {
  to: EmailAddress | EmailAddress[];
  subject: string;
  html: string;
  text?: string;
  from?: EmailAddress; // optional override
};

export interface EmailProvider {
  send(input: SendEmailInput): Promise<{ ok: true; id?: string; previewUrl?: string }>;
}
