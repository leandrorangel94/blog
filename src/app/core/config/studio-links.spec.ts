import { resolveStatus } from '../models/admin.model';
import { studioCreatePostUrl, studioEditPostUrl, studioHomeUrl } from './studio-links';

describe('studio-links', () => {
  const base = 'https://meu-blog.sanity.studio';

  it('monta os links de criação, edição e home do Studio', () => {
    expect(studioHomeUrl(base)).toBe('https://meu-blog.sanity.studio/');
    expect(studioCreatePostUrl(base)).toBe('https://meu-blog.sanity.studio/intent/create/template=post;type=post/');
    expect(studioEditPostUrl('abc 1', base)).toBe('https://meu-blog.sanity.studio/intent/edit/id=abc%201;type=post/');
  });

  it('resolveStatus: data futura = agendado, passada = publicado', () => {
    const now = Date.parse('2026-11-28T00:00:00Z');
    expect(resolveStatus('2027-01-01T00:00:00Z', now)).toBe('scheduled');
    expect(resolveStatus('2026-01-01T00:00:00Z', now)).toBe('published');
  });
});
