# Integrações

Serviços externos usados pelo projeto, o que cada um recebe, onde ficam as credenciais e o custo. Tudo opera no plano gratuito, mas **os limites mudam**: confira as páginas de preço antes de publicar.

| Serviço | Para quê | Credencial | Onde fica | Custo |
|---|---|---|---|---|
| **Sanity** | CMS (conteúdo, imagens, Studio) | Project ID (público); login do editor | `.env` (`SANITY_PROJECT_ID`) e `studio/.env` | Plano Free — <https://www.sanity.io/pricing> |
| **Cloudflare Workers** | Hospedagem do site e da API | Token de API + Account ID | Segredos do GitHub Actions | Plano gratuito — <https://developers.cloudflare.com/workers/platform/pricing/> |
| **Cloudflare D1** | Banco do contador de visualizações | ID do banco (não é segredo) | Variável `D1_DATABASE_ID` | Plano gratuito — <https://developers.cloudflare.com/d1/platform/pricing/> |
| **GitHub** (e Actions) | Repositório e build/deploy automático | Token do webhook (fine-grained) | Webhook do Sanity | Gratuito em repositórios públicos; minutos limitados nos privados |
| **Google Fonts** | Fontes Inter/Lora e ícones | nenhuma | `src/index.html` | Gratuito |
| **YouTube (nocookie)** | Vídeos incorporados em artigos | nenhuma | `ArticleBody` | Gratuito |

## Sanity

- **Leitura:** o site lê o dataset público pela API CDN (`https://<projectId>.apicdn.sanity.io`), pedindo só conteúdo publicado. **Nenhum token vai para o frontend.**
- **Escrita:** só pelo Studio, com login. Para scripts locais, use um token em `.env` (`SANITY_API_TOKEN`), nunca no Angular.
- **Imagens:** servidas por `cdn.sanity.io` (permitido na CSP).
- **Webhook de publicação:** dispara o novo build (veja `DEPLOY.md`).
- Guia completo: `CONFIGURACAO-CMS.md`.

## Cloudflare (Workers + D1)

- Um único Worker (`worker/index.ts`) serve os arquivos estáticos do build e atende `/api/views/:slug` e `/api/top`.
- O deploy usa o `wrangler`; as credenciais são um **token de API restrito** (permissões de editar Workers e D1) e o **Account ID**, guardados só como segredos do GitHub Actions.
- O sal do contador (`VIEWS_SALT`) é um *secret* do Worker (`wrangler secret put`), nunca vai ao Git.
- Cabeçalhos de segurança e CSP: `_headers`, gerado no build.

## GitHub Actions

`.github/workflows/deploy.yml` roda lint, testes, build e `wrangler deploy`. Dispara em push na `main`, manualmente e pelo webhook do Sanity (API `workflow_dispatch`, com token restrito à permissão Actions). O fluxo recusa publicar se faltar configuração obrigatória, para nunca subir o modo demonstração.

## Google Fonts

As fontes são carregadas de `fonts.googleapis.com`/`fonts.gstatic.com` (permitidos na CSP). O visitante faz requisições a esses domínios. Se quiser eliminar essa dependência externa (privacidade/LGPD), hospede as fontes localmente (melhoria futura).

## Não implementado (precisaria de aprovação)

| Recurso | Opção gratuita | Observação |
|---|---|---|
| Newsletter | Buttondown/MailerLite (planos gratuitos limitados) ou RSS | Exige conta de terceiro, consentimento (LGPD) e política de privacidade. O RSS já existe (`/rss.xml`). |
| Comentários | Giscus (usa GitHub Discussions) | Exige login no GitHub para comentar e carrega script de terceiro (ajustar CSP). |
| Analytics | Cloudflare Web Analytics (sem cookies) | Exige um script de terceiro (ajustar CSP) e aviso de privacidade. |

Nenhum deles foi simulado nem incluído no código.
