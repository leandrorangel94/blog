import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { routes } from './app.routes';

describe('rotas', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter(routes)] }));

  it('carrega a home em "/" (lazy)', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    expect(router.url).toBe('/');
    expect(router.routerState.snapshot.root.firstChild?.title).toBe('Início');
  });

  it('usa a página 404 para rotas desconhecidas', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/nao-existe');
    expect(router.routerState.snapshot.root.firstChild?.title).toBe('Página não encontrada');
  });
});
