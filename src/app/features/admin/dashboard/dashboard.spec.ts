import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { throwError } from 'rxjs';
import { AdminRepository } from '../../../core/data/admin.repository';
import { MockAdminRepository } from '../../../core/data/mock/mock-admin.repository';
import { Dashboard } from './dashboard';

describe('Dashboard (painel do editor)', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AdminRepository, useClass: MockAdminRepository }],
    }),
  );

  const render = async () => {
    const fixture = TestBed.createComponent(Dashboard);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  };

  it('mostra contagens e a lista de artigos com situação', async () => {
    const el = (await render()).nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('Painel do editor');
    expect(el.querySelectorAll('tbody tr').length).toBe(11);
    expect(el.querySelectorAll('.dash__badge--scheduled').length).toBe(1);
    expect(el.querySelector('.dash__stats')?.textContent).toContain('Agendados');
  });

  it('filtra por situação', async () => {
    const fixture = await render();
    const el = fixture.nativeElement as HTMLElement;
    const buttons = el.querySelectorAll<HTMLButtonElement>('.dash__filter');
    buttons[2].click(); // Agendados
    fixture.detectChanges();
    expect(el.querySelectorAll('tbody tr').length).toBe(1);
    expect(buttons[2].getAttribute('aria-pressed')).toBe('true');
  });

  it('busca por título sem diferenciar acentos', async () => {
    const fixture = await render();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector<HTMLInputElement>('#admin-search')!;
    input.value = 'acessibilidade';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el.querySelectorAll('tbody tr').length).toBe(1);
  });

  it('links para o Studio abrem em nova aba com noopener e só publicados têm link para o site', async () => {
    const el = (await render()).nativeElement as HTMLElement;
    const edit = el.querySelector<HTMLAnchorElement>('a[href*="/intent/edit/"]')!;
    expect(edit.target).toBe('_blank');
    expect(edit.rel).toContain('noopener');
    expect(el.querySelector<HTMLAnchorElement>('a[href*="/intent/create/"]')).toBeTruthy();
    const scheduledRow = el.querySelector('.dash__badge--scheduled')!.closest('tr')!;
    expect(scheduledRow.querySelector('a[href^="/artigo/"]')).toBeNull();
  });

  it('marca a página como noindex enquanto está aberta', async () => {
    const fixture = await render();
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toContain('noindex');
    fixture.destroy();
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
  });

  it('avisa quando a lista não carrega (em vez de ficar em "Carregando…")', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AdminRepository, useValue: { list: () => throwError(() => new Error('CORS')) } }],
    });
    const el = (await render()).nativeElement as HTMLElement;
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('CORS origins');
    expect(el.textContent).not.toContain('Carregando');
  });
});
