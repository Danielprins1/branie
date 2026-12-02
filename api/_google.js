import { createSign } from 'node:crypto';

/**
 * Gedeelde Google-hulp voor de functies in api/: een toegangstoken voor
 * de servicekoppeling en een kleine lezer voor een Google Sheet.
 * Instellingen (Vercel): GOOGLE_SERVICE_EMAIL, GOOGLE_PRIVATE_KEY, GOOGLE_SHEET_ID.
 */

const b64 = (value) => Buffer.from(value).toString('base64url');

export async function accessToken(email, privateKey) {
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64(
    JSON.stringify({
      iss: email,
      scope: 'https://www.googleapis.com/auth/spreadsheets',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    }),
  )}`;
  const signature = createSign('RSA-SHA256').update(unsigned).sign(privateKey, 'base64url');
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${signature}`,
    }),
  });
  if (!response.ok) throw new Error(`token ${response.status}`);
  return (await response.json()).access_token;
}

export function googleSettings() {
  const email = process.env.GOOGLE_SERVICE_EMAIL;
  const key = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n');
  const sheet = process.env.GOOGLE_SHEET_ID;
  return email && key && sheet ? { email, key, sheet } : null;
}

/** Leest een bereik (bijvoorbeeld 'Toewijzing!A:B') en geeft een lijst met rijen terug. */
export async function readRange(range, fetchImpl = fetch) {
  const settings = googleSettings();
  if (!settings) throw new Error('niet-ingesteld');
  const token = await accessToken(settings.email, settings.key);
  const response = await fetchImpl(
    `https://sheets.googleapis.com/v4/spreadsheets/${settings.sheet}/values/${encodeURIComponent(range)}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!response.ok) throw new Error(`sheets ${response.status}`);
  return (await response.json()).values ?? [];
}
