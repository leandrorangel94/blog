// Gera worker/wrangler.jsonc a partir de worker/wrangler.example.jsonc, sem inventar valores:
// exige o ID do banco D1 (D1_DATABASE_ID) e o endereço público do site (SITE_URL).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ID_PLACEHOLDER = 'PREENCHER_COM_O_ID_GERADO_PELO_WRANGLER';
const ORIGIN_PLACEHOLDER = 'https://PREENCHER-SEU-DOMINIO';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Preenche o modelo. Lança erro se faltar valor ou se o formato for inválido. */
export function renderWranglerConfig(template, { databaseId, siteUrl }) {
  if (!UUID.test(databaseId ?? '')) {
    throw new Error('D1_DATABASE_ID ausente ou inválido (esperado um UUID, mostrado por `wrangler d1 create`).');
  }
  let origin;
  try {
    const url = new URL(siteUrl ?? '');
    if (url.protocol !== 'https:') throw new Error('não https');
    origin = url.origin;
  } catch {
    throw new Error('SITE_URL ausente ou inválido (use o endereço público com https://, ex.: https://meu-blog.com).');
  }
  if (!template.includes(ID_PLACEHOLDER) || !template.includes(ORIGIN_PLACEHOLDER)) {
    throw new Error('O modelo wrangler.example.jsonc não tem os marcadores esperados.');
  }
  return template.replace(ID_PLACEHOLDER, databaseId).replace(ORIGIN_PLACEHOLDER, origin);
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const source = resolve(root, 'worker/wrangler.example.jsonc');
  const target = resolve(root, 'worker/wrangler.jsonc');
  if (!existsSync(source)) {
    console.error('worker/wrangler.example.jsonc não encontrado.');
    process.exit(1);
  }
  try {
    const content = renderWranglerConfig(readFileSync(source, 'utf8'), {
      databaseId: process.env.D1_DATABASE_ID,
      siteUrl: process.env.SITE_URL,
    });
    writeFileSync(target, content);
    console.log('[wrangler] worker/wrangler.jsonc gerado.');
  } catch (error) {
    console.error(`[wrangler] ${error.message}`);
    process.exit(1);
  }
}
