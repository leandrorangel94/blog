import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter(routes)] }));

  it('cria o componente raiz', () => {
    expect(TestBed.createComponent(App).componentInstance).toBeTruthy();
  });
});
