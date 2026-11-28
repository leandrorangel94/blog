import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Pagination } from './pagination';

describe('Pagination', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  const render = (page: number, pageCount: number) => {
    const fixture = TestBed.createComponent(Pagination);
    fixture.componentRef.setInput('page', page);
    fixture.componentRef.setInput('pageCount', pageCount);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('não renderiza com uma única página', () => {
    expect(render(1, 1).querySelector('nav')).toBeNull();
  });

  it('marca a página atual com aria-current e mostra anterior/próxima', () => {
    const el = render(2, 3);
    expect(el.querySelector('[aria-current="page"]')?.textContent?.trim()).toBe('2');
    expect(el.querySelector('[rel="prev"]')).toBeTruthy();
    expect(el.querySelector('[rel="next"]')).toBeTruthy();
  });
});
