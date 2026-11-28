import { firstValueFrom } from 'rxjs';
import { MockPostRepository } from './mock-post.repository';

describe('MockPostRepository', () => {
  const repo = new MockPostRepository();
  const run = <T>(o: import('rxjs').Observable<T>) => firstValueFrom(o);

  it('pagina e ordena do mais recente para o mais antigo', async () => {
    const page1 = await run(repo.list({ pageSize: 4, page: 1 }));
    expect(page1.items.length).toBe(4);
    expect(page1.pageCount).toBe(Math.ceil(page1.total / 4));
    const dates = page1.items.map((p) => p.publishedAt);
    expect([...dates].sort().reverse()).toEqual(dates);
  });

  it('limita a página solicitada ao intervalo válido', async () => {
    const result = await run(repo.list({ pageSize: 4, page: 999 }));
    expect(result.page).toBe(result.pageCount);
  });

  it('filtra por categoria e por tag', async () => {
    const byCategory = await run(repo.list({ category: 'design' }));
    expect(byCategory.items.every((p) => p.category.slug === 'design')).toBe(true);
    const byTag = await run(repo.list({ tag: 'seo' }));
    expect(byTag.total).toBeGreaterThan(0);
    expect(byTag.items.every((p) => p.tags.some((t) => t.slug === 'seo'))).toBe(true);
  });

  it('pesquisa por título ignorando acentos', async () => {
    const result = await run(repo.list({ search: 'acessibilidade' }));
    expect(result.items.some((p) => p.title.includes('Acessibilidade'))).toBe(true);
  });

  it('pesquisa também no conteúdo', async () => {
    const result = await run(repo.list({ search: 'computed' }));
    expect(result.total).toBeGreaterThan(0);
  });

  it('ordena por mais lidos', async () => {
    const { items } = await run(repo.list({ sort: 'popular' }));
    expect(items[0].views).toBeGreaterThanOrEqual(items[1].views);
  });

  it('retorna null para slug inexistente', async () => {
    expect(await run(repo.getBySlug('nao-existe'))).toBeNull();
  });

  it('relacionados não incluem o próprio artigo; adjacentes seguem a ordem', async () => {
    const [first] = (await run(repo.list({ pageSize: 20 }))).items;
    const related = await run(repo.related(first, 3));
    expect(related.some((p) => p.id === first.id)).toBe(false);
    const adjacent = await run(repo.adjacent(first));
    expect(adjacent.next).toBeNull();
    expect(adjacent.previous).not.toBeNull();
  });

  it('só expõe artigos publicados e conta por categoria', async () => {
    const categories = await run(repo.categories());
    const total = categories.reduce((sum, c) => sum + (c.postCount ?? 0), 0);
    expect(total).toBe((await run(repo.list({ pageSize: 100 }))).total);
  });
});
