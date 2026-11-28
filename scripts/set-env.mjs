// Gera src/environments/cms.config.ts a partir de variáveis de ambiente (ou do arquivo .env).
// Só lê valores PÚBLICOS (ID do projeto e dataset). Tokens nunca entram no frontend.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function readDotEnv(path) {
  if (!existsSync(path)) return {};
  const values = {};
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match && !line.trim().startsWith('#')) values[match[1]] = match[2].replace(/^["']|["']$/g, '');
  }
  return values;
}

const fileValues = readDotEnv(resolve(root, '.env'));
// Valor vazio conta como não definido (variáveis de CI não configuradas chegam como texto vazio).
const pick = (name, fallback = '') => process.env[name] || fileValues[name] || fallback;

const projectId = pick('SANITY_PROJECT_ID');
const dataset = pick('SANITY_DATASET', 'production');
const studioUrl = pick('SANITY_STUDIO_URL', 'http://localhost:3333').replace(/\/+$/, '');
// Endereço público do site (usado em canonical, Open Graph, sitemap e RSS).
const siteUrl = pick('SITE_URL', 'http://localhost:4200').replace(/\/+$/, '');
// API do contador de visualizações (Worker). Vazio = contador desligado. Ex.: "/api".
const viewsApiUrl = pick('VIEWS_API_URL', '').replace(/\/+$/, '');

const absoluteUrl = /^https?:\/\/[^\s"'`<>]+$/;
const apiUrl = /^(\/[A-Za-z0-9/_-]*|https?:\/\/[^\s"'`<>]+)$/;
if (
  !/^[a-z0-9-]*$/.test(projectId) ||
  !/^[a-zA-Z0-9_-]+$/.test(dataset) ||
  !absoluteUrl.test(studioUrl) ||
  !absoluteUrl.test(siteUrl) ||
  (viewsApiUrl !== '' && !apiUrl.test(viewsApiUrl))
) {
  console.error('SANITY_PROJECT_ID / SANITY_DATASET / SANITY_STUDIO_URL / SITE_URL / VIEWS_API_URL com formato inválido.');
  process.exit(1);
}

const content = `// ARQUIVO GERADO por scripts/set-env.mjs — não edite nem versione.
export const CMS_CONFIG = {
  projectId: ${JSON.stringify(projectId)},
  dataset: ${JSON.stringify(dataset)},
  apiVersion: '2025-01-01',
  studioUrl: ${JSON.stringify(studioUrl)},
  siteUrl: ${JSON.stringify(siteUrl)},
  viewsApiUrl: ${JSON.stringify(viewsApiUrl)},
} as const;
`;

writeFileSync(resolve(root, 'src/environments/cms.config.ts'), content);
console.log(
  projectId
    ? `[set-env] CMS configurado: projeto "${projectId}", dataset "${dataset}".`
    : '[set-env] SANITY_PROJECT_ID vazio: o site usará DADOS DE EXEMPLO (modo demonstração).',
);
