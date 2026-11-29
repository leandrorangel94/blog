// Decide se o deploy diário agendado precisa rodar: só quando algum artigo passou a estar "publicável"
// (data de publicação já chegou) desde a última janela. Assim o agendamento não gasta minutos de build à toa.
// Usa a API pública (CDN) do Sanity, que é gratuita e não exige token.
import { appendFileSync } from 'node:fs';

/** Janela em horas: um pouco maior que 24 h para tolerar atraso do agendador do GitHub. */
export const WINDOW_HOURS = 26;

/** Consulta GROQ: artigos publicados cuja data de publicação caiu dentro da janela. */
export function buildDueQuery(now, windowHours = WINDOW_HOURS) {
  const from = new Date(now.getTime() - windowHours * 3_600_000).toISOString();
  const to = now.toISOString();
  return `count(*[_type == "post" && defined(slug.current) && publishedAt > "${from}" && publishedAt <= "${to}"])`;
}

/** Há artigos novos a mostrar? Se a consulta falhar (count inválido), roda o deploy por segurança. */
export function isDue(count) {
  return typeof count !== 'number' || !Number.isFinite(count) || count > 0;
}

async function main() {
  const { SANITY_PROJECT_ID: project, SANITY_DATASET: dataset = 'production', GITHUB_EVENT_NAME: event, GITHUB_OUTPUT: out } = process.env;
  let run = true;
  if (event === 'schedule') {
    if (!project) throw new Error('SANITY_PROJECT_ID não definido.');
    try {
      const query = encodeURIComponent(buildDueQuery(new Date()));
      const url = `https://${project}.apicdn.sanity.io/v2025-01-01/data/query/${dataset}?perspective=published&query=${query}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const { result } = await response.json();
      run = isDue(result);
      console.log(`Artigos que passaram a valer nas últimas ${WINDOW_HOURS} h: ${result}. Deploy ${run ? 'necessário' : 'dispensado'}.`);
    } catch (error) {
      console.log(`Não foi possível consultar o Sanity (${error.message}); o deploy roda por segurança.`);
    }
  } else {
    console.log(`Evento "${event}": o deploy roda sempre.`);
  }
  if (out) appendFileSync(out, `run=${run}\n`);
}

// Só executa quando chamado diretamente (`node scripts/scheduled-check.mjs`), não ao ser importado pelos testes.
if (process.argv[1]?.endsWith('scheduled-check.mjs')) {
  await main();
}
