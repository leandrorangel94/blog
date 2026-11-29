// Gera o arquivo `_headers` (Cloudflare Workers Assets / Pages) com CSP e demais cabeçalhos de segurança.
// Os scripts inline do HTML prerenderizado são liberados por hash SHA-256 (sem 'unsafe-inline' em scripts).
import { createHash } from 'node:crypto';

const EXECUTABLE_SCRIPT = /<script(?<attrs>[^>]*)>(?<body>[\s\S]*?)<\/script>/g;
const NON_EXECUTABLE_TYPES = /type\s*=\s*["'](?:application\/(?:ld\+)?json|importmap|speculationrules)["']/i;

/** Hashes (formato CSP) dos scripts inline executáveis de um HTML. Scripts JSON/JSON-LD não executam e são ignorados. */
export function inlineScriptHashes(html) {
  const hashes = new Set();
  for (const match of html.matchAll(EXECUTABLE_SCRIPT)) {
    const { attrs, body } = match.groups;
    if (/\ssrc\s*=/.test(attrs) || body.trim() === '' || NON_EXECUTABLE_TYPES.test(attrs)) continue;
    hashes.add(`'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`);
  }
  return hashes;
}

/** Origem (https://host) de uma URL absoluta; vazio para caminhos relativos ou valores inválidos. */
export function originOf(url) {
  try {
    return /^https?:\/\//.test(url) ? new URL(url).origin : '';
  } catch {
    return '';
  }
}

/**
 * Monta a política CSP. `connectOrigins` são origens extras permitidas para fetch (ex.: API do contador em outro domínio).
 * Estilos usam 'unsafe-inline' porque o Angular injeta os estilos dos componentes em tempo de execução.
 */
export function buildCsp({ scriptHashes, connectOrigins = [] }) {
  const connect = ["'self'", 'https://*.apicdn.sanity.io', ...connectOrigins.filter(Boolean)];
  const directives = {
    'default-src': ["'self'"],
    'script-src': ["'self'", ...scriptHashes],
    'style-src': ["'self'", "'unsafe-inline'"],
    'font-src': ["'self'"],
    'img-src': ["'self'", 'data:', 'https://cdn.sanity.io'],
    'connect-src': connect,
    'frame-src': ['https://www.youtube-nocookie.com'],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
  };
  return Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(' ')}`)
    .join('; ');
}

/** Conteúdo do arquivo `_headers`. */
export function buildHeadersFile(options) {
  const lines = [
    '# Gerado por scripts/postbuild-seo.mjs — não edite à mão.',
    '/*',
    `  Content-Security-Policy: ${buildCsp(options)}`,
    '  X-Content-Type-Options: nosniff',
    '  X-Frame-Options: DENY',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
    '  Cross-Origin-Opener-Policy: same-origin',
    '  Strict-Transport-Security: max-age=31536000',
    '',
    // Fontes não mudam entre deploys (30 dias; os nomes não têm hash, então não use "immutable").
    '/fonts/*',
    '  Cache-Control: public, max-age=2592000',
    '',
  ];
  return lines.join('\n');
}
