import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

/**
 * A game travels sealed in the player’s own browser: nobody can read it or
 * change it on the way, and the server does not have to keep it.
 */
const IV = 12;
const TAG = 16;
const LONGEST = 60_000;

export function seal(value: unknown, key: Uint8Array): string {
  const iv = randomBytes(IV);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const body = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64url');
}

/** What was sealed, or null if it was not sealed with this key or has been touched. */
export function unseal(token: string, key: Uint8Array): unknown {
  if (!token || token.length > LONGEST) return null;
  try {
    const raw = Buffer.from(token, 'base64url');
    const decipher = createDecipheriv('aes-256-gcm', key, raw.subarray(0, IV), { authTagLength: TAG });
    decipher.setAuthTag(raw.subarray(IV, IV + TAG));
    const body = Buffer.concat([decipher.update(raw.subarray(IV + TAG)), decipher.final()]);
    return JSON.parse(body.toString('utf8'));
  } catch {
    return null;
  }
}
