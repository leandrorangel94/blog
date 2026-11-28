import { highlight, isHighlightable } from './highlight.utils';

const flat = (code: string, language: string) => highlight(code, language).flat();
const typeOf = (code: string, language: string, text: string) =>
  flat(code, language).find((token) => token.text === text)?.type;

describe('highlight', () => {
  it('destaca palavras-chave, strings, números, comentários e chamadas em TypeScript', () => {
    const code = "const total = sum(1, 2); // soma\nconst nome = 'Ana';";
    expect(typeOf(code, 'typescript', 'const')).toBe('keyword');
    expect(typeOf(code, 'typescript', 'sum')).toBe('function');
    expect(typeOf(code, 'ts', '1')).toBe('number');
    expect(typeOf(code, 'typescript', "'Ana'")).toBe('string');
    expect(typeOf(code, 'typescript', '// soma')).toBe('comment');
  });

  it('não destaca palavras-chave dentro de strings nem de outras palavras', () => {
    const tokens = flat("const classe = 'class';", 'typescript');
    expect(tokens.filter((t) => t.type === 'keyword').map((t) => t.text)).toEqual(['const']);
    expect(tokens.find((t) => t.text === "'class'")?.type).toBe('string');
  });

  it('preserva exatamente o texto original', () => {
    const code = 'if (a < b) {\n  return `x ${a}`;\n}\n';
    const rebuilt = highlight(code, 'js')
      .map((line) => line.map((t) => t.text).join(''))
      .join('\n');
    expect(rebuilt).toBe(code);
  });

  it('divide em linhas e mantém comentários de bloco multilinha', () => {
    const lines = highlight('/* a\nb */ x', 'css');
    expect(lines.length).toBe(2);
    expect(lines[0][0]).toEqual({ text: '/* a', type: 'comment' });
    expect(lines[1][0]).toEqual({ text: 'b */', type: 'comment' });
  });

  it('suporta HTML, JSON, shell, SQL e YAML', () => {
    expect(typeOf('<div class="a">', 'html', '<div')).toBe('tag');
    expect(typeOf('<div class="a">', 'html', 'class')).toBe('attr');
    expect(typeOf('{"a": true}', 'json', '"a"')).toBe('attr');
    expect(typeOf('{"a": true}', 'json', 'true')).toBe('literal');
    expect(typeOf('npm install --save', 'bash', '--save')).toBe('attr');
    expect(typeOf('SELECT 1 FROM t', 'sql', 'SELECT')).toBe('keyword');
    expect(typeOf('chave: valor', 'yaml', 'chave')).toBe('attr');
  });

  it('linguagem desconhecida vira texto simples, sem erro', () => {
    expect(isHighlightable('brainfuck')).toBe(false);
    expect(highlight('abc', 'brainfuck')).toEqual([[{ text: 'abc', type: 'plain' }]]);
  });

  it('não trava com entrada grande', () => {
    const big = 'a'.repeat(50_000);
    expect(highlight(big, 'ts')[0][0].type).toBe('plain');
  });
});
