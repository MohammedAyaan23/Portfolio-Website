// Signed admin sessions for the Worker. A session is "<expiry>.<signature>", and only
// someone who knows JWT_SECRET can produce a valid signature.

export const SESSION_SECONDS = 3600;

const encoder = new TextEncoder();

const importKey = (secret: string) =>
    crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

const toHex = (buffer: ArrayBuffer) =>
    [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, '0')).join('');

const fromHex = (hex: string) => new Uint8Array(hex.match(/../g)!.map((pair) => parseInt(pair, 16)));

export async function createSession(secret: string, now = Date.now()): Promise<string> {
    const expires = String(now + SESSION_SECONDS * 1000);
    const signature = await crypto.subtle.sign('HMAC', await importKey(secret), encoder.encode(`session:${expires}`));
    return `${expires}.${toHex(signature)}`;
}

export async function isValidSession(token: string, secret: string, now = Date.now()): Promise<boolean> {
    const match = token.match(/^(\d{1,15})\.([0-9a-f]{64})$/);
    if (!match || Number(match[1]) <= now) return false;
    return crypto.subtle.verify('HMAC', await importKey(secret), fromHex(match[2]), encoder.encode(`session:${match[1]}`));
}

/** Compares two secrets without revealing, through timing, how much of the guess was right. */
export async function isSameSecret(guess: string, actual: string, secret: string): Promise<boolean> {
    const key = await importKey(secret);
    const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(`password:${guess}`));
    return crypto.subtle.verify('HMAC', key, signature, encoder.encode(`password:${actual}`));
}
