# O que você precisa configurar

Tudo que depende de **contas, credenciais e decisões suas**. O resto (código, testes, documentação, automação) já está pronto no projeto. Marque cada item ao concluir.

> **Segurança:** nunca envie senhas, tokens ou o `VIEWS_SALT` no chat. O **Project ID** do Sanity, o **ID do banco D1** e o **endereço do site** não são segredos e podem ser compartilhados.

## Parte A — Conteúdo (Sanity) · ~20 min

Guia detalhado: [CONFIGURACAO-CMS.md](CONFIGURACAO-CMS.md).

- [ ] **A1.** Criar conta em <https://www.sanity.io> e um projeto em <https://www.sanity.io/manage> (dataset `production`, **Public**). Anotar o **Project ID**.
- [ ] **A2.** Copiar os arquivos de ambiente e preencher o Project ID:
  ```powershell
  cd D:\www\blog
  Copy-Item .env.example .env
  Copy-Item studio\.env.example studio\.env
  ```
  - `.env`: `SANITY_PROJECT_ID`, `SANITY_DATASET=production`, `SANITY_STUDIO_URL=http://localhost:3333`
  - `studio\.env`: `SANITY_STUDIO_PROJECT_ID`, `SANITY_STUDIO_DATASET=production`
- [ ] **A3.** Instalar e abrir o Studio (`cd studio; npm install; npm run dev` → <http://localhost:3333>). Se der erro de CORS: *manage → API → CORS origins* → `http://localhost:3333` com *Allow credentials*.
- [ ] **A4.** (Opcional) Importar categorias e tags de exemplo: `npx sanity login` e `npx sanity dataset import seed/categorias-e-tags.ndjson production`.
- [ ] **A5.** No Studio: criar o **Autor**, 2 artigos de teste **publicados** (com imagem de capa) e 1 **rascunho** sem publicar.
- [ ] **A6.** Rodar `npm start` e conferir que os artigos aparecem e o aviso "Modo demonstração" sumiu.

➡️ **Avise-me ao terminar A6** (com o Project ID). Eu valido: leitura real, busca com acento, privacidade do rascunho, links do `/admin`, sitemap/RSS/JSON-LD com dados reais.

## Parte B — Cloudflare e GitHub · ~40 min

Guia detalhado: [DEPLOY.md](DEPLOY.md).

- [ ] **B1.** Criar o repositório no **GitHub** e enviar o projeto (o repositório é a pasta `blog`; `.env` e `studio/.env` já estão no `.gitignore`). *Eu não faço commit nem push sem você pedir.*
- [ ] **B2.** Criar conta na **Cloudflare** (gratuita) e anotar o **Account ID** (painel → *Workers & Pages*).
- [ ] **B3.** Decidir o **endereço do site**:
  - sem domínio próprio: `https://blog.<seu-subdominio>.workers.dev` (o subdomínio aparece em *Workers & Pages*);
  - com domínio próprio: adicioná-lo ao Worker depois do primeiro deploy.
- [ ] **B4.** Criar o banco do contador e as tabelas (comandos em *DEPLOY.md*, passos 1 e 2). Anotar o **`database_id`**.
- [ ] **B5.** Cadastrar o **sal** do contador: `npx wrangler secret put VIEWS_SALT --config worker/wrangler.jsonc` (um texto aleatório longo; só você o conhece).
- [ ] **B6.** Criar um **token de API da Cloudflare** com o menor escopo possível (editar Workers e D1).
- [ ] **B7.** No GitHub (*Settings → Secrets and variables → Actions*):
  - **Variáveis:** `SANITY_PROJECT_ID`, `SANITY_DATASET`, `SANITY_STUDIO_URL`, `SITE_URL`, `VIEWS_API_URL` (`/api`), `D1_DATABASE_ID`
  - **Segredos:** `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`
- [ ] **B8.** No Sanity, em *API → CORS origins*, adicionar o endereço do site (**sem** *Allow credentials*). Sem isto a busca falha no site publicado.
- [ ] **B9.** Publicar o Studio: `cd studio; npx sanity deploy` e atualizar `SANITY_STUDIO_URL` com o endereço novo.
- [ ] **B10.** Rodar o workflow em *Actions → Deploy → Run workflow* e abrir o site.
- [ ] **B11.** Criar o **webhook** de publicação (Sanity → GitHub), com token fine-grained restrito ao repositório e só com a permissão **Actions** (não escrita no código) (*DEPLOY.md*, seção "Publicar automaticamente").

➡️ **Avise-me ao terminar B10.** Eu confiro o site publicado: cabeçalhos/CSP reais, contador, rotas `/admin` e 404, sitemap, RSS e imagens de prévia.

## Parte C — Decisões suas

- [ ] **C1. Páginas Sobre, Contato e Privacidade (rascunhos prontos, falta revisar e publicar):** os links existem no menu e hoje dão 404. Você me passa os textos (ou diz que quer removê-los do menu). A de **Privacidade** é recomendada por causa das fontes do Google e do contador (LGPD).
- [x] **C2. "Mais lidos" e visualizações nos cards com Sanity:** feito (precisa do deploy para valer no site).
- [x] **C3. Destaque de código:** mantido o tokenizador próprio (sem dependências). Trocar por Shiki só vale se você precisar de muitas linguagens; exige instalar o pacote.
- [x] **C4. Fontes:** hospedadas no próprio site (sem requisições ao Google; veja [INTEGRACOES.md](INTEGRACOES.md)).
- [ ] **C5. Newsletter, comentários e analytics:** deliberadamente **não implementados** (cada um exige conta de terceiro, CSP e atualização da Privacidade). Se quiser algum, escolha a opção gratuita em [INTEGRACOES.md](INTEGRACOES.md) e aprove.
- [~] **C6. Auditoria final:** feita uma auditoria própria de acessibilidade e desempenho (veja [SEGURANCA-E-ACESSIBILIDADE.md](SEGURANCA-E-ACESSIBILIDADE.md)). O axe DevTools e o Lighthouse oficiais não puderam ser instalados aqui: rode-os no site publicado se quiser a nota oficial.

## Resumo dos limites a lembrar

- Os planos gratuitos têm limites que mudam (Sanity, Cloudflare Workers/D1, GitHub Actions). Reconfira as páginas de preço em [INTEGRACOES.md](INTEGRACOES.md) antes de publicar.
- O Worker/D1 e o deploy **ainda não foram executados em conta real**; o primeiro deploy deve ser acompanhado.
- Publicar um artigo leva alguns minutos para aparecer (novo build).
