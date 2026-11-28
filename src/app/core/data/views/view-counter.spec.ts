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
