---
name: blog-post
description: Planeja, pesquisa, escreve, revisa e prepara a publicação de um artigo do blog (Sanity + Angular) seguindo o cronograma de docs/PLANO-DE-POSTS.md. Use quando o usuário pedir "o próximo post", "post do dia", um post pelo tema/data, ou para conferir se um post já está no ar.
argument-hint: "[próximo | <data dd/mm> | <slug> | verificar <slug>]"
---

# Skill: postar no blog

Automatiza o ciclo **planejar → pesquisar → escrever → revisar → preparar rascunho → publicar (usuário) → verificar no ar**.
Tudo em pt-BR. Trabalhe só dentro de `D:\www\blog`.

## Regras que não mudam

- **Nunca** rode `git commit`, `git push`, nem `sanity dataset import`, nem publique no Sanity: o usuário executa. Você entrega a mensagem de commit e os comandos.
- **Nunca** peça ou aceite tokens/senhas no chat.
- **Não invente** fatos, versões, números, comandos ou resultados. Todo comando/versão vem de fonte oficial lida agora ou de teste que você rodou. O que não pôde ser testado deve ser dito no relatório.
- **Sem custo:** não proponha serviços pagos nem instalação de pacotes sem aprovação.
- **Categoria obrigatória**, uma só: **Carreira**, **Ferramentas**, **Desenvolvimento** ou **Design** (as quatro que existem no blog). Escolha pelo conteúdo:
  - *Desenvolvimento*: código, arquitetura, frameworks (.NET, Angular, mensageria, boas práticas).
  - *Ferramentas*: Docker, Claude Code, editores, CLI, produtividade e automação do dia a dia.
  - *Carreira*: aprendizado, vida profissional, mercado, hábitos.
  - *Design*: interface, acessibilidade visual, UX.
  Sempre explique ao usuário por que escolheu a categoria.
- Tags: reutilize as existentes quando fizer sentido (Acessibilidade, Angular, CSS, SEO, TypeScript); novas tags (ex.: Docker, .NET, RabbitMQ, Claude Code) são criadas pelo arquivo importado.

## 1. Planejar (qual post?)

1. Leia `docs/PLANO-DE-POSTS.md`. Sem argumento ou com `próximo`: pegue o primeiro post com situação diferente de "Publicado". Com data (`dd/mm`) ou slug: pegue esse.
2. Consulte `content/posts/` para ver se já existe rascunho do post (continue dele em vez de recomeçar).
3. Diga ao usuário o tema, a categoria proposta e a data de publicação, e siga (não peça confirmação para o que já está no plano).

## 2. Pesquisar

- Use **fontes oficiais** (lista abaixo, mais roadmap.sh para a trilha de temas). Para Claude Code, consulte a documentação oficial atual (o produto muda rápido) e, se disponível, o agente `claude-code-guide`.
- **Documentações oficiais de referência** (consulte as páginas relevantes ao tema, para deixar o post mais completo e correto, não só as da primeira busca):
  - Angular: https://angular.dev/
  - .NET e ASP.NET Core (pt-BR): https://learn.microsoft.com/pt-br/dotnet/
  - Docker: https://docs.docker.com/
  - Claude Code: https://code.claude.com/docs/en/overview
  - RabbitMQ: https://www.rabbitmq.com/docs
  Cite no fim do post as páginas específicas usadas (não só a página inicial).
- Anote cada link realmente lido. Datas e versões: confirme na fonte.
- Páginas do roadmap.sh só aparecem renderizadas no navegador do app (use o navegador embutido e leia o texto dos SVGs), não com leitor de página simples.

## 3. Escrever

Crie `content/posts/<slug>.md` (o slug sem acento, minúsculo, com hífens):

```markdown
---
title: Título (até 120 caracteres)
slug: slug-do-post
subtitle: Opcional
summary: Até 300 caracteres, 1 a 2 frases (aparece nos cards, na busca e no RSS).
category: Desenvolvimento
tags: [Docker, .NET]
publishedAt: 2026-12-02T10:00:00.000Z
metaTitle: Opcional, até 60 caracteres
metaDescription: Até 160 caracteres.
coverAlt: Texto alternativo da imagem de capa
---

## Primeira seção
Texto…
```

Formato aceito no corpo: `##`/`###`/`####` (nunca `#`), parágrafos, listas (`-` e `1.`), citação (`>`), **negrito**, *itálico*, `código`, links `[texto](https://…)`, blocos ` ```linguagem ` e vídeo `::video[Título](https://youtu.be/ID)`. **Tabelas não existem** no blog (use listas). Imagens no corpo **não** são importadas (o usuário as adiciona no Studio, com texto alternativo).

Orientações de texto:
- Comece respondendo "o que o leitor vai aprender/resolver"; estrutura: contexto → passo a passo → exemplo completo → erros comuns → próximos passos.
- Primeira pessoa, tom do autor (Leandro, desenvolvedor Fullstack: C#/.NET, Angular, PostgreSQL, Docker, RabbitMQ, DDD/CQRS). Só relate experiência pessoal se o usuário informou; **não invente casos**.
- Exemplos curtos, completos e executáveis, com a linguagem do bloco (`csharp`, `typescript`, `bash`, `powershell`, `json`, `yaml`, `html`, `css`, `sql`, `dockerfile`).
- Referências oficiais no fim ("Referências"), com os links lidos.
- `publishedAt`: **10:00 UTC (07:00 em Brasília)** do dia do cronograma. O deploy agendado roda às 08:00 de Brasília e só enxerga artigos até essa hora.

## 3b. Imagem de capa e texto alternativo (SEMPRE, em todo post)

Todo post sai com **imagem de capa** e **texto alternativo**; sem isso o Studio nem deixa publicar. Não deixe para o usuário descobrir.
1. Gere a capa: `node scripts/cover-server.mjs content/posts/<slug>.md`, abra o endereço mostrado no navegador do app (http://localhost:8803/) e confira o PNG salvo em `content/posts/<slug>.cover.png` (1600×900, cor do blog, título e categoria; é gerado localmente, sem custo e sem questão de licença). Olhe a imagem antes de entregar (título cabendo, sem corte).
2. O `coverAlt` do front matter deve **descrever a imagem que foi gerada** (cores, o que está escrito), não o assunto do post. Ex.: "Capa em azul marinho com o título do artigo ... e o rótulo Ferramentas".
3. Imagens dentro do texto (prints, diagramas) também precisam de texto alternativo; o usuário as envia no Studio: sugira-as e escreva o alt de cada uma.
4. Se o usuário preferir uma foto/print próprio, mantenha o alt coerente com a imagem escolhida e peça que ele o ajuste.

## 4. Revisar (obrigatório antes de entregar)

1. **Teste os exemplos** que o ambiente permitir (verifique com `dotnet --version`, `docker --version`, `node --version` o que existe; use a pasta temporária da sessão, nunca o repositório). O que não rodou fica marcado como "não testado" no relatório.
2. **Segunda leitura de fatos:** releia o texto contra as fontes; cada afirmação técnica deve ter lastro. Corrija ou remova o que não tiver.
3. Revise ortografia, clareza, títulos (H2 → H3, sem saltos) e se o resumo e a meta description condizem com o texto.
4. Gere e valide: `node scripts/post-to-ndjson.mjs content/posts/<slug>.md`. Ele valida limites, categoria, títulos, tags, código com linguagem e marcadores pendentes (TODO/FIXME/PREENCHER). Corrija até passar.

## 5. Entregar ao usuário

Responda com:
1. **Resumo:** tema, categoria (e por quê), tags, data/hora de publicação.
2. **O que foi pesquisado** (links) e **o que foi testado / não testado**.
3. **Pontos de atenção** (afirmações que dependem de versão, trechos que o usuário deve conferir).
4. **Ficha para o Studio** (copiável): título, slug, subtítulo, resumo, categoria, tags, meta title/description, **o arquivo da capa (caminho completo do `.cover.png`) e o texto alternativo da capa**, mais os alts de eventuais imagens no corpo.
5. **Comandos para o usuário executar** (PowerShell):
   ```powershell
   cd D:\www\blog\studio
   npx sanity dataset import ..\content\posts\<slug>.ndjson --dataset production --missing
   ```
   Depois, no Studio: abrir **Artigo → <título>**, enviar a **imagem de capa** (o `.cover.png`) e colar o **texto alternativo** da ficha, conferir tudo e clicar em **Publish**. Com data futura, o artigo aparece no deploy diário das 08:00 de Brasília; para sair na hora, *Actions → Deploy → Run workflow*.
   Avisos: o import cria um **rascunho**; reimportar o mesmo post com `--replace` apaga edições feitas no Studio (inclusive a capa). Para ajustes depois de editar no Studio, edite lá.
6. **Commit** (só do texto-fonte), com a mensagem pronta:
   ```powershell
   cd D:\www\blog
   git add content/posts/<slug>.md docs/PLANO-DE-POSTS.md
   git commit -m "Post: <título>" -m "<uma frase sobre o conteúdo>"
   git push
   ```
   (o `.ndjson` é gerado e fica fora do Git).
7. Atualize a coluna **Situação** do post em `docs/PLANO-DE-POSTS.md` para "Rascunho pronto".

## 6. Verificar no ar (`verificar <slug>`)

Depois que o usuário avisar que publicou e o deploy terminou:
1. Abra `https://blog.leandro-rangel.workers.dev/artigo/<slug>` (navegador do app): título, categoria, tags, capa, código com destaque e links.
2. Confira `/rss.xml` e `/sitemap.xml` (o artigo deve estar nos dois) e a home/`/artigos`.
3. Rode a auditoria de acessibilidade do navegador se for relevante e confira o console sem erros.
4. Reporte o resultado e atualize a **Situação** para "Publicado" no plano (o usuário faz o commit).

## Se algo falhar

- *Import "already exists":* o rascunho já foi importado; edite no Studio ou use `--replace` (perde edições).
- *Publish bloqueado no Studio:* falta a imagem de capa (e o texto alternativo) ou a categoria.
- *Artigo não aparece no site:* data de publicação no futuro (aguarde o deploy das 08:00 ou rode *Run workflow*), ou o deploy ainda está rodando/falhou (aba Actions).
