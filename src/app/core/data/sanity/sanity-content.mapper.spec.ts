import { extractYoutubeId, portableTextToBlocks } from './sanity-content.mapper';

describe('sanity-content.mapper', () => {
  it('extrai o ID do YouTube de formatos comuns e rejeita outros', () => {
    expect(extractYoutubeId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYoutubeId('https://www.youtube.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYoutubeId('https://evil.com/watch?v=dQw4w9WgXcQ')).toBeNull();
  });

  it('ignora tipos desconhecidos e vídeos inválidos (nunca renderiza HTML bruto)', () => {
    const blocks = portableTextToBlocks([
      { _type: 'html', html: '<script>alert(1)</script>' } as never,
      { _type: 'video', url: 'https://evil.com/x' } as never,
    ]);
    expect(blocks).toEqual([]);
  });

  it('separa listas por tipo e descarta parágrafos vazios', () => {
    const li = (text: string, listItem: 'bullet' | 'number') => ({
      _type: 'block' as const, listItem, children: [{ _type: 'span' as const, text }],
    });
    const blocks = portableTextToBlocks([
      li('a', 'bullet'), li('b', 'number'),
      { _type: 'block', children: [{ _type: 'span', text: '  ' }] },
    ]);
    expect(blocks.map((b) => b.type)).toEqual(['list', 'list']);
  });

  it('aceita conteúdo nulo', () => {
    expect(portableTextToBlocks(null)).toEqual([]);
  });
});
