# Blog

Blog profissional em Angular 22 (SSR + prerender), Angular Material, Tailwind CSS e SCSS/BEM. CMS planejado: Sanity (integração na Etapa 5).

> Status: **Etapas 1–8 concluídas; Etapa 9 preparada** (documentação e automação de deploy prontas; falta a sua configuração de contas, veja [docs/CONFIGURAR-VOCE.md](docs/CONFIGURAR-VOCE.md)). Sem `SANITY_PROJECT_ID` o site roda em modo demonstração.

## Tecnologias
Angular 22 (standalone, Signals), TypeScript, Angular Material 22, Angular Animations, Tailwind CSS 4, SCSS, RxJS, Vitest, ESLint (angular-eslint).

## Pré-requisitos
Node 22+ e npm (os testes do Worker usam `node:sqlite`; recomendado Node 24+ ou 22.13+).

## Execução
```powershell
npm install
npm start          # http://localhost:4200
```

## Comandos
| Comando | Função |
|---|---|
| `npm start` | servidor de desenvolvimento |
| `npm run build` | build de produção (SSR + prerender) em `dist/blog`; ao final gera `sitemap.xml`, `rss.xml`, `robots.txt` e `_headers` (CSP e cabeçalhos de segurança) |
| `npm test -- --watch=false` | testes unitários (Vitest) |
| `npm run test:scripts` | testes do Worker (contador) e da geração de sitemap/RSS |
| `npx ng lint` | ESLint |
| `npm run serve:ssr:blog` | serve o build SSR |

## Estrutura
```
src/app/core/        config, layout (header/footer), services, guards, interceptors, models
src/app/shared/      components (logo, theme-toggle, search-field), pipes, directives
src/app/features/    páginas (lazy loading): home, not-found
src/styles/          abstracts, base, themes, components (SCSS) + tailwind.css
src/environments/    configuração pública (sem segredos)
studio/              Sanity Studio (CMS): schemas e seed (pacote separado)
scripts/             set-env, postbuild-seo (sitemap, RSS, robots, _headers) e wrangler-config (config do Worker)
worker/              Cloudflare Worker + D1: contador de visualizações e fallback das rotas só de navegador (com testes)
.github/workflows/   deploy.yml (lint, testes, build e deploy na Cloudflare)
docs/                documentação (será expandida)
```

## CMS (Sanity)
O conteúdo é editado no **Sanity Studio** (`studio/`), sem alterar o código. Passo a passo completo em [docs/CONFIGURACAO-CMS.md](docs/CONFIGURACAO-CMS.md). Resumo:
```powershell
Copy-Item .env.example .env          # preencha SANITY_PROJECT_ID
Copy-Item studio\.env.example studio\.env
cd studio; npm install; npm run dev    # Studio em http://localhost:3333
```
O Angular lê o conteúdo publicado pela API CDN pública do Sanity, sem token. `npm start`/`build`/`test` rodam antes `scripts/set-env.mjs`, que gera `src/environments/cms.config.ts` (ignorado pelo Git).

## Páginas
| Rota | Descrição |
|---|---|
| `/` | Destaque, recentes, mais lidos, categorias e tags |
| `/artigos` | Feed com filtros e paginação: `?categoria=&tag=&q=&ordem=&pagina=` |
| `/busca?q=` | Mesma tela do feed (usada pela busca do cabeçalho) |
| `/artigo/:slug` | Artigo com sumário, relacionados e anterior/próximo |
| `/admin` | Painel do editor (resumo + atalhos para o Studio; `noindex`, só no navegador) |
| `/categorias`, `/tags` | Listagens (`/categorias/:slug` e `/tags/:slug` redirecionam ao feed filtrado) |
| `/sobre`, `/contato`, `/privacidade` | Páginas institucionais, editadas no Studio como documento **Página** (veja [docs/CONFIGURACAO-CMS.md](docs/CONFIGURACAO-CMS.md)) |

## Dados
Toda a interface lê dados pelo contrato `PostRepository`. Com o CMS configurado usa `SanityPostRepository` (consultas GROQ em `core/data/sanity/`); sem ele, `MockPostRepository` (⚠️ **dados de exemplo**, com aviso na página). O conteúdo é JSON estruturado (Portable Text → blocos do blog), renderizado por componentes, sem `innerHTML`. Cada artigo é prerenderizado como HTML estático no build.

## SEO, sitemap e RSS
- **Metadados** (`core/services/seo.service.ts`): `title`, `description`, `canonical`, Open Graph, Twitter Card e JSON-LD (`WebSite` na home, `BlogPosting` nos artigos). Os campos de SEO do CMS (título, descrição e canonical) têm prioridade. Saem no HTML prerenderizado.
- **`/busca`, resultados de busca e 404** recebem `noindex`; `/admin` fica de fora do sitemap e do `robots.txt`.
- **`sitemap.xml`, `rss.xml` e `robots.txt`** são gerados após o build (`scripts/postbuild-seo.mjs`) a partir do HTML prerenderizado, funcionando com dados de exemplo ou Sanity. O RSS traz os 20 artigos mais recentes (título, resumo, data e categoria; sem o texto completo).
- Defina o endereço público em `SITE_URL` (no `.env`) antes de publicar; o padrão é `http://localhost:4200`.
- ⚠️ As imagens de exemplo são SVG, que redes sociais não aceitam como prévia. Com imagens reais do Sanity (JPG/PNG) a prévia funciona.

## Compartilhamento
Botões para X, LinkedIn, Facebook, WhatsApp, **copiar link** e, em navegadores que oferecem, o compartilhamento nativo. São apenas links (sem scripts de terceiros nem rastreadores) e abrem em nova aba com `noopener noreferrer`.

## Visualizações
Contador em Cloudflare Worker + D1, com dedupe diário, filtro de robôs, limite por IP e checagem de origem. Alimenta o total do artigo, os cards, **"Mais lidos"** e a ordenação por leituras; os números são buscados no navegador, depois da página carregar. Sem `VIEWS_API_URL` o contador fica desligado (nada é simulado). Detalhes em [docs/CONTADOR-VISUALIZACOES.md](docs/CONTADOR-VISUALIZACOES.md).

## Destaque de código
Blocos de código são coloridos por um tokenizador próprio (`core/utils/highlight.utils.ts`, sem dependências, também no prerender). Linguagens: TypeScript/JavaScript (e família C), Python, shell, JSON, HTML/XML, CSS/SCSS, SQL e YAML; as demais aparecem sem cor.

## Documentação
| Arquivo | Conteúdo |
|---|---|
| [docs/CONFIGURAR-VOCE.md](docs/CONFIGURAR-VOCE.md) | **Checklist do que você precisa configurar** (comece por aqui) |
| [docs/CONFIGURACAO-CMS.md](docs/CONFIGURACAO-CMS.md) | Sanity: conta, Studio, conteúdo |
| [docs/DEPLOY.md](docs/DEPLOY.md) | Cloudflare + GitHub Actions + webhook |
| [docs/ARQUITETURA.md](docs/ARQUITETURA.md) | Estrutura, camadas e fluxos |
| [docs/INTEGRACOES.md](docs/INTEGRACOES.md) | Serviços externos, credenciais e custos |
| [docs/CONTADOR-VISUALIZACOES.md](docs/CONTADOR-VISUALIZACOES.md) | Worker + D1 |
| [docs/SEGURANCA-E-ACESSIBILIDADE.md](docs/SEGURANCA-E-ACESSIBILIDADE.md) | Auditoria da Etapa 8 |
| [docs/PLANO-DE-POSTS.md](docs/PLANO-DE-POSTS.md) | Cronograma de posts e fluxo de publicação (skill `blog-post`) |

## Artigos em Markdown (skill `blog-post`)
Os artigos podem ser escritos em `content/posts/<slug>.md` (metadados + Markdown) e convertidos em rascunho do Sanity com `node scripts/post-to-ndjson.mjs content/posts/<slug>.md`, que valida categoria (Carreira, Ferramentas, Desenvolvimento ou Design), limites, hierarquia de títulos e blocos de código. A importação e o **Publish** são feitos por você no Studio (`cd studio && npx sanity dataset import ../content/posts/<slug>.ndjson --dataset production --missing`); a imagem de capa é enviada no Studio. A skill `.claude/skills/blog-post/SKILL.md` automatiza o fluxo completo (planejar, pesquisar, escrever, revisar e conferir no ar). Publicação agendada: [docs/DEPLOY.md](docs/DEPLOY.md).

## Segurança e acessibilidade
Conteúdo do CMS sem HTML bruto, links validados, CSP por hash de scripts e demais cabeçalhos em `_headers`, ícones reduzidos a ≈5 kB e auditoria de acessibilidade (contraste, nomes, títulos, alvos de toque). Detalhes, limitações e como conferir em [docs/SEGURANCA-E-ACESSIBILIDADE.md](docs/SEGURANCA-E-ACESSIBILIDADE.md). Ao usar um ícone novo, inclua-o em `icon_names` de `src/styles/base/_fonts.scss` e gere o arquivo de fonte de novo (um teste confere; veja [docs/INTEGRACOES.md](docs/INTEGRACOES.md)).

## Tema claro/escuro
Três modos: **Claro**, **Escuro** e **Sistema** (padrão). A escolha fica no `localStorage` (`blog-theme`) e é aplicada por um script inline no `index.html` antes da primeira pintura. Lógica em `core/services/theme.service.ts`; cores em `styles/abstracts/_tokens.scss` (`light-dark()`).

## Identidade
Nome, slogan e menus ficam em `core/config/site.config.ts`. Fontes (Inter e Lora) e ícones (Material Symbols) são hospedados no próprio site (`public/fonts`), sem requisições ao Google.

## Convenções de estilo
- **Tailwind**: somente utilitários de layout/espaçamento (preflight desativado; reset em `styles/base`).
- **SCSS + BEM**: estilos específicos dos componentes (`.bloco__elemento--modificador`).
- **Material**: tema via `mat.theme()` em `styles/themes`; claro/escuro via `color-scheme` / `data-theme`.

## Segredos
Copie `.env.example` para `.env` (ignorado pelo Git). Nunca coloque chaves privadas no frontend. Variáveis públicas do site: `SANITY_PROJECT_ID`, `SANITY_DATASET`, `SANITY_STUDIO_URL`, `SITE_URL`, `VIEWS_API_URL`. O sal do contador (`VIEWS_SALT`) é um segredo do Worker, cadastrado com `wrangler secret put` e nunca vai para o código.
