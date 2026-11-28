import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { HttpSanityClient } from './sanity.client';

describe('HttpSanityClient', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [HttpSanityClient, provideHttpClient(), provideHttpClientTesting()],
    }),
  );

  it('consulta a API CDN pública, só publicados, sem token, com parâmetros em JSON', () => {
    const client = TestBed.inject(HttpSanityClient);
    const http = TestBed.inject(HttpTestingController);
    let result: unknown;

    client.fetch('*[_type == "post"]', { category: 'design', page: 2, tags: ['a'] }).subscribe((r) => (result = r));

    const req = http.expectOne((r) => r.url.includes('.apicdn.sanity.io/v2025-01-01/data/query/'));
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('perspective')).toBe('published');
    expect(req.request.params.get('query')).toBe('*[_type == "post"]');
    expect(req.request.params.get('$category')).toBe('"design"');
    expect(req.request.params.get('$page')).toBe('2');
    expect(req.request.params.get('$tags')).toBe('["a"]');
    expect(req.request.headers.has('Authorization')).toBe(false);

    req.flush({ result: [1, 2] });
    expect(result).toEqual([1, 2]);
  });
});
