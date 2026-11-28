import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { DisabledViewCounter, HttpViewCounter, isCounterEnabled } from './view-counter';

describe('ViewCounter', () => {
  it('sem VIEWS_API_URL o contador fica desligado e não chama a rede', async () => {
    expect(isCounterEnabled('')).toBe(false);
    expect(isCounterEnabled('   ')).toBe(false);
    expect(isCounterEnabled('/api')).toBe(true);
    expect(isCounterEnabled('https://views.exemplo.com/api')).toBe(true);

    // Não usa o ViewCounter injetado: ele depende do .env/CI (VIEWS_API_URL) de quem roda os testes.
    const disabled = new DisabledViewCounter();
    expect(disabled.enabled).toBe(false);
    expect(await firstValueFrom(disabled.hit())).toBeNull();
    expect(await firstValueFrom(disabled.counts())).toEqual({});
    expect(await firstValueFrom(disabled.top())).toEqual([]);
  });

  describe('HttpViewCounter', () => {
    let http: HttpTestingController;
    let counter: HttpViewCounter;

    beforeEach(() => {
      TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
      http = TestBed.inject(HttpTestingController);
      counter = TestBed.inject(HttpViewCounter);
    });

    it('envia POST com o slug codificado e devolve o total', async () => {
      const result = firstValueFrom(counter.hit('meu artigo'));
      const request = http.expectOne((r) => r.url.endsWith('/views/meu%20artigo'));
      expect(request.request.method).toBe('POST');
      request.flush({ views: 42, counted: true });
      expect(await result).toBe(42);
    });

    it('counts consulta vários artigos em uma só requisição e descarta valores inválidos', async () => {
      const result = firstValueFrom(counter.counts(['a', 'b c', 'a']));
      const request = http.expectOne((r) => r.url.includes('/views?slugs='));
      expect(request.request.method).toBe('GET');
      expect(request.request.url).toContain('slugs=a,b%20c');
      request.flush({ views: { a: 3, 'b c': 'muitas', c: -1, d: 0 } });
      expect(await result).toEqual({ a: 3, d: 0 });
    });

    it('counts sem artigos não chama a rede; com erro devolve vazio', async () => {
      expect(await firstValueFrom(counter.counts([]))).toEqual({});
      http.expectNone(() => true);
      const failed = firstValueFrom(counter.counts(['a']));
      http.expectOne(() => true).flush('erro', { status: 500, statusText: 'Erro' });
      expect(await failed).toEqual({});
    });

    it('top limita o tamanho, descarta itens inválidos e zerados', async () => {
      const result = firstValueFrom(counter.top(500));
      const request = http.expectOne((r) => r.url.includes('/top?limit='));
      expect(request.request.url).toContain('limit=100');
      request.flush({ items: [{ slug: 'a', views: 5 }, { slug: 'b', views: 0 }, { slug: 7, views: 3 }, { slug: 'c', views: 'x' }] });
      expect(await result).toEqual([{ slug: 'a', views: 5 }]);
      const failed = firstValueFrom(counter.top(5));
      http.expectOne(() => true).flush('erro', { status: 500, statusText: 'Erro' });
      expect(await failed).toEqual([]);
    });

    it('devolve null quando a API falha ou responde algo inválido', async () => {
      const failed = firstValueFrom(counter.hit('a'));
      http.expectOne(() => true).flush('erro', { status: 500, statusText: 'Erro' });
      expect(await failed).toBeNull();

      const invalid = firstValueFrom(counter.hit('a'));
      http.expectOne(() => true).flush({ views: 'muitas' });
      expect(await invalid).toBeNull();
    });
  });
});
