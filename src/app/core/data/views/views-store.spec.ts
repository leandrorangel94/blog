import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Observable, of } from 'rxjs';
import { TopEntry, ViewCounter } from './view-counter';
import { ViewsStore } from './views-store';

class FakeCounter extends ViewCounter {
  enabled = true;
  readonly calls: string[][] = [];
  hit(): Observable<number | null> {
    return of(null);
  }
  counts(slugs: readonly string[]): Observable<Readonly<Record<string, number>>> {
    this.calls.push([...slugs]);
    return of(Object.fromEntries(slugs.map((slug, i) => [slug, (i + 1) * 10])));
  }
  top(): Observable<readonly TopEntry[]> {
    return of([]);
  }
}

describe('ViewsStore', () => {
  const setup = (platform: 'browser' | 'server', enabled = true) => {
    const counter = new FakeCounter();
    counter.enabled = enabled;
    TestBed.configureTestingModule({
      providers: [
        { provide: ViewCounter, useValue: counter },
        { provide: PLATFORM_ID, useValue: platform },
      ],
    });
    return { counter, store: TestBed.inject(ViewsStore) };
  };

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('junta os pedidos da mesma tela em uma consulta e guarda os totais', () => {
    const { counter, store } = setup('browser');
    store.request('a');
    store.request('b');
    store.request('a'); // repetido: ignorado
    expect(counter.calls).toEqual([]); // ainda não enviou
    vi.runAllTimers();
    expect(counter.calls).toEqual([['a', 'b']]);
    expect(store.views('a')).toBe(10);
    expect(store.views('b')).toBe(20);
    expect(store.views('x')).toBeUndefined();
  });

  it('não pede de novo um artigo já consultado', () => {
    const { counter, store } = setup('browser');
    store.request('a');
    vi.runAllTimers();
    store.request('a');
    vi.runAllTimers();
    expect(counter.calls).toEqual([['a']]);
  });

  it('divide em lotes de até 100 artigos', () => {
    const { counter, store } = setup('browser');
    for (let i = 0; i < 150; i++) store.request(`s${i}`);
    vi.runAllTimers();
    expect(counter.calls.map((c) => c.length)).toEqual([100, 50]);
  });

  it('no servidor (prerender) e com o contador desligado não consulta nada', () => {
    const server = setup('server');
    server.store.request('a');
    vi.runAllTimers();
    expect(server.counter.calls).toEqual([]);
    TestBed.resetTestingModule();
    const off = setup('browser', false);
    off.store.request('a');
    vi.runAllTimers();
    expect(off.counter.calls).toEqual([]);
  });
});
