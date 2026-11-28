# Configuração do CMS (Sanity)

Este guia leva você do zero até a primeira publicação no blog, **sem custo** (plano Free do Sanity). Tudo que você edita no dia a dia (artigos, imagens, categorias, tags) é feito no **Sanity Studio**, sem tocar no código Angular.

> As telas e nomes de botões do site do Sanity podem mudar com o tempo. Se algo estiver diferente, siga o nome mais parecido ou consulte a [documentação oficial](https://www.sanity.io/docs).

## Visão geral

```
Você ──► Sanity Studio (login Sanity) ──► Sanity (conteúdo + imagens)
                                                │ leitura pública, somente publicados
Visitante ──► Blog Angular ─────────────────────┘
```

| Peça | Onde fica | Quem acessa |
|---|---|---|
| Studio (editor) | `studio/` (publicado em `seu-blog.sanity.studio`) | Só quem você convidar (login obrigatório) |
| Blog (Angular) | raiz do projeto | Público (só lê artigos publicados) |
| Dados e imagens | Nuvem do Sanity (gratuito) | — |

O blog **não usa nenhum token**: ele lê um dataset público pela API CDN, pedindo apenas conteúdo publicado. Criar, editar e excluir exige login no Studio.

## Pré-requisitos

- Node.js 22 ou superior e npm (`node -v`).
- Uma conta de e-mail, Google ou GitHub para o Sanity.

## 1. Criar a conta

1. Acesse <https://www.sanity.io> e clique em entrar/criar conta.
2. Entre com Google, GitHub ou e-mail.
3. Se o site pedir para criar um projeto pelo assistente, você pode pular: criaremos manualmente no passo 2.

## 2. Criar o projeto e o dataset

1. Abra <https://www.sanity.io/manage>.
2. Clique em **Create new project** e dê um nome (ex.: `meu-blog`).
3. Dataset: **`production`**, visibilidade **Public** (no plano Free só existem datasets públicos; rascunhos continuam privados, ver [Segurança](#segurança)).
4. Anote o **Project ID** (código curto de letras e números exibido no painel do projeto). Ele é público, não é segredo.

## 3. Configurar o ambiente local

Na raiz do blog (`D:\www\blog`):

```powershell
Copy-Item .env.example .env
Copy-Item studio\.env.example studio\.env
```

Edite os dois arquivos:

`.env` (usado pelo Angular no build):
```
SANITY_PROJECT_ID=seu_project_id
SANITY_DATASET=production
```

`studio/.env` (usado pelo Studio):
```
SANITY_STUDIO_PROJECT_ID=seu_project_id
SANITY_STUDIO_DATASET=production
```

Adicione também, no `.env` da raiz, o endereço do Studio (usado pelos botões do painel `/admin`):
```
SANITY_STUDIO_URL=http://localhost:3333
```
Depois do passo 13 (deploy do Studio), troque pelo endereço publicado, ex.: `https://meu-blog.sanity.studio`.

Esses arquivos estão no `.gitignore`. Se `SANITY_PROJECT_ID` ficar vazio, o blog entra em **modo demonstração** (dados de exemplo, com um aviso no topo da página).

## 4. Rodar o Studio

```powershell
cd studio
npm install
npm run dev
```

Abra <http://localhost:3333> e faça login com a mesma conta do Sanity. O Studio já vem com os tipos **Artigo, Autor, Categoria e Tag** (definidos em `studio/schemaTypes/`).

> A CLI do Sanity pode exibir um aviso de telemetria. Para desativar: `npx sanity telemetry disable`.

Se aparecer erro de CORS ao abrir o Studio, vá em <https://www.sanity.io/manage> → seu projeto → **API** → **CORS origins**, adicione `http://localhost:3333` e marque **Allow credentials**.

## 5. Autenticação e controle de acesso

- O Studio exige login. Quem não for membro do projeto não consegue editar nada.
- Para convidar alguém: painel do projeto → **Members** → convidar por e-mail e escolher o papel. O plano Free permite até 20 usuários com 2 papéis (confira os limites atuais em <https://www.sanity.io/pricing>).
- A API de **escrita** exige token. O blog não precisa de token e nunca deve receber um. Se um dia precisar de um token (ex.: importar dados por script), crie em **API → Tokens**, guarde só em `.env` como `SANITY_API_TOKEN` e **nunca** o coloque em código do Angular.

## 6. Importar categorias e tags iniciais (opcional)

O arquivo `studio/seed/categorias-e-tags.ndjson` contém 4 categorias e 5 tags de exemplo. Para importá-las:

```powershell
cd studio
npx sanity login
npx sanity dataset import seed/categorias-e-tags.ndjson production
```

Você pode editar, apagar ou criar outras direto no Studio. Para cadastrar manualmente:

- **Categorias**: Studio → **Categoria** → **+** → preencha Nome, gere o Slug (botão *Generate*) e a Descrição → **Publish**.
- **Tags**: Studio → **Tag** → **+** → Nome e Slug → **Publish**.

Cada artigo tem **uma categoria** e **várias tags**.

## 7. Cadastrar o autor

Studio → **Autor** → **+** → Nome, Slug e Biografia (foto opcional) → **Publish**.

## 8. Campos de um artigo

| Campo no Studio | Uso | Obrigatório |
|---|---|---|
| Título | H1 e cards | Sim (até 120) |
| Slug | URL: `/artigo/<slug>` | Sim |
| Subtítulo | Abaixo do título | Não |
| Resumo | Cards, busca e SEO | Sim (até 300) |
| Imagem de capa + texto alternativo | Capa do card e do artigo | Sim |
| Conteúdo | Corpo do artigo (editor de blocos) | Sim |
| Galeria de imagens | Imagens extras do artigo | Não |
| Autor, Categoria, Tags | Organização | Autor e categoria: sim |
| Data de publicação | Quando o artigo aparece | Sim |
| Artigo em destaque | Aparece no topo da home | Não |
| Meta title, Meta description, URL canônica | SEO | Não |

O editor de conteúdo oferece: parágrafo, títulos H2/H3/H4, citação, listas (com marcadores e numeradas), negrito, itálico, sublinhado, tachado, código inline, links, **imagens com legenda e texto alternativo obrigatório**, blocos de código, vídeo do YouTube e separador.

### Status: rascunho, publicado e agendado

O Sanity já tem rascunho e publicação nativos, então não criamos um campo "status" duplicado:

| Situação | Como fazer | Aparece no blog? |
|---|---|---|
| **Rascunho** | Edite e **não** clique em Publish | Não |
| **Publicado** | Clique em **Publish** (com Data de publicação ≤ agora) | Sim |
| **Agendado** | **Publish** com Data de publicação **no futuro** | Só a partir dessa data* |
| **Despublicado** | Menu do documento → **Unpublish** | Não |

\* O blog filtra por data. Como o site é gerado antecipadamente (prerender), o artigo agendado aparece após o próximo deploy depois da data. A atualização automática por webhook será configurada na Etapa 9.

### Campos que não ficam no CMS

- **Tempo de leitura**: calculado automaticamente a partir do texto (200 palavras por minuto).
- **Datas de criação e atualização**: preenchidas pelo próprio Sanity.
- **Visualizações**: serão contadas por um serviço próprio na Etapa 7 (o Sanity não é adequado para contadores). Até lá o blog não exibe número de visualizações para conteúdo vindo do CMS.

## 9. Armazenamento de imagens

Não é preciso configurar nada: imagens enviadas no Studio ficam no armazenamento do Sanity e são entregues por CDN. O plano Free tem limite de armazenamento e tráfego (veja a página de preços). Dica: envie imagens já otimizadas (até ~2000 px de largura).

## 10. Conectar o blog ao CMS

1. Com `.env` preenchido (passo 3), na raiz:

```powershell
npm install
npm start
```

2. O comando gera `src/environments/cms.config.ts` a partir do `.env` (arquivo gerado e ignorado pelo Git) e o blog passa a ler do Sanity. O aviso "Modo demonstração" some.

Como funciona: `scripts/set-env.mjs` lê `SANITY_PROJECT_ID` e `SANITY_DATASET`; `data-source.ts` escolhe entre o CMS e os dados de exemplo; `sanity.client.ts` consulta a API CDN pública; `sanity.queries.ts` contém as consultas GROQ; `sanity-content.mapper.ts` converte o conteúdo (Portable Text) em componentes, sem HTML bruto.

## 11. Primeira publicação

1. No Studio, crie (ou importe) uma **Categoria** e um **Autor**.
2. **Artigo** → **+**: preencha título, slug, resumo, capa (com texto alternativo), conteúdo, autor, categoria e data.
3. Clique em **Publish**.
4. No blog, reinicie `npm start` (ou recarregue a página) e abra a home: o artigo aparece em "Em destaque" (se marcado) ou em "Publicações recentes".
5. Abra o artigo e confira capa, sumário, imagens e tempo de leitura.

## 12. Testar a integração

Checklist:

- [ ] A faixa "Modo demonstração" **não** aparece.
- [ ] O artigo publicado aparece na home e em `/artigos`.
- [ ] Um artigo em **rascunho** não aparece.
- [ ] Um artigo com data futura não aparece.
- [ ] Filtros por categoria e tag funcionam, e a pesquisa encontra palavras do título e do corpo.
- [ ] Console do navegador (F12) sem erros.
- [ ] `npm run build` conclui e lista a página do artigo em "Prerendered".

Teste manual da API (substitua `PROJECT_ID`):

```powershell
curl "https://PROJECT_ID.apicdn.sanity.io/v2025-01-01/data/query/production?query=count(*[_type==%22post%22])&perspective=published"
```

## 13. Publicar o Studio (opcional, gratuito)

```powershell
cd studio
npx sanity deploy
```

Escolha um nome de host (ex.: `meu-blog`) e o Studio ficará em `https://meu-blog.sanity.studio`, acessível só com login.

## 14. Fluxo editorial (dia a dia)

Tudo é feito no **Studio** (com seu login). O painel `/admin` do blog é só um resumo com atalhos.

| Quero… | Como |
|---|---|
| **Escrever um artigo** | Studio → **Artigo** → **+** (ou botão **Novo artigo** no `/admin`). Cada alteração é salva automaticamente como **rascunho**. |
| **Salvar rascunho** | Basta editar: não clique em Publish. O rascunho não aparece no blog. |
| **Pré-visualizar** | No artigo, abra a aba **Prévia** (ao lado de *Conteúdo*). Mostra o rascunho atual, com formatação aproximada do blog, avisando se faltar texto alternativo. |
| **Publicar** | **Publish** (data de publicação ≤ agora). |
| **Agendar** | Defina a **Data de publicação** no futuro e clique em **Publish**. Aparece no site a partir dessa data (após o próximo deploy; veja a nota do passo 8). |
| **Despublicar** | Menu `⋯` do documento → **Unpublish**. Vira rascunho. |
| **Excluir** | Menu `⋯` → **Delete**. O Studio pede confirmação. |
| **Editar um já publicado** | Edite e clique em **Publish** de novo para aplicar as mudanças. |

### Imagens

- Em qualquer campo de imagem (capa, galeria ou dentro do conteúdo), clique para **enviar** um arquivo ou **selecionar** uma imagem já enviada (biblioteca de mídia do Studio).
- O texto alternativo é **obrigatório**. A legenda é opcional.
- Use o recorte de foco (*hotspot*) para escolher a região principal da imagem.

### Painel `/admin` do blog

Lista artigos publicados e agendados, com filtros e busca, e links **Editar** e **Novo artigo** que abrem o Studio. Detalhes:

- Os links usam endereços do tipo `…/intent/edit/id=…;type=post/` do Studio. Se algum não abrir direto no artigo, use o Studio normalmente (e me avise para ajustar).
- Rascunhos **não aparecem** no painel: só existem no Studio.
- O painel usa apenas dados públicos. O login é o do Studio, então não existe senha própria no Angular.
- A página tem `noindex` e é carregada só no navegador (não é gerada no build).

## Segurança

- O dataset é público para **leitura** do que está publicado. Não coloque nada confidencial em artigos publicados.
- Rascunhos não são entregues pela API pública, e o blog ainda pede explicitamente `perspective=published`.
- **Artigos agendados são públicos na API**: o blog só os esconde pela data. Quem consultar a API diretamente consegue ler o conteúdo antes da data. Para conteúdo realmente confidencial, deixe como rascunho até a hora de publicar.
- Escrita exige login no Studio ou token. Nunca coloque tokens no Angular nem no Git.
- Links no conteúdo só são aceitos com `http`, `https`, `mailto` ou caminho interno. Vídeos só do YouTube, e tipos de bloco desconhecidos são ignorados.

## Problemas comuns

| Sintoma | Causa provável |
|---|---|
| "Modo demonstração" continua | `.env` sem `SANITY_PROJECT_ID`, ou o servidor não foi reiniciado |
| Lista vazia | Nada publicado, ou data de publicação no futuro |
| `npm run build` falha ao buscar artigos | Sem internet, Project ID errado ou dataset privado |
| Imagem do artigo não aparece | Capa sem imagem enviada ou sem texto alternativo (campo obrigatório) |
| Studio pede login em loop | Tente outro navegador ou adicione a origem em CORS (passo 4) |
| Artigo publicado não aparece no site já hospedado | O site é gerado no build: faça novo deploy (automatizado na Etapa 9) |

## Limitações conhecidas

- Tabelas e alinhamento de texto não existem no editor: o editor padrão do Sanity não os oferece, e o blog ainda não os renderiza. Podemos adicionar depois (exige plugin e componente novo).
- A prévia fica no Studio, sem a página real do blog. Um preview idêntico ao site exigiria token de rascunho em um servidor, o que não cabe no plano 100% gratuito e estático.
- Blocos de código ainda sem cores (destaque de sintaxe na Etapa 7).
- "Mais lidos" e ordenar por popularidade dependem do contador da Etapa 7.
- A pesquisa usa o operador `match` do Sanity (busca por prefixo de palavras, sem correspondência aproximada). Não confirmei se ele ignora acentos, então teste com palavras acentuadas no seu conteúdo.

## Páginas institucionais (Sobre, Contato e Privacidade)

Os links do menu e do rodapé apontam para `/sobre`, `/contato` e `/privacidade`. O conteúdo de cada uma é um documento **Página** no Studio, editado como um artigo (sem mexer no código).

### Importar os rascunhos prontos

O arquivo `studio/seed/paginas-rascunho.ndjson` traz um texto-base das três páginas. Elas entram como **rascunho**: não aparecem no site até você revisar e publicar.

```powershell
cd studio
npx sanity dataset import seed/paginas-rascunho.ndjson --dataset production
```

Depois, no Studio, abra **Página**, e em cada uma:

1. Substitua os trechos marcados com **[PREENCHER ...]** pelos seus dados (apresentação, contato, responsável pelo site) e apague os avisos.
2. Revise o texto. A página de **Privacidade** descreve o que o site faz hoje (contador de visualizações, Cloudflare, Sanity, Google Fonts e YouTube), mas é um **ponto de partida, não um parecer jurídico**: confira se continua verdadeira quando você mudar algo no site.
3. Clique em **Publish**.

O `slug` deve ser exatamente `sobre`, `contato` ou `privacidade`. Depois de publicar, o webhook dispara um novo deploy e a página entra no site e no `sitemap.xml`. Enquanto a página não estiver publicada, o endereço mostra "Página não encontrada" (com `noindex`) e fica fora do sitemap.

