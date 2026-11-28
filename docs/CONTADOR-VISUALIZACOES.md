# Contador de visualizações (Cloudflare Worker + D1)

Esta etapa entrega o **código** do contador e os testes automatizados. Ele **ainda não foi executado em uma conta Cloudflare real**: os testes rodam a lógica do Worker contra um SQLite local (o D1 é SQLite). Siga o roteiro abaixo para ativar e validar.

## Por que D1 e não KV?

O plano gratuito do Workers KV permite poucas **escritas por dia** (cerca de 1.000), e cada visita nova exigiria várias. O D1 gratuito permite muito mais escritas por dia (ordem de 100 mil linhas) e tem contagem atômica (`count = count + 1`). Confirme os limites atuais em <https://developers.cloudflare.com/d1/platform/pricing/> antes de publicar.

## Como funciona

| Rota | Função |
|---|---|
| `POST /api/views/:slug` | Registra 1 visualização (com proteções) e devolve `{ views, counted }` |
| `GET /api/views/:slug` | Devolve `{ views }` |
| `GET /api/views?slugs=a,b,c` | Devolve vários de uma vez (até 100): `{ views: { a: 3, b: 0 } }` |
| `GET /api/top?limit=5` | Devolve os mais lidos (até 100): `{ items: [{ slug, views }] }` |

Proteções implementadas (`worker/views.ts`):
- **Sem duplicar:** 1 contagem por visitante, artigo e dia (UTC). A chave é um hash SHA-256 de `sal secreto + dia + IP + user-agent + artigo`; **IP e user-agent nunca são gravados**.
- **Robôs:** user-agent vazio ou de robôs/ferramentas conhecidos (Googlebot, curl, Lighthouse, prévias de links etc.) não contam.
- **Limite de requisições:** no máximo 20 registros por IP por minuto (aproximado, 429 acima disso).
- **Origem:** o `POST` só é aceito com cabeçalho `Origin` igual ao do site (`ALLOWED_ORIGIN`, ou a própria origem do Worker). Chamadas diretas (curl, scripts) são recusadas.
- **Slug validado:** só `a-z`, `0-9` e hífens, no máximo 120 caracteres.
- O navegador só chama a API **fora do prerender**, e uma vez por artigo aberto. Se a API falhar, o artigo continua normal.

Limitações conhecidas:
- Qualquer slug válido pode ganhar uma linha na tabela (o Worker não consulta o CMS). O limite por IP reduz o abuso, mas não o elimina.
- O dedupe e o limite por minuto são por IP + user-agent; quem muda de IP pode contar de novo. É um contador de popularidade, não uma métrica auditável.
- O limite por minuto é aproximado (D1 é replicado).

## Ativar (conta Cloudflare gratuita)

1. Crie o banco e anote o `database_id` que o comando mostrar:
   ```powershell
   npx wrangler login
   npx wrangler d1 create blog-views
   ```
2. Copie `worker/wrangler.example.jsonc` para `worker/wrangler.jsonc` e preencha `database_id` e `ALLOWED_ORIGIN` (o endereço público do site).
3. Crie as tabelas:
   ```powershell
   npx wrangler d1 execute blog-views --remote --file=worker/schema.sql --config worker/wrangler.jsonc
   ```
4. Cadastre o sal secreto (um texto aleatório longo; **não** vai para o Git):
   ```powershell
   npx wrangler secret put VIEWS_SALT --config worker/wrangler.jsonc
   ```
5. No `.env` do site defina `VIEWS_API_URL=/api` (mesma origem do Worker) e `SITE_URL=https://seu-dominio`, depois `npm run build`.
6. Publique (o Worker serve os arquivos do build e atende `/api/*`):
   ```powershell
   npx wrangler deploy --config worker/wrangler.jsonc
   ```

O roteiro completo de deploy será consolidado em `docs/DEPLOY.md` na Etapa 9.

## Testar localmente

```powershell
npx wrangler d1 execute blog-views --local --file=worker/schema.sql --config worker/wrangler.jsonc
npx wrangler dev --config worker/wrangler.jsonc     # Worker em http://localhost:8787
```
Em outro terminal, com `VIEWS_API_URL=/api` no `.env`:
```powershell
npm start    # o proxy.conf.json encaminha /api para http://localhost:8787
```
Observação: em desenvolvimento a origem é `http://localhost:4200`, então defina `ALLOWED_ORIGIN` como `http://localhost:4200` no `wrangler.jsonc` local.

## Onde as visualizações aparecem

- **Artigo:** o total aparece no cabeçalho e é atualizado depois da visita ser registrada.
- **Cards e listas:** o navegador consulta os totais em lote (`GET /api/views?slugs=...`, uma requisição por tela).
- **"Mais lidos" (home) e ordenação "Mais lidos" do feed:** usam `GET /api/top`. A seção só aparece quando há artigos com leituras.
- **Painel `/admin`:** a coluna de visualizações usa o mesmo ranking (os 100 mais lidos; os demais aparecem com 0).

Importante: as contagens são buscadas **somente no navegador, depois que a página carrega**. O HTML gerado no build não traz números (ficariam velhos até o próximo deploy), então a seção "Mais lidos" e os totais dos cards surgem alguns instantes depois da página. Sem `VIEWS_API_URL` nada disso aparece.

## Testes

```powershell
npm run test:scripts     # Worker (SQLite real) e geração de sitemap/RSS
npx ng test --watch=false
```
