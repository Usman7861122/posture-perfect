// Lambda: posture-perfect-contact-form (us-east-1), public Function URL.
// Sends the contact form to the clinic by Amazon SES.
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';

const ses = new SESv2Client({ region: 'us-east-1' });
const FROM = 'Posture Perfect Website <noreply@ironhealthsolutions.com>';
const TO = ['drlohr@medcaretx.com', 'usman@ironhealthsolutions.com']; // TEMP: usman is a test recipient, remove after testing
const ORIGINS = [
  'https://www.postureperfectwellnesscenter.com',
  'https://postureperfectwellnesscenter.com',
];
const OFFICES = {
  dallas: 'Dallas, 15110 North Dallas Pkwy, Suite 102, Dallas, TX 75248',
  mckinney: 'McKinney, 1505 Harroun St, Ste F, McKinney, TX 75069',
};

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
const oneLine = (v, max) => clean(v, max).replace(/[\r\n]+/g, ' ');
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const handler = async (event) => {
  const origin = event.headers?.origin || event.headers?.Origin || '';
  const method = event.requestContext?.http?.method;
  const allowed = ORIGINS.includes(origin) || /^http:\/\/localhost:\d+$/.test(origin);
  const cors = {
    'Access-Control-Allow-Origin': allowed ? origin : ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
    'Content-Type': 'application/json',
  };
  const reply = (statusCode, body) => ({ statusCode, headers: cors, body: JSON.stringify(body) });

  if (method === 'OPTIONS') return { statusCode: 204, headers: cors, body: '' };
  if (method !== 'POST') return reply(405, { ok: false });
  if (!allowed) return reply(403, { ok: false });

  let d;
  try {
    const raw = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64').toString() : event.body || '';
    if (raw.length > 20000) return reply(413, { ok: false });
    d = JSON.parse(raw);
  } catch {
    return reply(400, { ok: false });
  }

  // Honeypot: real visitors never fill this hidden field.
  if (d.website) return reply(200, { ok: true });

  const name = oneLine(d.name, 120);
  const phone = oneLine(d.phone, 40);
  const email = oneLine(d.email, 160);
  const message = clean(d.message, 3000);
  const provider = oneLine(d.provider, 120) || 'No preference';
  const office = OFFICES[clean(d.location, 30)] || oneLine(d.location, 120) || 'Not given';
  const officeShort = office.split(',')[0];

  if (!name || !phone || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply(400, { ok: false });

  const text = [
    'New appointment request from the website',
    '',
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Email: ${email}`,
    `Office: ${office}`,
    `Preferred provider: ${provider}`,
    '',
    'Message:',
    message || '(none)',
  ].join('\n');

  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#222">
<h2 style="margin:0 0 12px">New appointment request</h2>
<table cellpadding="6" style="border-collapse:collapse">
<tr><td><b>Name</b></td><td>${esc(name)}</td></tr>
<tr><td><b>Phone</b></td><td>${esc(phone)}</td></tr>
<tr><td><b>Email</b></td><td>${esc(email)}</td></tr>
<tr><td><b>Office</b></td><td>${esc(office)}</td></tr>
<tr><td><b>Preferred provider</b></td><td>${esc(provider)}</td></tr>
</table>
<p style="margin:16px 0 4px"><b>Message</b></p>
<p style="margin:0;white-space:pre-wrap">${esc(message || '(none)')}</p>
</div>`;

  try {
    await ses.send(new SendEmailCommand({
      FromEmailAddress: FROM,
      Destination: { ToAddresses: TO },
      ReplyToAddresses: [email],
      Content: {
        Simple: {
          Subject: { Data: `New appointment request: ${name} (${officeShort})` },
          Body: { Text: { Data: text }, Html: { Data: html } },
        },
      },
    }));
    return reply(200, { ok: true });
  } catch (err) {
    console.error('SES send failed', err?.name, err?.message);
    return reply(502, { ok: false });
  }
};
