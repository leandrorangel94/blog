# Deploy (Cloudflare Workers + GitHub Actions)

> ⚠️ **Nada deste roteiro foi executado em uma conta real.** A configuração foi preparada e os testes cobrem a lógica (Worker, geração de config e cabeçalhos), mas o primeiro deploy deve ser acompanhado. A lista do que **você** precisa fazer está em [CONFIGURAR-VOCE.md](CONFIGURAR-VOCE.md).

## Como funciona

1. Um evento (push na `main`, botão manual ou publicação no Sanity) dispara `.github/workflows/deploy.yml`.
2. O fluxo confere a configuração obrigatória, roda lint e testes, faz `npm run build` e gera `worker/wrangler.jsonc` (`scripts/wrangler-config.mjs`).
3. `wrangler deploy` envia o Worker e os arquivos de `dist/blog/browser` para a Cloudflare.

O deploy **não sobe o modo demonstração**: sem `SANITY_PROJECT_ID` o fluxo falha de propósito.

## Variáveis e segredos

No GitHub: *Settings → Secrets and variables → Actions*.

| Nome | Tipo | Valor |
|---|---|---|
| `SANITY_PROJECT_ID` | variável | ID do projeto no Sanity |
| `SANITY_DATASET` | variável | `production` |
| `SANITY_STUDIO_URL` | variável | endereço do Studio publicado (ex.: `https://meu-blog.sanity.studio`) |
| `SITE_URL` | variável | endereço público do site, com `https://` (sem barra final) |
| `VIEWS_API_URL` | variável | `/api` para ativar o contador (vazio = desligado) |
| `D1_DATABASE_ID` | variável | ID mostrado por `wrangler d1 create` |
| `CLOUDFLARE_API_TOKEN` | **segredo** | token de API da Cloudflare (permissões mínimas, veja abaixo) |
| `CLOUDFLARE_ACCOUNT_ID` | **segredo** | ID da conta Cloudflare |

Token da Cloudflare: crie em *My Profile → API Tokens*, com o menor escopo possível (editar Workers e D1 da sua conta). Se o `wrangler deploy` reclamar de permissão, a mensagem indica qual falta; confira também <https://developers.cloudflare.com/workers/wrangler/ci-cd/>.

## Passo a passo (uma vez)

1. **Banco do contador** (veja também `CONTADOR-VISUALIZACOES.md`):
   ```powershell
   npx wrangler login
   npx wrangler d1 create blog-views
   ```
   Anote o `database_id` → variável `D1_DATABASE_ID`.
2. **Gerar a config local e criar as tabelas:**
   ```powershell
   $env:D1_DATABASE_ID = "COLE_O_ID"; $env:SITE_URL = "https://SEU-ENDERECO"; node scripts/wrangler-config.mjs
   npx wrangler d1 execute blog-views --remote --file=worker/schema.sql --config worker/wrangler.jsonc
   ```
3. **Sal do contador** (texto aleatório longo; fica só na Cloudflare):
   ```powershell
   npx wrangler secret put VIEWS_SALT --config worker/wrangler.jsonc
   ```
   Se o Worker ainda não existir, o Wrangler pergunta se deve criá-lo; responda que sim. Se preferir, faça este passo depois do primeiro deploy.
4. **Endereço do site:** por padrão a Cloudflare publica em `https://blog.<seu-subdominio>.workers.dev` (o subdomínio aparece no painel *Workers & Pages*). Esse endereço é o `SITE_URL`. Com domínio próprio, adicione-o no painel do Worker (*Settings → Domains & Routes*) e use-o como `SITE_URL`.
5. **CORS no Sanity:** a busca do feed consulta o Sanity direto do navegador. Em <https://www.sanity.io/manage> → projeto → *API → CORS origins*, adicione o `SITE_URL` (**sem** "Allow credentials").
6. **Studio publicado:**
   ```powershell
   cd studio
   npx sanity deploy
   ```
   Informe o nome do host (ex.: `meu-blog`) e use o endereço resultante em `SANITY_STUDIO_URL`.
7. **Primeiro deploy:** configure as variáveis/segredos no GitHub e rode o workflow em *Actions → Deploy → Run workflow*.

## Publicar automaticamente ao publicar no Sanity

1. No GitHub, crie um **token fine-grained** (*Settings → Developer settings → Personal access tokens → Fine-grained tokens*):
   - **Repository access:** *Only select repositories* → este repositório.
   - **Permissions → Repository permissions → Actions:** *Read and write* (o resto fica sem acesso).
   - Defina uma expiração e anote para renovar. O token é um segredo: só vai no webhook do Sanity.
   - Esta permissão só permite disparar o workflow; não permite alterar o código (por isso não usamos `repository_dispatch`, que exigiria escrita em *Contents*).
2. No Sanity: *API → Webhooks → Create webhook*:
   - **URL:** `https://api.github.com/repos/SEU-USUARIO/SEU-REPO/actions/workflows/deploy.yml/dispatches`
   - **Method:** `POST`
   - **Dataset:** `production`
   - **Trigger on:** Create, Update, Delete
   - **Filter:** `_type in ["post", "author", "category", "tag", "page"]` (o `page` faz a publicação de Sobre/Contato/Privacidade disparar o deploy)
   - **Projection:** `{"ref": "main"}`
   - **Drafts:** desmarcado (só publicações)
   - **HTTP headers:** `Authorization: Bearer SEU_TOKEN`, `Accept: application/vnd.github+json`
3. Teste publicando um artigo: o workflow *Deploy* deve iniciar. Leva alguns minutos até o site refletir a mudança.

## Publicação agendada (data futura)

O site é estático: um artigo só aparece em um deploy feito **depois** da sua data de publicação. Para deixar artigos prontos com data futura:

1. No Studio, preencha **Data de publicação** com o dia (e hora até **08:00 de Brasília**) e clique em **Publish**. O artigo fica fora do site até a data chegar.
2. O workflow roda todo dia às **11:00 UTC (08:00 em Brasília)**. Antes de construir o site, o job `check` pergunta ao Sanity (API pública, gratuita) se algum artigo passou a valer nas últimas 26 h; se não houver, o deploy é **dispensado** e quase não gasta minutos. Em push, webhook e execução manual o deploy roda sempre.
3. O GitHub pode atrasar o agendamento em alguns minutos e **desativa agendamentos de repositórios públicos sem atividade por 60 dias** (reative em *Actions*). Para publicar na hora, use *Actions → Deploy → Run workflow*.

Custo: nenhum. A consulta ao Sanity é pública; o job `check` leva segundos; em repositório público o Actions é gratuito, e em privado o plano gratuito tem 2.000 min/mês (30 execuções do deploy completo, de alguns minutos cada, cabem com folga).

## Testar localmente o Worker

```powershell
npm run build
node scripts/wrangler-config.mjs        # com D1_DATABASE_ID e SITE_URL definidos
npx wrangler dev --config worker/wrangler.jsonc
```

## Domínio, HTTPS e cabeçalhos

- HTTPS é automático na Cloudflare; o `_headers` (CSP, HSTS etc.) é gerado a cada build.
- Se `VIEWS_API_URL` apontar para **outro domínio** em vez de `/api`, ele precisa estar definido no build para entrar na CSP.
- `angular.json` mantém `security.allowedHosts: []`. Isso só importa se o servidor Node SSR (`npm run serve:ssr:blog`) for usado em produção, o que não é o caso na hospedagem Cloudflare.

## Se algo falhar

| Sintoma | Causa provável |
|---|---|
| Workflow falha em "Conferir configuração obrigatória" | Falta variável/segredo no GitHub (a mensagem diz qual). |
| `wrangler` reclama de permissão | Token sem escopo de Workers/D1. |
| Artigos não aparecem / aviso de demonstração | `SANITY_PROJECT_ID` vazio no build, ou dataset sem conteúdo publicado. |
| Busca do feed falha no navegador | Falta o `SITE_URL` em *CORS origins* do Sanity. |
| Contador não conta | `VIEWS_API_URL` vazio, `VIEWS_SALT` não cadastrado, ou `ALLOWED_ORIGIN` diferente do endereço real do site. |
| Artigo novo não aparece | O build ainda está rodando, ou o webhook não disparou (veja *Actions* e o histórico do webhook no Sanity). |
