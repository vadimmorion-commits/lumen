export type MathAst =
  | { kind: 'num'; value: string }
  | { kind: 'sym'; name: string; sub?: string }
  | { kind: 'const'; name: 'pi' }
  | { kind: 'unary'; op: '-' | '+'; arg: MathAst }
  | { kind: 'binary'; op: '+' | '-' | '*' | '/' | '^'; left: MathAst; right: MathAst }
  | { kind: 'func'; name: 'sqrt' | 'abs' | 'sin' | 'cos' | 'tan'; arg: MathAst }
  | { kind: 'compare'; op: '=' | '<' | '>' | '<=' | '>=' | '!='; left: MathAst; right: MathAst };

export interface ParseError {
  message: string;
  position: number; // 1-indexed character position
  token?: string;
}

export interface ParseResult {
  ast: MathAst | null;
  error: ParseError | null;
  symbols: string[];
}

type Token =
  | { type: 'num'; value: string; pos: number }
  | { type: 'ident'; value: string; pos: number }
  | { type: 'op'; value: string; pos: number }
  | { type: 'cmp'; value: '=' | '<' | '>' | '<=' | '>=' | '!='; pos: number }
  | { type: 'lparen'; pos: number }
  | { type: 'rparen'; pos: number }
  | { type: 'eof'; pos: number };

const FUNCTIONS = new Set(['sqrt', 'abs', 'sin', 'cos', 'tan']);

export function normalizeFormulaInput(raw: string): string {
  return raw
    .replace(/−/g, '-')
    .replace(/×/g, '*')
    .replace(/·/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, 'pi')
    .replace(/√\(/g, 'sqrt(')
    .replace(/√([a-zA-Z0-9_]+)/g, 'sqrt($1)')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/≠/g, '!=')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/,/g, '.');
}

function tokenize(src: string): { tokens: Token[]; error: ParseError | null } {
  const tokens: Token[] = [];
  let i = 0;

  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    const pos = i + 1;

    // Two-character comparison operators
    const two = src.slice(i, i + 2);
    if (two === '<=' || two === '>=' || two === '!=') {
      tokens.push({ type: 'cmp', value: two, pos });
      i += 2;
      continue;
    }
    if (ch === '=' || ch === '<' || ch === '>') {
      tokens.push({ type: 'cmp', value: ch, pos });
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'lparen', pos });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen', pos });
      i++;
      continue;
    }
    if ('+-*/^'.includes(ch)) {
      tokens.push({ type: 'op', value: ch, pos });
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let j = i;
      let dots = 0;
      while (j < src.length && /[0-9.]/.test(src[j])) {
        if (src[j] === '.') dots++;
        j++;
      }
      if (dots > 1) {
        return {
          tokens: [],
          error: {
            message: `Лишняя десятичная точка, символ ${pos}`,
            position: pos,
            token: src.slice(i, j),
          },
        };
      }
      const numVal = src.slice(i, j);
      if (numVal === '.') {
        return {
          tokens: [],
          error: {
            message: `Ожидалась цифра рядом с точкой, символ ${pos}`,
            position: pos,
            token: '.',
          },
        };
      }
      tokens.push({ type: 'num', value: numVal, pos });
      i = j;
      continue;
    }
    if (/[a-zA-Zа-яА-ЯёЁіїєІЇЄ]/.test(ch)) {
      let j = i;
      while (j < src.length && /[a-zA-Zа-яА-ЯёЁіїєІЇЄ0-9_]/.test(src[j])) {
        j++;
      }
      const val = src.slice(i, j);
      tokens.push({ type: 'ident', value: val, pos });
      i = j;
      continue;
    }

    return {
      tokens: [],
      error: {
        message: `Недопустимый символ «${ch}», символ ${pos}`,
        position: pos,
        token: ch,
      },
    };
  }

  tokens.push({ type: 'eof', pos: src.length + 1 });
  return { tokens, error: null };
}

function splitSubscript(raw: string): { name: string; sub?: string } {
  const mUnderscore = raw.match(/^([a-zA-Zа-яА-ЯёЁіїєІЇЄ]+)_([a-zA-Z0-9]+)$/);
  if (mUnderscore) return { name: mUnderscore[1], sub: mUnderscore[2] };
  const mTrailingNum = raw.match(/^([a-zA-Z])([0-9]+)$/);
  if (mTrailingNum) return { name: mTrailingNum[1], sub: mTrailingNum[2] };
  return { name: raw };
}

/** Insert implicit multiplication tokens (e.g. 2x -> 2*x, 2(x+1) -> 2*(x+1), x(y) -> x*(y)) */
function insertImplicitMul(tokens: Token[]): Token[] {
  const out: Token[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const cur = tokens[i];
    out.push(cur);
    const next = tokens[i + 1];
    if (!next || next.type === 'eof') continue;

    const curCanEnd =
      cur.type === 'num' ||
      cur.type === 'rparen' ||
      (cur.type === 'ident' && !FUNCTIONS.has(cur.value.toLowerCase()));
    const nextCanStart =
      next.type === 'ident' || next.type === 'lparen' || next.type === 'num';

    // Don't multiply ident immediately followed by '(' if it's a known function
    if (cur.type === 'ident' && FUNCTIONS.has(cur.value.toLowerCase()) && next.type === 'lparen') {
      continue;
    }
    if (curCanEnd && nextCanStart && !(cur.type === 'num' && next.type === 'num')) {
      out.push({ type: 'op', value: '*', pos: next.pos });
    }
  }
  return out;
}

export function parseMathFormula(rawInput: string, expectCompare?: 'eq' | 'ineq' | 'any'): ParseResult {
  const src = normalizeFormulaInput(rawInput).trim();
  if (!src) {
    return { ast: null, error: null, symbols: [] };
  }

  const lex = tokenize(src);
  if (lex.error) {
    return { ast: null, error: lex.error, symbols: [] };
  }

  const tokens = insertImplicitMul(lex.tokens);
  let idx = 0;
  const symSet = new Set<string>();

  const peek = () => tokens[idx];
  const consume = () => tokens[idx++];

  const parsePrimary = (): MathAst | ParseError => {
    const tok = peek();
    if (tok.type === 'num') {
      consume();
      return { kind: 'num', value: tok.value };
    }
    if (tok.type === 'ident') {
      consume();
      const lower = tok.value.toLowerCase();
      if (lower === 'pi') {
        return { kind: 'const', name: 'pi' };
      }
      if (FUNCTIONS.has(lower)) {
        const next = peek();
        if (next.type !== 'lparen') {
          return {
            message: `После «${tok.value}» ожидается «(», символ ${next.pos}`,
            position: next.pos,
            token: tok.value,
          };
        }
        consume(); // '('
        const inner = parseAdd();
        if ('message' in inner) return inner;
        const close = peek();
        if (close.type !== 'rparen') {
          return {
            message: `Пропущена закрывающая скобка «)» для ${tok.value}(...), символ ${close.pos}`,
            position: close.pos,
          };
        }
        consume(); // ')'
        return { kind: 'func', name: lower as 'sqrt' | 'abs' | 'sin' | 'cos' | 'tan', arg: inner };
      }
      const { name, sub } = splitSubscript(tok.value);
      symSet.add(sub ? `${name}_${sub}` : name);
      return { kind: 'sym', name, sub };
    }
    if (tok.type === 'lparen') {
      const openPos = tok.pos;
      consume();
      if (peek().type === 'rparen') {
        return {
          message: `Пустые скобки «()», символ ${openPos}`,
          position: openPos,
        };
      }
      const inner = parseAdd();
      if ('message' in inner) return inner;
      const close = peek();
      if (close.type !== 'rparen') {
        return {
          message: `Не закрыта скобка «(», ожидалась «)», символ ${close.pos}`,
          position: close.pos,
        };
      }
      consume();
      return inner;
    }
    if (tok.type === 'rparen') {
      return {
        message: `Лишняя скобка «)», символ ${tok.pos}`,
        position: tok.pos,
      };
    }
    if (tok.type === 'eof') {
      return {
        message: `Незавершённое выражение, символ ${tok.pos}`,
        position: tok.pos,
      };
    }
    return {
      message: `Неожиданный элемент, символ ${tok.pos}`,
      position: tok.pos,
    };
  };

  const parseUnary = (): MathAst | ParseError => {
    const tok = peek();
    if (tok.type === 'op' && (tok.value === '-' || tok.value === '+')) {
      consume();
      const arg = parseUnary();
      if ('message' in arg) return arg;
      return { kind: 'unary', op: tok.value, arg };
    }
    return parsePrimary();
  };

  const parsePower = (): MathAst | ParseError => {
    const base = parseUnary();
    if ('message' in base) return base;
    const tok = peek();
    if (tok.type === 'op' && tok.value === '^') {
      consume();
      const exp = parsePower();
      if ('message' in exp) return exp;
      return { kind: 'binary', op: '^', left: base, right: exp };
    }
    return base;
  };

  const parseMul = (): MathAst | ParseError => {
    let left = parsePower();
    if ('message' in left) return left;
    while (peek().type === 'op' && (peek() as { value: string }).value.match(/^[*/]$/)) {
      const opTok = consume() as { type: 'op'; value: '*' | '/'; pos: number };
      const right = parsePower();
      if ('message' in right) return right;
      left = { kind: 'binary', op: opTok.value, left, right };
    }
    return left;
  };

  const parseAdd = (): MathAst | ParseError => {
    let left = parseMul();
    if ('message' in left) return left;
    while (peek().type === 'op' && (peek() as { value: string }).value.match(/^[+-]$/)) {
      const opTok = consume() as { type: 'op'; value: '+' | '-'; pos: number };
      const right = parseMul();
      if ('message' in right) return right;
      left = { kind: 'binary', op: opTok.value, left, right };
    }
    return left;
  };

  const left = parseAdd();
  if ('message' in left) {
    return { ast: null, error: left, symbols: Array.from(symSet) };
  }

  let root: MathAst = left;
  const cmpTok = peek();
  if (cmpTok.type === 'cmp') {
    consume();
    const right = parseAdd();
    if ('message' in right) {
      return { ast: null, error: right, symbols: Array.from(symSet) };
    }
    root = { kind: 'compare', op: cmpTok.value, left, right };
  }

  const endTok = peek();
  if (endTok.type !== 'eof') {
    if (endTok.type === 'rparen') {
      return {
        ast: null,
        error: { message: `Лишняя скобка «)», символ ${endTok.pos}`, position: endTok.pos },
        symbols: Array.from(symSet),
      };
    }
    if (endTok.type === 'cmp') {
      return {
        ast: null,
        error: {
          message: `Двойной знак сравнения «${endTok.value}», символ ${endTok.pos}`,
          position: endTok.pos,
        },
        symbols: Array.from(symSet),
      };
    }
    return {
      ast: null,
      error: { message: `Лишний фрагмент в формуле, символ ${endTok.pos}`, position: endTok.pos },
      symbols: Array.from(symSet),
    };
  }

  if (expectCompare === 'eq' && root.kind === 'compare' && root.op !== '=') {
    return {
      ast: root,
      error: {
        message: `В поле «Уравнения» ожидается знак «=», символ ${cmpTok.pos}`,
        position: cmpTok.pos,
      },
      symbols: Array.from(symSet),
    };
  }
  if (expectCompare === 'ineq' && root.kind === 'compare' && root.op === '=') {
    return {
      ast: root,
      error: {
        message: `В поле «Неравенства» ожидается <, >, ≤ или ≥, символ ${cmpTok.pos}`,
        position: cmpTok.pos,
      },
      symbols: Array.from(symSet),
    };
  }
  if (expectCompare === 'eq' && root.kind !== 'compare') {
    return {
      ast: root,
      error: {
        message: `В уравнении не хватает знака «=», символ ${endTok.pos}`,
        position: Math.max(1, src.length),
      },
      symbols: Array.from(symSet),
    };
  }
  if (expectCompare === 'ineq' && root.kind !== 'compare') {
    return {
      ast: root,
      error: {
        message: `В неравенстве не хватает знака <, >, ≤ или ≥, символ ${endTok.pos}`,
        position: Math.max(1, src.length),
      },
      symbols: Array.from(symSet),
    };
  }

  return { ast: root, error: null, symbols: Array.from(symSet) };
}

/** Check whether a value string parses cleanly as a finite real number */
export function parseNumericValue(raw: string): { valid: boolean; value: number } {
  const s = raw.trim().replace(/−/g, '-').replace(',', '.');
  if (!s) return { valid: false, value: NaN };
  // Allow simple fractions like "3/4"
  const frac = s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if (frac) {
    const den = Number(frac[2]);
    if (den === 0) return { valid: false, value: NaN };
    return { valid: true, value: Number(frac[1]) / den };
  }
  if (!/^-?\d+(?:\.\d+)?$/.test(s)) return { valid: false, value: NaN };
  const num = Number(s);
  return { valid: Number.isFinite(num), value: num };
}

/** Safely evaluate a parsed MathAst given variable bindings */
export function evalMathAst(ast: MathAst, env: Record<string, number>): number {
  switch (ast.kind) {
    case 'num':
      return Number(ast.value);
    case 'const':
      return Math.PI;
    case 'sym': {
      const key = ast.sub ? `${ast.name}_${ast.sub}` : ast.name;
      if (env[key] !== undefined) return env[key];
      if (env[ast.name] !== undefined) return env[ast.name];
      return NaN;
    }
    case 'unary': {
      const v = evalMathAst(ast.arg, env);
      return ast.op === '-' ? -v : v;
    }
    case 'binary': {
      const l = evalMathAst(ast.left, env);
      const r = evalMathAst(ast.right, env);
      if (ast.op === '+') return l + r;
      if (ast.op === '-') return l - r;
      if (ast.op === '*') return l * r;
      if (ast.op === '/') return r === 0 ? NaN : l / r;
      return Math.pow(l, r);
    }
    case 'func': {
      const v = evalMathAst(ast.arg, env);
      if (ast.name === 'sqrt') return v < 0 ? NaN : Math.sqrt(v);
      if (ast.name === 'abs') return Math.abs(v);
      if (ast.name === 'sin') return Math.sin(v);
      if (ast.name === 'cos') return Math.cos(v);
      return Math.tan(v);
    }
    case 'compare':
      return evalMathAst(ast.left, env) - evalMathAst(ast.right, env);
  }
}

/** Render a plain symbol name with nice unicode subscript (x_1 -> x₁) */
export function formatPrettySymbol(sym: string): string {
  const subs: Record<string, string> = {
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
    '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
    a: 'ₐ', e: 'ₑ', i: 'ᵢ', n: 'ₙ', x: 'ₓ',
  };
  const { name, sub } = splitSubscript(sym);
  if (!sub) return name === 'pi' ? 'π' : name;
  const subStr = sub
    .split('')
    .map((c) => subs[c.toLowerCase()] ?? c)
    .join('');
  return `${name}${subStr}`;
}
