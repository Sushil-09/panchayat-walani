import { env } from '../config/env.js';

const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email';

/**
 * Provider-agnostic HTTP mailer (uses Brevo transactional email HTTP API).
 * Render free tier blocks outbound SMTP ports, so all mail goes over HTTPS.
 * To swap providers later (e.g. Resend), replace only the fetch block below.
 */
export async function sendMail({ to, subject, text, html, fromName }) {
  if (!to || !subject) {
    throw new Error('sendMail requires "to" and "subject".');
  }

  const senderName = (fromName || env.MAIL_FROM_NAME || 'Gram Panchayat').trim();

  if (!env.MAIL_API_KEY) {
    if (!env.isProd) {
      console.log('────────────────────────────────────────');
      console.log('[MAILER - DEV CONSOLE FALLBACK]');
      console.log(`From: ${senderName}`);
      console.log(`To: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log(text || html || '');
      console.log('────────────────────────────────────────');
      return { delivered: true, mode: 'console' };
    }
    throw new Error('MAIL_API_KEY is not configured.');
  }

  if (!env.MAIL_FROM_EMAIL) {
    throw new Error('MAIL_FROM_EMAIL is not configured.');
  }

  const res = await fetch(BREVO_API_URL, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': env.MAIL_API_KEY,
    },
    body: JSON.stringify({
      sender: {
        name: senderName,
        email: env.MAIL_FROM_EMAIL,
      },
      to: [{ email: to }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
  });

  if (!res.ok) {
    // Log only HTTP status — never log API key, OTP, or email body.
    console.error(`[MAILER] Provider request failed with status ${res.status}`);
    throw new Error(`Email provider rejected request (${res.status}).`);
  }

  return { delivered: true, mode: 'brevo' };
}
