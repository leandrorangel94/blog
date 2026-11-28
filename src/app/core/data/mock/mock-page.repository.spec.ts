import { firstValueFrom } from 'rxjs';
import { MockPageRepository } from './mock-page.repository';

describe('MockPageRepository (modo demonstração)', () => {
  it('traz as três páginas do menu, identificadas como exemplo', async () => {
    const repo = new MockPageRepository();
    for (const slug of ['sobre', 'contato', 'privacidade']) {
      const page = await firstValueFrom(repo.getBySlug(slug));
      expect(page?.slug).toBe(slug);
      expect(JSON.stringify(page?.content)).toContain('EXEMPLO');
    }
    expect(await firstValueFrom(repo.getBySlug('outra'))).toBeNull();
  });
});
