import { TestBed } from '@angular/core/testing';
import { evaluate, parse } from 'groq-js';
import { Observable, firstValueFrom, from } from 'rxjs';
import { GroqParams, SanityClient } from './sanity.client';
import { DisabledViewCounter, TopEntry, ViewCounter } from '../views/view-counter';
import { SanityAdminRepository } from './sanity-admin.repository';
import { SanityPostRepository } from './sanity-post.repository';

/**
 * Executa as consultas GROQ REAIS do app contra documentos no formato do Sanity
 * (fixture local, via groq-js). Não acessa a rede nem o CMS.
 */
const ref = (id: string) => ({ _type: 'reference', _ref: id });
const image = (id: string, alt: string) => ({ _type: 'image', alt, asset: ref(id) });
const span = (text: string, marks: string[] = []) => ({ _type: 'span', text, marks });
const block = (text: string, style = 'normal', extra: object = {}) => ({
  _type: 'block',
  style,
  children: [span(text)],
  markDefs: [],
  ...extra,
});

const DATASET = [
  { _id: 'image-1', _type: 'sanity.imageAsset', url: 'https://cdn.sanity.io/images/p/d/cover-1.jpg', metadata: { dimensions: { width: 1600, height: 900 } } },
  { _id: 'image-2', _type: 'sanity.imageAsset', url: 'https://cdn.sanity.io/images/p/d/body-2.jpg', metadata: { dimensions: { width: 800, height: 600 } } },
  { _id: 'a1', _type: 'author', name: 'Ana', slug: { current: 'ana' }, bio: 'Bio da Ana' },
  { _id: 'c-dev', _type: 'category', name: 'Desenvolvimento', slug: { current: 'desenvolvimento' } },
  { _id: 'c-design', _type: 'category', name: 'Design', slug: { current: 'design' }, description: 'UI' },
  { _id: 't-ng', _type: 'tag', name: 'Angular', slug: { current: 'angular' } },
  { _id: 't-ts', _type: 'tag', name: 'TypeScript', slug: { current: 'typescript' } },
  {
    _id: 'p1', _type: 'post', title: 'Signals no Angular', slug: { current: 'signals' }, summary: 'Resumo um',
    subtitle: 'Sub', featured: true, publishedAt: '2026-11-01T10:00:00Z', _createdAt: '2026-10-30T10:00:00Z', _updatedAt: '2026-11-05T10:00:00Z',
    author: ref('a1'), category: ref('c-dev'), tags: [ref('t-ng'), ref('t-ts')],
    coverImage: image('image-1', 'Capa um'),
    content: [
      block('Introdução', 'h2'),
      { ...block('', 'normal'), children: [span('Texto '), span('forte', ['strong']), span(' e '), span('link', ['k1'])], markDefs: [{ _key: 'k1', _type: 'link', href: 'https://angular.dev' }] },
      block('item 1', 'normal', { listItem: 'bullet' }),
      block('item 2', 'normal', { listItem: 'bullet' }),
      { ...image('image-2', 'Imagem do corpo'), caption: 'Legenda' },
      { _type: 'code', language: 'typescript', code: 'const a = 1;' },
      { _type: 'video', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', title: 'Vídeo' },
      { _type: 'divider' },
      block('Citação importante', 'blockquote'),
    ],
  },
  {
    _id: 'p2', _type: 'post', title: 'Tipografia web', slug: { current: 'tipografia' }, summary: 'Sobre fontes',
    publishedAt: '2026-10-01T10:00:00Z', _createdAt: '2026-10-01T10:00:00Z', _updatedAt: '2026-10-01T10:00:00Z',
    author: ref('a1'), category: ref('c-design'), tags: [ref('t-ng')],
    coverImage: image('image-1', 'Capa dois'), content: [block('Texto sobre acessibilidade e leitura')],
  },
  {
    _id: 'p3', _type: 'post', title: 'TypeScript estrito', slug: { current: 'ts-estrito' }, summary: 'Flags',
    publishedAt: '2026-09-01T10:00:00Z', _createdAt: '2026-09-01T10:00:00Z', _updatedAt: '2026-09-01T10:00:00Z',
    author: ref('a1'), category: ref('c-dev'), tags: [ref('t-ts')],
    coverImage: image('image-1', 'Capa três'), content: [block('Conteúdo')],
  },
  // Agendado (futuro): NÃO pode aparecer.
  {
    _id: 'p4', _type: 'post', title: 'Agendado', slug: { current: 'agendado' }, summary: 'Futuro',
    publishedAt: '2099-01-01T10:00:00Z', _createdAt: '2026-09-01T10:00:00Z', _updatedAt: '2026-09-01T10:00:00Z',
    author: ref('a1'), category: ref('c-dev'), tags: [], coverImage: image('image-1', 'x'), content: [block('x')],
  },
  // Sem slug: NÃO pode aparecer.
  { _id: 'p5', _type: 'post', title: 'Sem slug', summary: 's', publishedAt: '2026-01-01T10:00:00Z', _createdAt: '2026-01-01T10:00:00Z', _updatedAt: '2026-01-01T10:00:00Z' },
];

class GroqTestClient extends SanityClient {
  fetch<T>(query: string, params: GroqParams = {}): Observable<T> {
    return from(
      (async () => {
        const tree = parse(query, { params: params as Record<string, unknown> });
        const value = await evaluate(tree, { dataset: DATASET, params: params as Record<string, unknown> });
        return (await value.get()) as T;
      })(),
    );
  }
}

describe('SanityPostRepository (consultas GROQ reais sobre fixture)', () => {
  let repo: SanityPostRepository;
  const run = <T>(o: Observable<T>) => firstValueFrom(o);

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: SanityClient, useClass: GroqTestClient },
        { provide: ViewCounter, useClass: DisabledViewCounter },
        SanityPostRepository,
        SanityAdminRepository,
      ],
    });
    repo = TestBed.inject(SanityPostRepository);
  });

  it('lista só artigos publicados, do mais recente ao mais antigo, ocultando agendados e sem slug', async () => {
    const page = await run(repo.list({}));
    expect(page.items.map((p) => p.slug)).toEqual(['signals', 'tipografia', 'ts-estrito']);
    expect(page.total).toBe(3);
  });

  it('pagina', async () => {
    const page2 = await run(repo.list({ pageSize: 2, page: 2 }));
    expect(page2.items.map((p) => p.slug)).toEqual(['ts-estrito']);
    expect(page2.pageCount).toBe(2);
  });

  it('filtra por categoria e por tag', async () => {
    expect((await run(repo.list({ category: 'design' }))).items.map((p) => p.slug)).toEqual(['tipografia']);
    expect((await run(repo.list({ tag: 'typescript' }))).items.map((p) => p.slug)).toEqual(['signals', 'ts-estrito']);
  });

  it('pesquisa em título e conteúdo', async () => {
    expect((await run(repo.list({ search: 'signals' }))).total).toBe(1);
    expect((await run(repo.list({ search: 'acessibilidade' }))).items.map((p) => p.slug)).toEqual(['tipografia']);
    expect((await run(repo.list({ search: 'inexistente' }))).total).toBe(0);
  });

  it('busca ignora acentos e maiúsculas (o match do GROQ não ignora)', async () => {
    expect((await run(repo.list({ search: 'TÍPOGRÁFIA' }))).items.map((p) => p.slug)).toEqual(['tipografia']);
    expect((await run(repo.list({ search: 'sóbre FÔNTES' }))).items.map((p) => p.slug)).toEqual(['tipografia']);
    expect((await run(repo.list({ search: 'estrito' }))).items.map((p) => p.slug)).toEqual(['ts-estrito']);
  });

  it('busca exige todos os termos e respeita categoria e paginação', async () => {
    expect((await run(repo.list({ search: 'tipografia angular' }))).total).toBe(0);
    expect((await run(repo.list({ search: 'e', category: 'design' }))).items.map((p) => p.slug)).toEqual(['tipografia']);
    const page = await run(repo.list({ search: 'e', pageSize: 1, page: 2 }));
    expect(page.items.length).toBe(1);
    expect(page.pageCount).toBeGreaterThan(1);
  });

  it('busca não retorna artigo agendado nem sem slug', async () => {
    expect((await run(repo.list({ search: 'agendado' }))).total).toBe(0);
    expect((await run(repo.list({ search: 'sem slug' }))).total).toBe(0);
  });

  it('ordena do mais antigo', async () => {
    expect((await run(repo.list({ sort: 'oldest' }))).items[0].slug).toBe('ts-estrito');
  });

  it('carrega o artigo com autor, categoria, tags, capa e tempo de leitura', async () => {
    const post = await run(repo.getBySlug('signals'));
    expect(post?.title).toBe('Signals no Angular');
    expect(post?.author.name).toBe('Ana');
    expect(post?.category.slug).toBe('desenvolvimento');
    expect(post?.tags.map((t) => t.slug)).toEqual(['angular', 'typescript']);
    expect(post?.coverImage).toMatchObject({ url: 'https://cdn.sanity.io/images/p/d/cover-1.jpg', alt: 'Capa um', width: 1600, height: 900 });
    expect(post?.readingTimeMinutes).toBeGreaterThanOrEqual(1);
  });

  it('converte Portable Text em blocos (título, formatação, link, lista, imagem, código, vídeo, separador, citação)', async () => {
    const content = (await run(repo.getBySlug('signals')))?.content ?? [];
    expect(content.map((b) => b.type)).toEqual(['heading', 'paragraph', 'list', 'image', 'code', 'video', 'divider', 'quote']);
    const paragraph = content[1];
    if (paragraph.type !== 'paragraph') throw new Error('esperava parágrafo');
    expect(paragraph.children.find((s) => s.text === 'forte')?.marks).toEqual(['bold']);
    expect(paragraph.children.find((s) => s.text === 'link')?.href).toBe('https://angular.dev');
    const list = content[2];
    if (list.type !== 'list') throw new Error('esperava lista');
    expect(list.items.length).toBe(2);
    const img = content[3];
    if (img.type !== 'image') throw new Error('esperava imagem');
    expect(img.image).toMatchObject({ url: 'https://cdn.sanity.io/images/p/d/body-2.jpg', alt: 'Imagem do corpo', caption: 'Legenda' });
    const video = content[5];
    if (video.type !== 'video') throw new Error('esperava vídeo');
    expect(video.videoId).toBe('dQw4w9WgXcQ');
  });

  it('não retorna artigos agendados nem inexistentes', async () => {
    expect(await run(repo.getBySlug('agendado'))).toBeNull();
    expect(await run(repo.getBySlug('nao-existe'))).toBeNull();
  });

  it('destaque, anterior/próximo, relacionados e slugs', async () => {
    expect((await run(repo.featured()))?.slug).toBe('signals');
    const mid = (await run(repo.getBySlug('tipografia')))!;
    const adjacent = await run(repo.adjacent(mid));
    expect(adjacent.previous?.slug).toBe('ts-estrito');
    expect(adjacent.next?.slug).toBe('signals');
    const first = (await run(repo.getBySlug('signals')))!;
    const related = await run(repo.related(first, 3));
    expect(related.map((p) => p.slug)).not.toContain('signals');
    expect(related.length).toBeGreaterThan(0);
    expect([...(await run(repo.slugs()))].sort()).toEqual(['signals', 'ts-estrito', 'tipografia'].sort());
  });

  it('painel: lista publicados e agendados (não sem slug) com a situação correta', async () => {
    const admin = TestBed.inject(SanityAdminRepository);
    const items = await run(admin.list());
    expect(items.map((p) => p.slug)).toEqual(['agendado', 'signals', 'tipografia', 'ts-estrito']);
    expect(items.find((p) => p.slug === 'agendado')?.status).toBe('scheduled');
    expect(items.find((p) => p.slug === 'signals')).toMatchObject({ status: 'published', categoryName: 'Desenvolvimento' });
  });

  it('categorias e tags com contagem de publicados', async () => {
    const categories = await run(repo.categories());
    expect(categories.find((c) => c.slug === 'desenvolvimento')?.postCount).toBe(2);
    const tags = await run(repo.tags());
    expect(tags.find((t) => t.slug === 'angular')?.postCount).toBe(2);
  });
});

/** Contador de teste: totais fixos, sem rede. */
class FakeViewCounter extends ViewCounter {
  readonly enabled = true;
  constructor(private readonly totals: Record<string, number>) {
    super();
  }
  hit(): Observable<number | null> {
    return from(Promise.resolve(null));
  }
  counts(slugs: readonly string[]): Observable<Readonly<Record<string, number>>> {
    return from(Promise.resolve(Object.fromEntries(slugs.filter((s) => s in this.totals).map((s) => [s, this.totals[s]]))));
  }
  top(limit: number): Observable<readonly TopEntry[]> {
    const entries = Object.entries(this.totals)
      .map(([slug, views]) => ({ slug, views }))
      .filter((e) => e.views > 0)
      .sort((x, y) => y.views - x.views);
    return from(Promise.resolve(entries.slice(0, limit)));
  }
}

describe('SanityPostRepository com contador de visualizações ativo', () => {
  let repo: SanityPostRepository;
  const run = <T>(o: Observable<T>) => firstValueFrom(o);

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: SanityClient, useClass: GroqTestClient },
        { provide: ViewCounter, useValue: new FakeViewCounter({ tipografia: 30, signals: 7 }) },
        SanityPostRepository,
        SanityAdminRepository,
      ],
    });
    repo = TestBed.inject(SanityPostRepository);
  });

  it('liga os recursos de visualização', () => {
    expect(repo.hasViewCounts).toBe(true);
  });

  it('mais lidos vem em ordem de leituras e ignora artigos sem leitura', async () => {
    const popular = await run(repo.popular(4));
    expect(popular.map((p) => [p.slug, p.views])).toEqual([
      ['tipografia', 30],
      ['signals', 7],
    ]);
  });

  it('mais lidos respeita o limite', async () => {
    expect((await run(repo.popular(1))).map((p) => p.slug)).toEqual(['tipografia']);
  });

  it('ordenação por mais lidos no feed, com paginação e filtros', async () => {
    const all = await run(repo.list({ sort: 'popular' }));
    expect(all.items.map((p) => p.slug)).toEqual(['tipografia', 'signals', 'ts-estrito']);
    expect(all.items.map((p) => p.views)).toEqual([30, 7, 0]);
    const page2 = await run(repo.list({ sort: 'popular', pageSize: 2, page: 2 }));
    expect(page2.items.map((p) => p.slug)).toEqual(['ts-estrito']);
    const filtered = await run(repo.list({ sort: 'popular', tag: 'typescript' }));
    expect(filtered.items.map((p) => p.slug)).toEqual(['signals', 'ts-estrito']);
  });

  it('painel admin usa o ranking na coluna de visualizações', async () => {
    const items = await run(TestBed.inject(SanityAdminRepository).list());
    const views = Object.fromEntries(items.map((p) => [p.slug, p.views]));
    expect(views['tipografia']).toBe(30);
    expect(views['signals']).toBe(7);
    expect(views['ts-estrito']).toBe(0);
  });
});
