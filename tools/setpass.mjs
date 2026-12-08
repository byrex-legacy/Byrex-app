// Runs during the Cloudflare build: turns the ADMIN_PASS build secret into a SHA-256 hash
// that the server compares against. The password itself is never written anywhere.
// Also passes the TD_KEY build secret (Twelve Data key for the signal test) to the server code.
// pass.gen.js is server-only: it is listed in .assetsignore and never served to visitors.
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
const p = process.env.ADMIN_PASS || '';
const hash = p.length >= 8 ? createHash('sha256').update(p).digest('hex') : '';
const td = (process.env.TD_KEY || '').trim();
const pk = (process.env.PRO_KEY || '').trim();  // key that unlocks the sealed Pro parts of data.json
writeFileSync(new URL('../pass.gen.js', import.meta.url), `export const PASS_HASH = ${JSON.stringify(hash)};\nexport const BUILD_TD_KEY = ${JSON.stringify(td)};\nexport const BUILD_PRO_KEY = ${JSON.stringify(pk)};\n`);
console.log(pk ? 'PRO_KEY passed to the server' : 'PRO_KEY build secret not set');
console.log(td ? 'TD_KEY passed to the server' : 'TD_KEY build secret not set');
console.log(hash ? 'ADMIN_PASS hash written' : 'WARNING: ADMIN_PASS build secret missing or shorter than 8 characters');
