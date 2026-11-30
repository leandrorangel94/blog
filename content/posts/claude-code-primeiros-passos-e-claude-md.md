---
title: Claude Code para desenvolvedores: primeiros passos e o CLAUDE.md
slug: claude-code-primeiros-passos-e-claude-md
subtitle: Instalação, primeira sessão, permissões e como dar contexto fixo ao projeto
summary: Como instalar o Claude Code, fazer a primeira sessão no seu projeto, entender as permissões e usar o CLAUDE.md para que ele conheça as regras do seu código em toda conversa.
category: Ferramentas
tags: [Claude Code, IA, Produtividade]
publishedAt: 2026-11-29T10:00:00.000Z
metaTitle: Claude Code: primeiros passos e CLAUDE.md
metaDescription: Instale o Claude Code, faça a primeira sessão, entenda as permissões e use o CLAUDE.md para dar contexto fixo ao seu projeto.
coverAlt: Capa em azul marinho com o título do artigo, Claude Code para desenvolvedores: primeiros passos e o CLAUDE.md, e o rótulo Ferramentas
---

O Claude Code é uma ferramenta de programação com IA que lê o código do seu projeto, edita arquivos, executa comandos e se integra às ferramentas que você já usa. Segundo a documentação oficial, ele roda no terminal, em IDEs (VS Code e JetBrains), no aplicativo desktop e no navegador, e todos usam o mesmo motor: o `CLAUDE.md`, as configurações e os servidores MCP valem em qualquer um deles.

Estou aprendendo a usá-lo e já o uso no trabalho. Este post reúne o que eu faria no primeiro dia: instalar, abrir uma sessão, entender quando ele pede permissão e, principalmente, configurar o `CLAUDE.md`, que é o que mais muda a qualidade das respostas.

## O que você precisa antes de começar

Para usar o Claude Code é preciso uma assinatura Claude (Pro, Max, Ultra, Team ou Enterprise), uma conta do Claude Console ou um provedor de nuvem compatível. No Windows, a documentação recomenda instalar o Git for Windows: com ele o Claude Code usa a ferramenta Bash, e sem ele usa o PowerShell.

## Instalação

A instalação nativa é a recomendada e se atualiza sozinha em segundo plano. Escolha o comando do seu sistema.

macOS, Linux e WSL:

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

Windows, no PowerShell:

```powershell
irm https://claude.ai/install.ps1 | iex
```

Windows, no CMD:

```text
curl -fsSL https://claude.ai/install.cmd -o install.cmd && install.cmd && del install.cmd
```

Também há instalação por Homebrew (`brew install --cask claude-code`) e por WinGet (`winget install Anthropic.ClaudeCode`). Esses dois não se atualizam sozinhos: use `brew upgrade claude-code` ou `winget upgrade Anthropic.ClaudeCode`.

Abra um terminal novo e confira a instalação:

```bash
claude --version
```

Um erro comum no Windows é rodar o comando do PowerShell no CMD, ou o contrário. Se aparecer `The token '&&' is not a valid statement separator`, você executou o comando do CMD no PowerShell. Se aparecer `'irm' is not recognized`, foi o inverso.

## A primeira sessão

Entre na pasta do seu projeto e inicie o Claude Code:

```bash
cd caminho/do/seu/projeto
claude
```

Na primeira vez ele pede login e abre o navegador para você autenticar. Depois disso a sessão mostra a versão, o modelo atual e o diretório de trabalho. Comece com perguntas, para ele conhecer o projeto e para você avaliar as respostas:

```text
o que este projeto faz?
explique a estrutura de pastas
```

Ele lê os arquivos conforme precisa. Só depois peça uma alteração pequena, por exemplo "adicione uma função de exemplo no arquivo principal". Quando ele propuser a mudança, você aprova ou recusa.

Ele também entende tarefas de Git em linguagem natural, como "quais arquivos eu alterei?" ou "faça o commit das mudanças com uma mensagem descritiva". Mesmo assim, confira o que foi proposto antes de aprovar.

Alguns atalhos úteis desde o começo:

- digite `/` para ver os comandos disponíveis;
- `Tab` completa e a seta para cima mostra o histórico;
- `Shift+Tab` troca o modo de permissão da sessão.

## Permissões: o que ele pede para confirmar

No modo padrão, a leitura de arquivos dentro do diretório de trabalho não pede aprovação. Já a edição de arquivos, a maioria dos comandos de shell (exceto um conjunto de comandos somente de leitura) e a busca na web pedem a sua confirmação.

Ao pedir, ele mostra o que vai fazer e oferece as opções: aprovar, aprovar e não perguntar de novo para aquele caso, ou recusar. As regras ficam em três categorias, `allow`, `ask` e `deny`, e você as gerencia com o comando `/permissions`.

Há ainda modos de permissão que mudam esse comportamento, e o modo atual aparece na barra de status. A documentação informa que, em versões recentes, o modo automático (`auto`), em que um classificador revisa as ações antes de executá-las, é o modo inicial das sessões de terminal e do VS Code. Por isso, confira em qual modo a sua sessão começou e use `Shift+Tab` para alternar. Os que mais interessam no começo:

- **padrão:** pergunta antes da maioria das edições e comandos. É o melhor ponto de partida em código que você ainda não conhece.
- **aceitar edições** (`acceptEdits`): aceita sozinho as edições de arquivos e comandos comuns de arquivo dentro do diretório de trabalho.
- **planejamento** (`plan`): ele lê e explora, mas não edita o código-fonte. Escreve um plano e só altera algo depois que você aprovar. Você entra nele com `Shift+Tab` ou começando o pedido com `/plan`.

Existe também um modo que pula todas as confirmações (`bypassPermissions`). A documentação recomenda usá-lo apenas em contêineres ou máquinas virtuais isoladas, então deixe-o de lado no começo.

## O CLAUDE.md: contexto que vale em toda sessão

Cada sessão começa com o contexto limpo. O `CLAUDE.md` é um arquivo Markdown com instruções que o Claude Code lê no início de toda sessão. É o lugar certo para o que você não quer repetir: como rodar os testes, convenções de código, estrutura do projeto e regras do tipo "sempre faça X".

A documentação sugere adicionar uma instrução quando ele erra a mesma coisa duas vezes, quando um code review aponta um problema ou quando você percebe que está repetindo a mesma correção.

### Onde ele fica

Há arquivos em escopos diferentes, que são carregados juntos, do mais amplo ao mais específico:

- **Usuário:** `~/.claude/CLAUDE.md`, vale para todos os seus projetos.
- **Projeto:** `./CLAUDE.md` ou `./.claude/CLAUDE.md`, compartilhado com o time pelo controle de versão.
- **Local:** `./CLAUDE.local.md`, pessoal e específico do projeto. Coloque-o no `.gitignore`.
- **Organização:** um arquivo de política gerenciada, instalado em um caminho do sistema, para todos os usuários de uma empresa.

Os arquivos do diretório de trabalho e de todos os diretórios acima dele são carregados no início da sessão. Eles são somados, não sobrescritos. Arquivos `CLAUDE.md` de subpastas são carregados quando o Claude lê ou edita arquivos daquela subpasta.

### Gerando o primeiro

O jeito mais rápido é o comando `/init`. Ele analisa o projeto e cria um `CLAUDE.md` inicial com comandos de build, de teste e convenções que encontrar. Se o arquivo já existir, ele sugere melhorias em vez de sobrescrever. Revise o resultado e ajuste.

Um exemplo de conteúdo, para um projeto Angular fictício:

```markdown
# Projeto Loja

## Comandos
- Instalar: `npm ci`
- Servidor local: `npm start`
- Testes: `npm test -- --watch=false`
- Lint: `npx ng lint`

## Convenções
- Componentes standalone, com Signals; sem `any`.
- Estilos com SCSS e nomes no padrão BEM.
- Textos da interface em português do Brasil.

## Regras
- Rode os testes antes de dizer que terminou.
- Nunca grave senhas ou tokens no código; use variáveis de ambiente.
```

### Boas práticas

- **Seja específico e verificável.** "Use indentação de 2 espaços" funciona melhor que "formate o código direito". "Rode `npm test` antes de commitar" funciona melhor que "teste suas mudanças".
- **Mantenha curto.** A documentação mira em menos de 200 linhas por arquivo: arquivos longos gastam mais contexto e reduzem a aderência às instruções.
- **Use cabeçalhos e listas** para organizar.
- **Revise de tempos em tempos** e remova instruções antigas ou que se contradizem.
- **Importe outros arquivos** com `@`, por exemplo `@README` ou `@package.json`, para apontar a documentação que já existe. Os caminhos relativos valem a partir do arquivo que contém o import.

Para conferir o que foi carregado, use `/context`. Para abrir e editar os arquivos de memória, use `/memory`.

### Um limite importante

O `CLAUDE.md` é contexto, não uma configuração imposta: ele orienta o Claude Code, mas não o obriga a nada. Se você precisa **garantir** que uma ação seja bloqueada, use regras de permissão (`deny`) ou hooks, e não apenas uma frase no `CLAUDE.md`.

## Comandos para o primeiro dia

Todos os comandos abaixo são da documentação oficial:

- `/help`: mostra a ajuda e os comandos disponíveis.
- `/init`: cria um `CLAUDE.md` inicial do projeto.
- `/memory`: edita os arquivos `CLAUDE.md` e a memória automática.
- `/clear`: inicia uma conversa nova, com o contexto vazio.
- `/compact`: resume a conversa para liberar contexto.
- `/context`: mostra como o contexto está sendo usado.
- `/model`: troca o modelo e o salva como padrão.
- `/permissions`: gerencia as regras `allow`, `ask` e `deny`.
- `/plan`: entra no modo de planejamento.
- `/diff`: revisa as alterações do diretório de trabalho.
- `/resume`: retoma uma conversa anterior.
- `/rewind`: volta o código e a conversa a um ponto anterior.
- `/doctor`: diagnostica a instalação e problemas de configuração.

Fora da sessão interativa, `claude -p "pergunta"` responde uma vez e sai, e `claude -c` continua a conversa mais recente da pasta.

## Erros comuns de quem está começando

- **Pedir muita coisa de uma vez.** Divida a tarefa em passos e revise cada um.
- **Aprovar sem ler.** Ele é rápido, mas o código é seu: leia a proposta antes de aceitar.
- **Esquecer o contexto.** Se você repete a mesma instrução em toda conversa, ela pertence ao `CLAUDE.md`.
- **Manter uma conversa gigante para assuntos diferentes.** Para uma tarefa nova e sem relação, use `/clear` e comece limpo.
- **Tratar o `CLAUDE.md` como garantia.** Para bloquear algo de verdade, use permissões.

## Próximos passos

Com a instalação, as permissões e o `CLAUDE.md` no lugar, o resto vem com prática. Nos próximos posts desta série vou falar de comandos, subagentes e permissões no dia a dia, e de como automatizar tarefas repetidas.

## Referências

- [Visão geral do Claude Code](https://code.claude.com/docs/en/overview)
- [Início rápido](https://code.claude.com/docs/en/quickstart)
- [Memória e CLAUDE.md](https://code.claude.com/docs/en/memory)
- [Permissões](https://code.claude.com/docs/en/permissions)
- [Modos de permissão](https://code.claude.com/docs/en/permission-modes)
- [Comandos](https://code.claude.com/docs/en/commands)
