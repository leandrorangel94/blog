import { TestBed } from '@angular/core/testing';
import { evaluate, parse } from 'groq-js';
import { Observable, firstValueFrom, from } from 'rxjs';
import { GroqParams, SanityClient } from './sanity.client';
import { SanityPageRepository } from './sanity-page.repository';

const block = (text: string, style = 'normal') => ({
  _type: 'block',
  _key: `k-${text}`,
  style,
  markDefs: [],
  children: [{ _type: 'span', _key: `s-${text}`, text, marks: [] }],
});

const DATASET = [
  {
    _id: 'page-sobre',
    _type: 'page',
    title: 'Sobre',
    slug: { current: 'sobre' },
    metaDescription: 'Quem escreve.',
    _updatedAt: '2026-11-02T10:00:00Z',
    content: [block('Quem escreve', 'h2'), block('Olá')],
  },
  { _id: 'page-contato', _type: 'page', title: 'Contato', slug: { current: 'contato' }, _updatedAt: '2026-11-02T10:00:00Z', content: [block('Escreva')] },
  { _id: 'page-semslug', _type: 'page', title: 'Sem slug', _updatedAt: '2026-11-02T10:00:00Z', content: [] },
  { _id: 'p1', _type: 'post', title: 'Um artigo', slug: { current: 'sobre' } },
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

describe('SanityPageRepository (consulta GROQ real sobre fixture)', () => {
  let repo: SanityPageRepository;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [{ provide: SanityClient, useClass: GroqTestClient }, SanityPageRepository] });
    repo = TestBed.inject(SanityPageRepository);
  });

  it('carrega a página com título, descrição, data e conteúdo convertido em blocos', async () => {
    const page = await firstValueFrom(repo.getBySlug('sobre'));
    expect(page).toMatchObject({ id: 'page-sobre', title: 'Sobre', slug: 'sobre', description: 'Quem escreve.', updatedAt: '2026-11-02T10:00:00Z' });
    expect(page?.content.map((b) => b.type)).toEqual(['heading', 'paragraph']);
  });

  it('descrição ausente vira texto vazio', async () => {
    expect((await firstValueFrom(repo.getBySlug('contato')))?.description).toBe('');
  });

  it('só considera documentos do tipo página e devolve null para slug inexistente', async () => {
    expect(await firstValueFrom(repo.getBySlug('nao-existe'))).toBeNull();
    // O artigo de slug "sobre" não pode ser confundido com a página.
    expect((await firstValueFrom(repo.getBySlug('sobre')))?.title).toBe('Sobre');
  });
});
