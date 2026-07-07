// Vercel serverless function — handles contact form submissions via Resend
export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, email, phone, service, message } = req.body || {};

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }

  const RESEND_API_KEY = process.env.RESEND_API_KEY;
  const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'outreach@jayrx.net';
  const TO_EMAIL = 'jayrx16@gmail.com';

  if (!RESEND_API_KEY) {
    console.error('RESEND_API_KEY not set');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  const serviceLabel = service || 'Not specified';

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `Rabbit Pressure Washing <${FROM_EMAIL}>`,
        to: [TO_EMAIL],
        reply_to: email,
        subject: `New Quote Request from ${name}`,
        html: `
          <div style="font-family:system-ui,sans-serif;max-width:600px;padding:24px;">
            <h2 style="margin:0 0 16px;color:#1d1d1f;">New Quote Request</h2>
            <table style="width:100%;border-collapse:collapse;">
              <tr><td style="padding:8px 0;color:#86868b;width:100px;">Name</td><td style="padding:8px 0;">${escapeHtml(name)}</td></tr>
              <tr><td style="padding:8px 0;color:#86868b;">Email</td><td style="padding:8px 0;"><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>
              ${phone ? `<tr><td style="padding:8px 0;color:#86868b;">Phone</td><td style="padding:8px 0;">${escapeHtml(phone)}</td></tr>` : ''}
              <tr><td style="padding:8px 0;color:#86868b;">Service</td><td style="padding:8px 0;">${escapeHtml(serviceLabel)}</td></tr>
            </table>
            <div style="margin-top:20px;padding:16px;background:#f5f5f7;border-radius:12px;">
              <p style="margin:0;color:#1d1d1f;white-space:pre-wrap;">${escapeHtml(message)}</p>
            </div>
            <p style="margin-top:24px;font-size:13px;color:#86868b;">Sent from rabbit-pressure-washing contact form</p>
          </div>
        `,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Resend error:', JSON.stringify(data));
      return res.status(500).json({ error: 'Failed to send message', detail: data });
    }

    return res.status(200).json({ success: true, id: data.id });
  } catch (err) {
    console.error('Email send error:', err);
    return res.status(500).json({ error: 'Failed to send message' });
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
