import { ContentBlock } from '../models/content.model';
import {
  buildToc,
  estimateReadingTime,
  isExternalHref,
  isSafeHref,
  isValidYoutubeId,
  normalize,
  slugify,
} from './content.utils';

describe('content.utils', () => {
  it('slugify remove acentos e símbolos', () => {
    expect(slugify('Acessibilidade começa no HTML!')).toBe('acessibilidade-comeca-no-html');
  });

  it('normalize ignora acentos e caixa', () => {
    expect(normalize('Ação')).toBe('acao');
  });

  it('buildToc gera ids únicos para títulos repetidos', () => {
    const content: ContentBlock[] = [
      { type: 'heading', level: 2, text: 'Introdução' },
      { type: 'paragraph', children: [{ text: 'x' }] },
      { type: 'heading', level: 3, text: 'Introdução' },
    ];
    expect(buildToc(content).map((i) => i.id)).toEqual(['introducao', 'introducao-2']);
  });

  it('estimateReadingTime tem mínimo de 1 minuto e cresce com o texto', () => {
    const short: ContentBlock[] = [{ type: 'paragraph', children: [{ text: 'oi' }] }];
    const long: ContentBlock[] = [{ type: 'paragraph', children: [{ text: 'palavra '.repeat(450) }] }];
    expect(estimateReadingTime(short)).toBe(1);
    expect(estimateReadingTime(long)).toBe(3);
  });

  it('isSafeHref bloqueia esquemas perigosos', () => {
    expect(isSafeHref('javascript:alert(1)')).toBe(false);
    expect(isSafeHref('//evil.com')).toBe(false);
    expect(isSafeHref('https://angular.dev')).toBe(true);
    expect(isSafeHref('/categorias')).toBe(true);
    expect(isSafeHref('/\\evil.com')).toBe(false);
    expect(isSafeHref('data:text/html,<script>1</script>')).toBe(false);
    expect(isSafeHref(' javascript:alert(1)')).toBe(false);
    expect(isSafeHref('JaVaScRiPt:alert(1)')).toBe(false);
    expect(isSafeHref('mailto:a@b.com')).toBe(true);
    expect(isExternalHref('https://angular.dev')).toBe(true);
  });

  it('valida IDs de vídeo do YouTube', () => {
    expect(isValidYoutubeId('dQw4w9WgXcQ')).toBe(true);
    expect(isValidYoutubeId('"><script>')).toBe(false);
  });
});
