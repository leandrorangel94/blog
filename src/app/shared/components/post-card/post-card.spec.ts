import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { provideRouter } from '@angular/router';
import { MockPostRepository } from '../../../core/data/mock/mock-post.repository';
import { Post } from '../../../core/models/post.model';
import { PostCard } from './post-card';

describe('PostCard', () => {
  const firstPost = async (): Promise<Post> => {
    const repo = new MockPostRepository();
    const page = await firstValueFrom(repo.list({}));
    return page.items[0];
  };

  const render = async (level?: 2 | 3): Promise<HTMLElement> => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PostCard);
    fixture.componentRef.setInput('post', await firstPost());
    if (level) fixture.componentRef.setInput('headingLevel', level);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('usa h3 por padrão (dentro de seções com h2)', async () => {
    const el = await render();
    expect(el.querySelector('h3.card__title')).not.toBeNull();
    expect(el.querySelector('h2')).toBeNull();
  });

  it('usa h2 quando não há seção acima (feed), sem pular níveis', async () => {
    const el = await render(2);
    expect(el.querySelector('h2.card__title a')).not.toBeNull();
    expect(el.querySelector('h3')).toBeNull();
  });

  it('imagem tem alt e dimensões', async () => {
    const img = (await render()).querySelector('img')!;
    expect(img.hasAttribute('alt')).toBe(true);
    expect(img.getAttribute('width')).toBeTruthy();
    expect(img.getAttribute('height')).toBeTruthy();
  });
});
