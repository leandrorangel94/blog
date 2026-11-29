# Segurança, acessibilidade e performance (Etapa 8)

Resultado da auditoria feita nesta etapa, com o que foi corrigido, como conferir e o que ficou como limitação.

## Segurança

### O que o código já garante
- **Sem HTML bruto:** o conteúdo do CMS é JSON estruturado e vira componentes Angular. Não há `innerHTML`; o único `bypassSecurityTrust*` é a URL do vídeo, que só é montada com ID de YouTube validado (`^[A-Za-z0-9_-]{11}$`) em `youtube-nocookie.com`.
- **Links do conteúdo** (`isSafeHref`): só `http(s)`, `mailto` e caminhos internos. Esquemas como `javascript:`/`data:` e caminhos `//x` ou `/\x` (que os navegadores tratam como outro domínio) não viram link. **Corrigido nesta etapa:** `/\evil.com` era aceito.
- **Links externos** abrem com `rel="noopener noreferrer"`.
- **Segredos:** nenhum segredo no código. `.env`, `studio/.env`, `worker/wrangler.jsonc`, `.dev.vars` e `.wrangler/` estão no `.gitignore`. O sal do contador (`VIEWS_SALT`) só existe como *secret* do Worker.
- **Dependências do site:** `npm audit --omit=dev` = 0 vulnerabilidades.

### Cabeçalhos HTTP e CSP
O build gera `dist/blog/browser/_headers` (Cloudflare Workers Assets/Pages aplicam esse arquivo) com:

| Cabeçalho | Valor/efeito |
|---|---|
| `Content-Security-Policy` | `script-src 'self'` + **hash SHA-256 de cada script inline** (sem `unsafe-inline` nem `unsafe-eval` em scripts); `object-src 'none'`; `base-uri 'self'`; `frame-ancestors 'none'`; imagens só de `self`, `data:` e `cdn.sanity.io`; `connect-src` só `self`, `*.apicdn.sanity.io` e a API do contador (se for outro domínio); frames só `youtube-nocookie.com`; fontes só de `self` (hospedadas no site) |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | câmera, microfone, geolocalização, pagamento e USB desativados |
| `Cross-Origin-Opener-Policy` | `same-origin` |
| `Strict-Transport-Security` | 1 ano (só vale em HTTPS) |

Os hashes são calculados no `postbuild` (`scripts/security-headers.mjs`) a partir do HTML prerenderizado, então acompanham qualquer mudança nos scripts inline do Angular.

Conferido no navegador: página servida com esses cabeçalhos hidrata normalmente, os estilos carregam e **não há violações de CSP**; um `eval` de teste foi bloqueado, o que confirma que a política está ativa.

Limitações:
- `style-src` mantém `'unsafe-inline'`, porque o Angular injeta os estilos dos componentes em tempo de execução. Isso é o padrão do framework; o risco é menor que em scripts.
- Se `VIEWS_API_URL` for um domínio diferente do site, ele precisa estar definido **no momento do build** para entrar no `connect-src` (com `/api` na mesma origem não é necessário).
- O `_headers` não vale no servidor Node (`npm run serve:ssr:blog`), só na hospedagem Cloudflare. A configuração do deploy fica na Etapa 9.
- `angular.json` mantém `security.allowedHosts: []`. Se for usado o servidor SSR em produção, o domínio precisa ser listado ali (Etapa 9).

### Dependências do Studio (`studio/`)
`npm audit` aponta 18 avisos (2 altos) em pacotes de **ferramentas da CLI do Sanity** (`js-yaml`, `smol-toml`, `minimatch`…), que só rodam na máquina de quem edita e não vão para o site público. Não há correção sem trocar de versão major do `sanity`; o aviso fica aceito e deve ser reavaliado ao atualizar o Sanity. Reconfira com `cd studio; npm audit`.

## Acessibilidade

Auditoria feita no navegador com verificações próprias (o `axe-core` não foi instalado nesta etapa), em `/`, `/artigos`, `/artigo/:slug`, `/categorias`, `/tags`, 404 e `/admin`, nos temas claro e escuro e em 375 px de largura:

| Verificação | Resultado |
|---|---|
| Idioma, `<title>` por página, 1 `h1`, landmarks (`header`, `nav` rotulados, `main`, `footer`) | OK |
| Contraste de texto (WCAG AA, calculado) | OK nos dois temas (destaque azul marinho: ≈ 9,9:1 no claro e ≈ 9:1 no escuro) |
| Contraste de componentes (WCAG 1.4.11): anel de foco e limite de campos, seletor e botão de compartilhar | OK (≥ 3:1) com o token `--blog-border-strong`; as bordas claras (`--blog-border`) ficam só para divisórias decorativas |
| Estados `:hover` das folhas de estilo e menu de tema (Material) | OK |
| Links dentro de texto corrido distinguíveis | OK |
| Contraste dos tokens (teste automático `scripts/contrast.spec.mjs`) | falha se uma cor de `_tokens.scss` perder o mínimo, nos dois temas |
| Imagens com `alt`; botões, links e campos com nome acessível | OK |
| `id`s duplicados, `tabindex` positivo, `target=_blank` sem `noopener` | nenhum |
| Link "Pular para o conteúdo" e `prefers-reduced-motion` | OK |
| Rolagem horizontal em 375 px | nenhuma |

Corrigido nesta etapa:
- **Feed (`/artigos`)** pulava de `h1` para `h3` nos cards. O `PostCard` ganhou `headingLevel` (padrão 3, o feed usa 2).
- **Links de categoria** nos cards tinham 21 px de altura (WCAG 2.2 pede 24 px). Agora têm 24 px.

Limitações: não foi feita auditoria com leitor de tela real, nem rodado o Lighthouse/axe. Recomendo repetir com o axe DevTools no site publicado.

## Performance

| Item | Antes | Depois |
|---|---|---|
| Fonte de ícones (Material Symbols) | ≈ 975 kB (família inteira) | **≈ 5 kB** (só os 11 ícones usados) |
| JS inicial (Angular + Material) | 541 kB (140 kB transferidos) | igual |
| Limite de erro do bundle inicial | 1 MB | **750 kB** (aviso em 600 kB) |

- Fontes e ícones são hospedados no site (`public/fonts`), com cache de 30 dias e `preload` das três principais; sem requisições a terceiros.
- Novo ícone? Acrescente o nome em `icon_names` no `src/styles/base/_fonts.scss` (ordem alfabética) e gere o arquivo de novo (veja `INTEGRACOES.md`). O teste `scripts/icons.spec.mjs` falha se faltar algum.
- As imagens têm `width`/`height` (sem salto de layout), `loading="lazy"` e a primeira tem `fetchpriority="high"`. As fontes usam `display=swap`; a de ícones usa `block` para não piscar o nome do ícone.
- O menu de tema usa o `MatMenu` (carrega o *overlay* do CDK no bundle inicial). Trocar por um menu próprio reduziria o JS, mas muda um componente já aprovado; ficou como opção.
- O Lighthouse oficial não foi executado (não é possível instalá-lo neste ambiente). Foi feita, no lugar, uma **auditoria própria no site servido como na Cloudflare** (`wrangler dev` + build de produção): lang, título e descrição, um único `h1`, hierarquia de títulos, `main`, nomes de links e botões, rótulos de campos, `id` duplicados, alvos de toque ≥ 24 px, **contraste (WCAG AA) em tema claro e escuro** e rolagem horizontal em 375 px. Páginas: início, artigos, categorias, Sobre, Contato, Privacidade, artigo e "não encontrada". Resultado: sem problemas; a única ocorrência foi um conteúdo de página com título H3 logo após o H1 (escolha feita no Studio: use **H2** para as seções).
- Medições locais da página inicial (rede local, portanto otimistas): LCP ≈ 70 ms, CLS ≈ 0,001, 11 requisições, nenhuma a domínio externo além das imagens do Sanity. Para a nota oficial, rode o Lighthouse e o axe DevTools no site publicado.

## Testes

```powershell
npm test -- --watch=false      # Angular (Vitest): 107 testes
npm run test:scripts           # Worker, sitemap/RSS, cabeçalhos e ícones: 23 testes
npx ng lint
```

Novos nesta etapa: links e HTML malicioso em `RichText`, `ArticleBody` (IDs de vídeo inválidos), `CodeBlock` (HTML tratado como texto), `PostCard` (níveis de título), `isSafeHref` (mais casos), CSP/hashes e lista de ícones.
