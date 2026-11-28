/**
 * ⚠️ DADOS DE EXEMPLO (MOCK) — NÃO SÃO CONTEÚDO REAL.
 * Existem só para desenvolver as telas da Etapa 4. Na Etapa 5 este arquivo
 * deixa de ser usado e o conteúdo passa a vir do CMS (Sanity).
 */
import { ContentBlock, TextSpan } from '../../models/content.model';
import { Author, Category, Post, Tag } from '../../models/post.model';
import { estimateReadingTime } from '../../utils/content.utils';

const t = (text: string, extra: Partial<TextSpan> = {}): TextSpan => ({ text, ...extra });
const p = (...children: (string | TextSpan)[]): ContentBlock => ({
  type: 'paragraph',
  children: children.map((c) => (typeof c === 'string' ? t(c) : c)),
});
const h = (level: 2 | 3 | 4, text: string): ContentBlock => ({ type: 'heading', level, text });

export const MOCK_AUTHORS: readonly Author[] = [
  { id: 'a1', name: 'Autor de Exemplo', slug: 'autor-de-exemplo', bio: '[Mock] Biografia fictícia do autor.' },
  { id: 'a2', name: 'Autora de Exemplo', slug: 'autora-de-exemplo', bio: '[Mock] Biografia fictícia da autora.' },
];

export const MOCK_CATEGORIES: readonly Category[] = [
  { id: 'c1', name: 'Desenvolvimento', slug: 'desenvolvimento', description: 'Código, arquitetura e boas práticas.' },
  { id: 'c2', name: 'Design', slug: 'design', description: 'Interfaces, tipografia e experiência do usuário.' },
  { id: 'c3', name: 'Carreira', slug: 'carreira', description: 'Estudos, produtividade e trajetória profissional.' },
  { id: 'c4', name: 'Ferramentas', slug: 'ferramentas', description: 'Aplicativos e utilitários que fazem diferença.' },
];

export const MOCK_TAGS: readonly Tag[] = [
  { id: 't1', name: 'Angular', slug: 'angular' },
  { id: 't2', name: 'TypeScript', slug: 'typescript' },
  { id: 't3', name: 'CSS', slug: 'css' },
  { id: 't4', name: 'Acessibilidade', slug: 'acessibilidade' },
  { id: 't5', name: 'Produtividade', slug: 'produtividade' },
  { id: 't6', name: 'SEO', slug: 'seo' },
  { id: 't7', name: 'Performance', slug: 'performance' },
];

const [A1, A2] = MOCK_AUTHORS;
const [DEV, DES, CAR, FER] = MOCK_CATEGORIES;
const tags = (...slugs: string[]): Tag[] => MOCK_TAGS.filter((x) => slugs.includes(x.slug));
const cover = (n: number, alt: string) => ({ url: `/mock/cover-${n}.svg`, alt, width: 1600, height: 900 });

interface Seed {
  n: number;
  title: string;
  subtitle?: string;
  summary: string;
  category: Category;
  author: Author;
  tags: string[];
  date: string;
  views: number;
  featured?: boolean;
  status?: Post['status'];
  content: ContentBlock[];
}

const LOREM =
  'Este parágrafo é um texto de exemplo (mock) usado para validar tipografia, espaçamento e quebra de linha na leitura. ' +
  'Ele não representa conteúdo real do blog e será substituído pelos artigos publicados no CMS.';

const seeds: Seed[] = [
  {
    n: 1,
    title: 'Signals no Angular: estado reativo sem complicação',
    subtitle: 'Como pensar em estado derivado e efeitos de forma simples',
    summary: 'Uma introdução prática a signals, computed e effect, com exemplos de componentes pequenos e previsíveis.',
    category: DEV, author: A1, tags: ['angular', 'typescript', 'performance'], date: '2026-11-20', views: 1842, featured: true,
    content: [
      p(LOREM),
      h(2, 'O que são signals'),
      p('Signals guardam um valor e avisam quem depende dele quando ele muda. ', t('Simples', { marks: ['bold'] }), ' e ', t('previsível', { marks: ['italic'] }), '.'),
      { type: 'image', image: { url: '/mock/cover-1.svg', alt: 'Ilustração abstrata em tons de laranja', caption: 'Imagem de exemplo (mock) com legenda.' } },
      h(2, 'Estado derivado com computed'),
      p('Valores derivados são recalculados somente quando suas dependências mudam.'),
      { type: 'code', language: 'typescript', code: "const count = signal(0);\nconst double = computed(() => count() * 2);\ncount.set(2); // double() === 4" },
      h(3, 'Quando usar effect'),
      p('Use efeitos para sincronizar com o mundo externo, como ', t('localStorage', { marks: ['code'] }), ' ou o DOM.'),
      { type: 'list', ordered: false, items: [[t('Persistir preferências')], [t('Registrar eventos')], [t('Integrar bibliotecas')]] },
      h(2, 'Conclusão'),
      { type: 'quote', children: [t('Simplicidade é a sofisticação máxima.')], cite: 'Atribuição de exemplo' },
      p('Veja também a ', t('página de categorias', { href: '/categorias' }), ' e a ', t('documentação oficial', { href: 'https://angular.dev' }), '.'),
    ],
  },
  {
    n: 2,
    title: 'Tipografia para leitura confortável na web',
    subtitle: 'Tamanho, entrelinha e largura de coluna',
    summary: 'Princípios para textos longos que cansam menos: medida ideal, contraste e hierarquia.',
    category: DES, author: A2, tags: ['css', 'acessibilidade'], date: '2026-11-15', views: 960,
    content: [
      p(LOREM),
      h(2, 'Largura da coluna'),
      p('Entre 60 e 75 caracteres por linha costuma ser um bom ponto de partida.'),
      h(2, 'Entrelinha e tamanho'),
      { type: 'list', ordered: true, items: [[t('Corpo entre 17px e 20px')], [t('Entrelinha próxima de 1,6')], [t('Contraste mínimo 4,5:1')]] },
      { type: 'divider' },
      p('Teste sempre em telas pequenas e grandes.'),
    ],
  },
  {
    n: 3,
    title: 'Como organizar seus estudos em ciclos curtos',
    summary: 'Um método simples de planejamento semanal para manter constância sem se sobrecarregar.',
    category: CAR, author: A1, tags: ['produtividade'], date: '2026-11-08', views: 540,
    content: [p(LOREM), h(2, 'Ciclos de duas semanas'), p(LOREM), h(2, 'Revisão'), p(LOREM)],
  },
  {
    n: 4,
    title: 'SEO técnico em aplicações Angular',
    subtitle: 'Renderização no servidor, meta tags e dados estruturados',
    summary: 'O que realmente importa para indexação: renderização, URLs, canonical e dados estruturados.',
    category: DEV, author: A2, tags: ['angular', 'seo', 'performance'], date: '2026-10-30', views: 1310,
    content: [
      p(LOREM),
      h(2, 'Renderização'),
      p(LOREM),
      { type: 'video', provider: 'youtube', videoId: 'dQw4w9WgXcQ', title: 'Vídeo de exemplo (mock)' },
      h(2, 'Dados estruturados'),
      { type: 'code', language: 'json', code: '{\n  "@type": "BlogPosting",\n  "headline": "Exemplo"\n}' },
    ],
  },
  {
    n: 5,
    title: 'Sistemas de design pequenos que escalam',
    summary: 'Tokens, componentes e documentação mínima para manter consistência visual.',
    category: DES, author: A1, tags: ['css'], date: '2026-10-22', views: 720,
    content: [p(LOREM), h(2, 'Tokens'), p(LOREM), h(3, 'Cores'), p(LOREM), h(3, 'Espaçamento'), p(LOREM)],
  },
  {
    n: 2,
    title: 'Atalhos de teclado que economizam horas',
    summary: 'Uma seleção de atalhos para editor, terminal e navegador.',
    category: FER, author: A2, tags: ['produtividade'], date: '2026-10-12', views: 430,
    content: [p(LOREM), h(2, 'No editor'), p(LOREM), h(2, 'No terminal'), p(LOREM)],
  },
  {
    n: 3,
    title: 'Acessibilidade começa no HTML semântico',
    summary: 'Antes de ARIA, use os elementos certos: botões, links, listas e landmarks.',
    category: DEV, author: A1, tags: ['acessibilidade', 'css'], date: '2026-10-01', views: 880,
    content: [p(LOREM), h(2, 'Landmarks'), p(LOREM), h(2, 'Foco visível'), p(LOREM)],
  },
  {
    n: 4,
    title: 'Medindo performance sem se perder em métricas',
    summary: 'LCP, INP e CLS explicados com exemplos e o que fazer primeiro.',
    category: DEV, author: A2, tags: ['performance', 'seo'], date: '2026-09-18', views: 1105,
    content: [p(LOREM), h(2, 'LCP'), p(LOREM), h(2, 'INP'), p(LOREM), h(2, 'CLS'), p(LOREM)],
  },
  {
    n: 5,
    title: 'Primeiros passos com TypeScript estrito',
    summary: 'Ative as flags certas e ganhe segurança de tipos sem fricção.',
    category: DEV, author: A1, tags: ['typescript'], date: '2026-09-05', views: 650,
    content: [p(LOREM), h(2, 'Flags essenciais'), p(LOREM)],
  },
  {
    n: 1,
    title: 'Ferramentas gratuitas para publicar um blog',
    summary: 'Hospedagem, CMS e analytics com planos gratuitos adequados para começar.',
    category: FER, author: A2, tags: ['seo', 'produtividade'], date: '2026-08-25', views: 390,
    content: [p(LOREM), h(2, 'Hospedagem'), p(LOREM), h(2, 'CMS'), p(LOREM)],
  },
  {
    // Só aparece no painel (agendado); o blog público o oculta.
    n: 2,
    title: 'Artigo agendado de exemplo',
    summary: 'Exemplo de publicação agendada para o futuro.',
    category: CAR, author: A2, tags: ['produtividade'], date: '2027-03-01', views: 0, status: 'scheduled',
    content: [p(LOREM)],
  },
];

export const MOCK_POSTS: readonly Post[] = seeds.map((s, i): Post => {
  const iso = `${s.date}T12:00:00.000Z`;
  return {
    id: `mock-${i + 1}`,
    title: s.title,
    slug: s.title
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, ''),
    subtitle: s.subtitle,
    summary: s.summary,
    content: s.content,
    coverImage: cover(s.n, `Capa de exemplo do artigo "${s.title}"`),
    author: s.author,
    category: s.category,
    tags: tags(...s.tags),
    status: s.status ?? 'published',
    featured: s.featured ?? false,
    createdAt: iso,
    publishedAt: iso,
    updatedAt: i === 0 ? '2026-11-25T12:00:00.000Z' : iso,
    views: s.views,
    readingTimeMinutes: estimateReadingTime(s.content),
  };
});
