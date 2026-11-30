# Plano de posts — 29/11 a 28/12/2026 (30 dias)

Um post por dia, alternando as áreas para o blog não ficar repetitivo (nunca dois dias seguidos da mesma série). Os temas vêm dos roadmaps do roadmap.sh (ASP.NET Core, Angular, Docker, Vibe Coding), da prática com o Claude Code e de assuntos em alta em novembro de 2026 (marcados com 🔥).

Categorias do blog: **Carreira**, **Ferramentas**, **Desenvolvimento** e **Design**. Cada post leva uma só; a skill `blog-post` explica a escolha a cada entrega.

## Calendário

| Dia | Tema | Série | Categoria | Base | Situação |
|---|---|---|---|---|---|
| Dom 29/11 | Claude Code para desenvolvedores: primeiros passos e o `CLAUDE.md` | Claude Code | Ferramentas | Vibe Coding: contexto | Rascunho pronto |
| Seg 30/11 | ASP.NET Core: Minimal APIs ou Controllers? | .NET | Desenvolvimento | ASP.NET Core Basics | A fazer |
| Ter 01/12 | Angular: Signals e o novo control flow (`@if`, `@for`, `@defer`) | Angular | Desenvolvimento | Angular: Templates, Signals | A fazer |
| Qua 02/12 | Docker: do Dockerfile ao Compose, com cache de camadas | Docker | Ferramentas | Docker: Building Images | A fazer |
| Qui 03/12 | Vibe coding com responsabilidade: planejar, revisar, testar e versionar | IA | Ferramentas | Vibe Coding | A fazer |
| Sex 04/12 | RabbitMQ com .NET: filas, exchanges e confirmação de mensagem | .NET | Desenvolvimento | ASP.NET Core: Message Brokers | A fazer |
| Sáb 05/12 | Claude Code no dia a dia: comandos, subagentes e permissões | Claude Code | Ferramentas | Claude Code | A fazer |
| Dom 06/12 | Estudar com roadmaps sem se perder: como montar seu plano | Carreira | Carreira | roadmap.sh | A fazer |
| Seg 07/12 | 🔥 .NET 11: o que muda para quem usa ASP.NET Core | .NET | Desenvolvimento | Anúncio do .NET 11 (10/11/2026) | A fazer |
| Ter 08/12 | 🔥 Signal Forms estável no Angular 22 | Angular | Desenvolvimento | Angular 22 | A fazer |
| Qua 09/12 | Acessibilidade na prática: contraste, foco e teclado (e como auditar) | Design | Design | Experiência deste blog | A fazer |
| Qui 10/12 | Docker Compose para desenvolver com .NET e PostgreSQL | Docker | Ferramentas | Docker: Compose | A fazer |
| Sex 11/12 | 🔥 MCP: conectando ferramentas ao Claude Code | IA | Ferramentas | Docs do Claude Code | A fazer |
| Sáb 12/12 | Injeção de dependência no .NET e os ciclos de vida (Scoped, Transient, Singleton) | .NET | Desenvolvimento | ASP.NET Core: DI | A fazer |
| Dom 13/12 | Code review: como pedir e como dar feedback | Carreira | Carreira | Prática em times Scrum | A fazer |
| Seg 14/12 | 🔥 Angular zoneless e OnPush por padrão: o que muda no seu projeto | Angular | Desenvolvimento | Angular 22 | A fazer |
| Ter 15/12 | PostgreSQL para quem vem do SQL Server | Dados | Desenvolvimento | ASP.NET Core: Databases | A fazer |
| Qua 16/12 | Skills e hooks no Claude Code: automatizando tarefas repetidas | Claude Code | Ferramentas | Docs do Claude Code | A fazer |
| Qui 17/12 | Tailwind ou SCSS/BEM? Como combinar os dois no mesmo projeto | Design | Design | Convenção deste blog | A fazer |
| Sex 18/12 | Entity Framework Core: migrations e carregamento lazy, eager e explícito | .NET | Desenvolvimento | ASP.NET Core: ORM | A fazer |
| Sáb 19/12 | Segurança de imagens Docker: usuário, base enxuta e varredura | Docker | Ferramentas | Docker: Container Security | A fazer |
| Dom 20/12 | Usar IA no trabalho sem perder o domínio técnico | Carreira | Carreira | Pesquisas de desenvolvedores | A fazer |
| Seg 21/12 | Angular SSR, prerender e hidratação: quando usar cada um | Angular | Desenvolvimento | Angular: SSR; experiência deste blog | A fazer |
| Ter 22/12 | DDD na prática: entidades, value objects e agregados em C# | Arquitetura | Desenvolvimento | Software Design | A fazer |
| Qua 23/12 | 🔥 Desenvolvimento guiado por especificação (SDD) com IA | IA | Ferramentas | Vibe Coding: SDD | A fazer |
| Qui 24/12 | GitHub Actions: pipeline de CI/CD do lint ao deploy | CI/CD | Ferramentas | ASP.NET Core: CI/CD | A fazer |
| Sex 25/12 | Plano de estudos para 2027: como escolher o que aprender | Carreira | Carreira | roadmap.sh | A fazer |
| Sáb 26/12 | CQRS com MediatR: separando comandos e consultas | Arquitetura | Desenvolvimento | Libraries (MediatR) | A fazer |
| Dom 27/12 | Testes no Angular com Vitest: componentes, serviços e Signals | Angular | Desenvolvimento | Angular: Testing | A fazer |
| Seg 28/12 | Como este blog foi feito: Angular, Sanity e Cloudflare, sem custo | Projeto | Ferramentas | Experiência deste blog | A fazer |

Distribuição: Desenvolvimento 13, Ferramentas 11, Carreira 4, Design 2. Se quiser mais Design, troque posts de Ferramentas por temas de interface (por exemplo, tema claro/escuro com `light-dark()`).

## Observações sobre os temas em alta (🔥)

As informações abaixo vêm de buscas em 28/11/2026, em parte de blogs de terceiros. **Cada detalhe é conferido na documentação oficial no dia da escrita**; se algo não se confirmar, o post muda ou o tema é trocado.

- **.NET 11:** anunciado em 10/11/2026 como versão de suporte padrão (STS, dois anos). Itens citados: C# 15, validação assíncrona e OpenAPI 3.2 no ASP.NET Core.
- **Angular 22:** Signal Forms, Resource API e Angular Aria estáveis, OnPush como padrão para novos projetos, hidratação incremental ativada por padrão. Este blog já usa Angular 22.
- **MCP e agentes de IA:** adoção alta de IA entre desenvolvedores, com confiança em queda (Stack Overflow 2025), o que reforça os posts sobre revisão e testes do código gerado.

## Ideias reserva

Testcontainers (testes de integração), resiliência com Polly, observabilidade (OpenTelemetry), Blazor, Angular Aria, .NET Aspire, Docker Compose Watch, Redis como cache.

## Como cada post será entregue (skill `blog-post`)

O fluxo está automatizado na skill `.claude/skills/blog-post/SKILL.md`. Peça "próximo post" (ou a data/slug) e ela planeja, pesquisa, escreve em `content/posts/<slug>.md`, revisa, valida e gera o rascunho para importar no Sanity (`scripts/post-to-ndjson.mjs`). Quem executa commits, importação e **Publish** é você; depois ela confere o post no ar.

Cada entrega traz:

1. Pesquisa em fontes oficiais (Angular, Microsoft Learn, Docker, RabbitMQ e Claude Code), com os links usados.
2. Rascunho em pt-BR, com exemplos de código.
3. Conferência técnica: o que foi testado no ambiente e o que **não** foi (nunca afirmo que rodou algo que não rodei).
4. Ficha para o Sanity Studio: título, slug, resumo, categoria, tags, descrição para buscadores, texto alternativo da capa, data e dicas de formatação.

Posts da série "experiência deste blog" (acessibilidade, Tailwind/SCSS, SSR, como o blog foi feito) usam o que foi realmente feito neste projeto, sem inventar casos.

## Dicas fixas para o Studio

- **Títulos de seção:** use **H2** (o H1 é o título do artigo). Depois do H2 pode vir H3.
- **Código:** use o bloco de código, com a linguagem escolhida, e não texto comum em fonte monoespaçada.
- **Resumo:** até 2 frases, é o que aparece nos cards e no RSS.
- **Descrição para buscadores:** até 160 caracteres.
- **Imagem de capa:** preencha sempre o texto alternativo.

## Agendamento

Está implementado (veja `DEPLOY.md`, "Publicação agendada"): coloque a data futura (até 08:00 de Brasília) no artigo e clique em **Publish**. O workflow roda todo dia às 08:00 de Brasília e só reconstrói o site se houver artigo novo, sem custo adicional. Para publicar na hora, use *Actions → Deploy → Run workflow*.
