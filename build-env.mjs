// Builds dist/ from index.html + environment variables.
// Values come from real environment variables first (Vercel/Netlify/etc.), then from a local .env file.
// Only dist/ should be published. Never publish .env itself.
import fs from 'node:fs';

const KEYS = ['GOOGLE_CLIENT_ID', 'GOOGLE_API_KEY', 'GOOGLE_APP_ID', 'OWNER_EMAIL', 'VIEWER_EMAIL'];

const local = {};
if (fs.existsSync('.env')) {
  for (const line of fs.readFileSync('.env', 'utf8').split(/\r?\n/)) {
    if (/^\s*#/.test(line)) continue;
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (m) local[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}

const out = {};
for (const k of KEYS) out[k] = process.env[k] ?? local[k] ?? '';

const missing = KEYS.filter((k) => !out[k]);
if (missing.length) console.warn('Warning: missing ' + missing.join(', '));

fs.mkdirSync('dist', { recursive: true });
fs.copyFileSync('index.html', 'dist/index.html');
const js = 'window.ENV=' + JSON.stringify(out).replace(/</g, '\\u003c') + ';\n';
fs.writeFileSync('dist/env.js', js);
console.log('Built dist/index.html and dist/env.js');
