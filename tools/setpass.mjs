// Runs during the Cloudflare build: turns the ADMIN_PASS build secret into a SHA-256 hash
// that the server compares against. The password itself is never written anywhere.
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
const p = process.env.ADMIN_PASS || '';
const hash = p.length >= 8 ? createHash('sha256').update(p).digest('hex') : '';
writeFileSync(new URL('../pass.gen.js', import.meta.url), `export const PASS_HASH = ${JSON.stringify(hash)};\n`);
console.log(hash ? 'ADMIN_PASS hash written' : 'WARNING: ADMIN_PASS build secret missing or shorter than 8 characters');
