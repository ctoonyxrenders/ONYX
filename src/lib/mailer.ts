import nodemailer from "nodemailer";

// SMTP transport for the site's forms. Defaults to Hostinger (the onyxrenders.com mailbox host);
// EMAIL_HOST / EMAIL_PORT in .env override it. Credentials come from EMAIL_USER / EMAIL_PASSWORD.
export function createMailer(user: string, pass: string) {
  const port = Number(process.env.EMAIL_PORT) || 465;
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.hostinger.com",
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}
