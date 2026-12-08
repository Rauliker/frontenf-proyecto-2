import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const envPath = '.env';
const envContents = existsSync(envPath) ? readFileSync(envPath, 'utf8') : '';
const fileValue = envContents
  .split(/\r?\n/)
  .map((line) => line.match(/^\s*(?:export\s+)?API_URL2\s*=\s*(.*?)\s*$/)?.[1])
  .find((value) => value !== undefined);
const unquotedValue = fileValue?.replace(/^(['"])(.*)\1$/, '$2').trim();
const apiUrl = process.env.API_URL2?.trim() || unquotedValue || 'http://localhost:8080/api/v1';

let parsedUrl;
try {
  parsedUrl = new URL(apiUrl);
} catch {
  throw new Error('API_URL2 must be a valid absolute URL.');
}

if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
  throw new Error('API_URL2 must use http:// or https://.');
}

writeFileSync(
  'public/runtime-config.js',
  `window.__env = { API_URL2: ${JSON.stringify(apiUrl.replace(/\/+$/, ''))} };\n`,
);
