import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { MockPostRepository } from '../../../core/data/mock/mock-post.repository';
import { Post } from '../../../core/models/post.model';
import { PostMeta } from './post-meta';

describe('PostMeta', () => {
  const render = async (views: number): Promise<string> => {
    const page = await firstValueFrom(new MockPostRepository().list({}));
    const post: Post = { ...page.items[0], views };
    const fixture = TestBed.createComponent(PostMeta);
    fixture.componentRef.setInput('post', post);
    await fixture.whenStable();
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).textContent ?? '';
  };

  it('usa o singular com 1 visualização', async () => {
    const text = await render(1);
    expect(text).toContain('1 visualização');
    expect(text).not.toContain('1 visualizações');
  });

  it('usa o plural com mais de uma visualização', async () => {
    expect(await render(2)).toContain('2 visualizações');
  });

  it('não mostra visualizações quando não há contagem', async () => {
    expect(await render(0)).not.toContain('visualiza');
  });
});
