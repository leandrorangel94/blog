# Plano de posts — semana de 29/11 a 05/12/2026

Um post por dia. Os temas vêm dos roadmaps do roadmap.sh (ASP.NET Core, Angular, Docker e Vibe Coding) e da experiência prática com o Claude Code. A lista de tópicos de cada roadmap foi lida na página renderizada em 28/11/2026.

## Calendário

| Dia | Tema | Série | Base no roadmap | Categoria | Situação |
|---|---|---|---|---|---|
| Dom 29/11 | Claude Code para desenvolvedores: primeiros passos e o `CLAUDE.md` | Claude Code | Vibe Coding: "Keep context document up to date" | Ferramentas | A fazer |
| Seg 30/11 | ASP.NET Core: Minimal APIs ou Controllers? | .NET | ASP.NET Core Basics: Minimal APIs, MVC, REST | Desenvolvimento | A fazer |
| Ter 01/12 | Angular: Signals e o novo control flow (`@if`, `@for`, `@defer`) | Angular | Templates: Control Flow; Signals | Desenvolvimento | A fazer |
| Qua 02/12 | Docker: do Dockerfile ao Compose, com cache de camadas | Docker | Building Container Images; docker compose | Ferramentas | A fazer |
| Qui 03/12 | Vibe coding com responsabilidade: planejar, revisar, testar e versionar | IA | Vibe Coding: Plan, Testing, Version Control, Security | Ferramentas | A fazer |
| Sex 04/12 | RabbitMQ com .NET: filas, exchanges e confirmação de mensagem | .NET | Message Brokers: RabbitMQ | Desenvolvimento | A fazer |
| Sáb 05/12 | Claude Code no dia a dia: comandos, subagentes e permissões | Claude Code | Vibe Coding: Context; Claude Code Roadmap | Ferramentas | A fazer |

Ideias reserva: Entity Framework Core (migrations e carregamento lazy/eager), injeção de dependência e ciclos de vida (Scoped, Transient, Singleton), Angular Reactive Forms tipados, Angular SSR e hidratação, Docker: segurança de imagens, testes de integração com Testcontainers, spec-driven development.

Categorias do blog: **Carreira**, **Ferramentas**, **Desenvolvimento** e **Design**. Cada post leva uma só; a skill explica a escolha a cada entrega.

## Como cada post será entregue (skill `blog-post`)

O fluxo está automatizado na skill `.claude/skills/blog-post/SKILL.md`. Peça "próximo post" (ou a data/slug) e ela planeja, pesquisa, escreve em `content/posts/<slug>.md`, revisa, valida e gera o rascunho para importar no Sanity (`scripts/post-to-ndjson.mjs`). Quem executa commits, importação e **Publish** é você; depois ela confere o post no ar.

Cada entrega traz:

1. Pesquisa em fontes oficiais (documentação da Microsoft, do Angular, do Docker, do RabbitMQ e da Anthropic), com os links usados.
2. Rascunho em pt-BR, com exemplos de código.
3. Conferência técnica: o que foi testado no ambiente e o que **não** foi (nunca afirmo que rodou algo que não rodei).
4. Ficha para o Sanity Studio: título, slug, resumo, categoria, tags, descrição para buscadores, texto alternativo da capa, data e dicas de formatação.

## Dicas fixas para o Studio

- **Títulos de seção:** use **H2** (o H1 é o título do artigo). Depois do H2 pode vir H3.
- **Código:** use o bloco de código, com a linguagem escolhida, e não texto comum em fonte monoespaçada.
- **Resumo:** até 2 frases, é o que aparece nos cards e no RSS.
- **Descrição para buscadores:** até 160 caracteres.
- **Imagem de capa:** preencha sempre o texto alternativo.
- **Data de publicação:** o site só mostra artigos cuja data já passou, e só se atualiza em um deploy (veja "Agendamento" abaixo).

## Agendamento

Está implementado (veja `DEPLOY.md`, "Publicação agendada"): coloque a data futura (até 08:00 de Brasília) no artigo e clique em **Publish**. O workflow roda todo dia às 08:00 de Brasília e só reconstrói o site se houver artigo novo, sem custo adicional. Para publicar na hora, use *Actions → Deploy → Run workflow*.
