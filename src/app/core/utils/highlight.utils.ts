/**
 * Destaque de sintaxe leve, sem dependências. Gera tokens (nunca HTML), que o componente
 * renderiza como <span>. Cobre os formatos mais comuns em artigos técnicos; linguagens
 * desconhecidas aparecem como texto simples.
 */
export type TokenType = 'plain' | 'comment' | 'string' | 'number' | 'keyword' | 'literal' | 'tag' | 'attr' | 'function';

export interface CodeToken {
  readonly text: string;
  readonly type: TokenType;
}

interface Rule {
  readonly type: TokenType;
  readonly pattern: RegExp;
}

const words = (list: string): RegExp => new RegExp(`\\b(?:${list.split(' ').join('|')})\\b`, 'y');

const SLASH_COMMENTS: readonly Rule[] = [
  { type: 'comment', pattern: /\/\/[^\n]*/y },
  { type: 'comment', pattern: /\/\*[\s\S]*?(?:\*\/|$)/y },
];
const QUOTED_STRINGS: readonly Rule[] = [
  { type: 'string', pattern: /"(?:[^"\\\n]|\\.)*"?/y },
  { type: 'string', pattern: /'(?:[^'\\\n]|\\.)*'?/y },
];
const NUMBER: Rule = { type: 'number', pattern: /\b(?:0x[\da-fA-F]+|\d+(?:\.\d+)?(?:e[+-]?\d+)?)\b/y };
const CALL: Rule = { type: 'function', pattern: /[A-Za-z_$][\w$]*(?=\()/y };

const CLIKE: readonly Rule[] = [
  ...SLASH_COMMENTS,
  { type: 'string', pattern: /`(?:[^`\\]|\\[\s\S])*`?/y },
  ...QUOTED_STRINGS,
  NUMBER,
  {
    type: 'keyword',
    pattern: words(
      'abstract as async await break case catch class const constructor continue declare default delete do else enum export extends finally for from function get if implements import in instanceof interface let namespace new of override private protected public readonly return set static super switch this throw try type typeof var void while yield fn func pub struct impl use mod match mut package go defer chan select string number boolean any unknown never int long float double char bool byte',
    ),
  },
  { type: 'literal', pattern: words('true false null undefined NaN Infinity None nil') },
  CALL,
];

const PYTHON: readonly Rule[] = [
  { type: 'comment', pattern: /#[^\n]*/y },
  { type: 'string', pattern: /(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$))/y },
  ...QUOTED_STRINGS,
  NUMBER,
  {
    type: 'keyword',
    pattern: words(
      'and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield',
    ),
  },
  { type: 'literal', pattern: words('True False None self') },
  CALL,
];

const SHELL: readonly Rule[] = [
  { type: 'comment', pattern: /#[^\n]*/y },
  ...QUOTED_STRINGS,
  { type: 'attr', pattern: /(?<=\s)--?[A-Za-z][\w-]*/y },
  { type: 'literal', pattern: /\$\{?[A-Za-z_][\w]*\}?/y },
  NUMBER,
  {
    type: 'keyword',
    pattern: words('if then else elif fi for while do done case esac function in return export cd echo sudo npm npx git node ng'),
  },
];

const JSON_RULES: readonly Rule[] = [
  { type: 'attr', pattern: /"(?:[^"\\\n]|\\.)*"(?=\s*:)/y },
  { type: 'string', pattern: /"(?:[^"\\\n]|\\.)*"?/y },
  NUMBER,
  { type: 'literal', pattern: words('true false null') },
];

const MARKUP: readonly Rule[] = [
  { type: 'comment', pattern: /<!--[\s\S]*?(?:-->|$)/y },
  { type: 'tag', pattern: /<\/?[A-Za-z][\w:-]*/y },
  { type: 'tag', pattern: /\/?>/y },
  { type: 'attr', pattern: /[@:#*[(]?[A-Za-z][\w:.\-\])]*(?==)/y },
  ...QUOTED_STRINGS,
];

const CSS: readonly Rule[] = [
  { type: 'comment', pattern: /\/\*[\s\S]*?(?:\*\/|$)/y },
  { type: 'comment', pattern: /\/\/[^\n]*/y },
  ...QUOTED_STRINGS,
  { type: 'keyword', pattern: /@[\w-]+/y },
  { type: 'attr', pattern: /--?[A-Za-z][\w-]*(?=\s*:)/y },
  { type: 'number', pattern: /#[\da-fA-F]{3,8}\b|-?\d*\.?\d+(?:px|rem|em|%|vh|vw|s|ms|deg|fr)?/y },
  { type: 'tag', pattern: /[.#][A-Za-z_][\w-]*/y },
];

const SQL: readonly Rule[] = [
  { type: 'comment', pattern: /--[^\n]*/y },
  { type: 'comment', pattern: /\/\*[\s\S]*?(?:\*\/|$)/y },
  { type: 'string', pattern: /'(?:[^']|'')*'?/y },
  NUMBER,
  {
    type: 'keyword',
    pattern: new RegExp(
      '\\b(?:select|from|where|and|or|not|insert|into|values|update|set|delete|create|table|alter|drop|index|join|left|right|inner|outer|on|group|by|order|limit|offset|as|distinct|union|having|primary|key|default|null|returning|conflict|do|ignore|if|exists|integer|text|count)\\b',
      'iy',
    ),
  },
];

const YAML: readonly Rule[] = [
  { type: 'comment', pattern: /#[^\n]*/y },
  { type: 'attr', pattern: /[\w.-]+(?=\s*:(?:\s|$))/y },
  ...QUOTED_STRINGS,
  NUMBER,
  { type: 'literal', pattern: words('true false null yes no') },
];

const LANGUAGES: Readonly<Record<string, readonly Rule[]>> = {
  typescript: CLIKE,
  ts: CLIKE,
  tsx: CLIKE,
  javascript: CLIKE,
  js: CLIKE,
  jsx: CLIKE,
  java: CLIKE,
  csharp: CLIKE,
  cs: CLIKE,
  go: CLIKE,
  rust: CLIKE,
  php: CLIKE,
  c: CLIKE,
  cpp: CLIKE,
  python: PYTHON,
  py: PYTHON,
  bash: SHELL,
  sh: SHELL,
  shell: SHELL,
  zsh: SHELL,
  powershell: SHELL,
  json: JSON_RULES,
  html: MARKUP,
  xml: MARKUP,
  css: CSS,
  scss: CSS,
  sql: SQL,
  yaml: YAML,
  yml: YAML,
};

/** Linguagens com destaque (para mostrar o rótulo correto e testar). */
export function isHighlightable(language: string): boolean {
  return normalizeLanguage(language) in LANGUAGES;
}

function normalizeLanguage(language: string): string {
  return language.trim().toLowerCase();
}

/** Limite para não travar a página com blocos gigantes. */
const MAX_LENGTH = 20_000;

/** Quebra o código em linhas de tokens. Sem regras para a linguagem, devolve texto simples. */
export function highlight(code: string, language: string): CodeToken[][] {
  const rules = code.length <= MAX_LENGTH ? LANGUAGES[normalizeLanguage(language)] : undefined;
  const tokens: CodeToken[] = [];
  if (!rules) {
    tokens.push({ text: code, type: 'plain' });
  } else {
    let plain = '';
    let position = 0;
    const flush = () => {
      if (plain) tokens.push({ text: plain, type: 'plain' });
      plain = '';
    };
    while (position < code.length) {
      let matched: { rule: Rule; text: string } | null = null;
      for (const rule of rules) {
        rule.pattern.lastIndex = position;
        const result = rule.pattern.exec(code);
        if (result && result[0].length > 0) {
          matched = { rule, text: result[0] };
          break;
        }
      }
      if (matched) {
        flush();
        tokens.push({ text: matched.text, type: matched.rule.type });
        position += matched.text.length;
      } else {
        plain += code[position];
        position++;
      }
    }
    flush();
  }
  return splitLines(tokens);
}

/** Separa os tokens por quebra de linha (tokens multilinha viram um pedaço por linha). */
function splitLines(tokens: readonly CodeToken[]): CodeToken[][] {
  const lines: CodeToken[][] = [[]];
  for (const token of tokens) {
    const parts = token.text.split('\n');
    parts.forEach((part, index) => {
      if (index > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ text: part, type: token.type });
    });
  }
  return lines;
}
