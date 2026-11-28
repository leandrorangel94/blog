# Arquitetura

Blog em Angular 22 (standalone, Signals) com SSR + prerender, conteúdo no Sanity e hospedagem na Cloudflare. Tudo no plano gratuito.

## Visão geral

```
Editor ──► Sanity Studio ──► Sanity (conteúdo + imagens, CDN)
                 │ publicar                    ▲ leitura pública (só publicados)
                 ▼ webhook                     │
          GitHub Actions ── build do Angular ──┘ (páginas geradas como HTML estático)
                 │ wrangler deploy
                 ▼
Cloudflare Workers ── arquivos estáticos (HTML, JS, CSS, sitemap, RSS, _headers)
        └─ /api/* ── Worker + D1 (contador de visualizações)
Visitante ──► Cloudflare ──► HTML pronto (rápido, bom para SEO) ──► Angular assume no navegador
```

- **Em tempo de build:** o Angular lê todos os artigos publicados no Sanity e gera um HTML por artigo (`artigo/:slug`) e por página fixa. Em seguida `scripts/postbuild-seo.mjs` gera `sitemap.xml`, `rss.xml`, `robots.txt` e `_headers`.
- **Em tempo de execução:** o navegador recebe HTML pronto, o Angular "hidrata" e navega sem recarregar. Buscas e filtros do feed consultam a API CDN pública do Sanity. O Worker só atende `/api/*` e entrega os arquivos estáticos.
- **Publicar um artigo** dispara um novo build (webhook). Entre a publicação e o fim do build (alguns minutos) o artigo novo ainda não existe como página estática.

## Estrutura de pastas

```
src/app/
  core/
    config/       site.config.ts (nome, slogan, menus) e links do Studio
    data/         repositórios (contrato + Mock + Sanity) e contador de visualizações
    layout/       header e footer
    models/       tipos (Post, ContentBlock, admin)
    services/     SEO, tema, estratégia de título
    utils/        funções puras (conteúdo, SEO, destaque de código, compartilhamento)
  features/       páginas (lazy): home, article, feed, categories, tags, admin, not-found
  shared/         componentes reutilizáveis (card, corpo do artigo, código, share, sumário…)
src/styles/       tokens, reset, temas e Tailwind
src/environments/ configuração pública gerada por scripts/set-env.mjs (ignorada pelo Git)
studio/           Sanity Studio (pacote separado): schemas, estrutura, seed
worker/           Worker Cloudflare + D1 (contador e fallback das rotas só de navegador)
scripts/          set-env, postbuild (SEO + cabeçalhos), gerador de config do Worker
docs/             esta documentação
```

## Camadas e decisões

| Decisão | Motivo |
|---|---|
| **Padrão repositório** (`PostRepository`, `AdminRepository`) com `Mock` e `Sanity` | A interface não conhece o CMS; sem `SANITY_PROJECT_ID` o site roda com dados de exemplo (com aviso). Trocar de CMS só exige uma nova implementação. |
| **Conteúdo em JSON estruturado** (Portable Text → blocos) | Nada de HTML bruto: o Angular renderiza cada bloco com componentes, sem `innerHTML` (segurança). |
| **Prerender de artigos** | HTML estático na CDN: rápido, barato e bom para SEO. |
| **Sitemap/RSS gerados do HTML pronto** | Funciona igual com dados de exemplo ou Sanity, sem consultar o CMS duas vezes. |
| **Signals + componentes standalone** | Estado simples e sem NgModules. |
| **Tailwind (layout) + SCSS/BEM (componentes)** | Utilitários só para espaçamento/layout; estilo de componente isolado e legível. |
| **Worker + D1 para visualizações** | Contagem atômica e limites gratuitos maiores que o KV (veja `CONTADOR-VISUALIZACOES.md`). |
| **Painel `/admin` enxuto** | A edição de conteúdo é no Sanity Studio; o painel mostra resumo e atalhos. Só no navegador, `noindex`. |

## Fluxos principais

**Abrir um artigo:** CDN entrega `artigo/<slug>/index.html` (já com título, metadados e JSON-LD) → Angular hidrata → `Article` chama `POST /api/views/<slug>` uma vez (só no navegador e só se o contador estiver ativo) → o total aparece no cabeçalho do artigo.

**Rotas só de navegador** (`/admin`, `/categorias/:slug`, `/tags/:slug`): não existem como HTML estático. O Worker entrega a casca do Angular (`index.csr.html`) com status 200. Para páginas inexistentes entrega a mesma casca com status 404 e o Angular mostra a página "não encontrada".

**Busca e filtros:** a tela do feed lê os parâmetros da URL (`?categoria=&tag=&q=&ordem=&pagina=`) e consulta o repositório. A busca ignora acentos e caixa.

**SEO:** `SeoService` define título, descrição, canonical, Open Graph, Twitter e JSON-LD; os campos de SEO do CMS têm prioridade. `/busca`, resultados de busca e 404 recebem `noindex`.

## O que ainda não existe (por decisão)

Newsletter, comentários e analytics (dependem de serviços externos e não foram aprovados); veja `INTEGRACOES.md`.
