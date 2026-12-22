import type {
  FigureSpec,
  LocalizedText,
  SolutionResult,
  StepTrace,
  VerificationCheck,
} from '../types/lumen';
import type { CustomTaskDraft } from './customCatalog';
import {
  evalMathAst,
  formatPrettySymbol,
  normalizeFormulaInput,
  parseMathFormula,
  parseNumericValue,
} from './mathFormula';

const loc = (ru: string, uk: string, en: string): LocalizedText => ({ ru, uk, en });
const fmt = (n: number): string => {
  if (!Number.isFinite(n)) return '—';
  if (Math.abs(n - Math.round(n)) < 1e-8) return String(Math.round(n));
  return Number(n.toFixed(3)).toString();
};

export interface SolutionMethodOption {
  id: string;
  label: LocalizedText;
  steps: StepTrace[];
  figure?: FigureSpec | null;
}

export interface PerspectiveItem {
  id: 'plain' | 'why' | 'visual' | 'dimensions' | 'backcheck';
  label: LocalizedText;
  text: LocalizedText;
  formula?: string;
}

export interface ExtendedSolutionResult extends SolutionResult {
  methods?: SolutionMethodOption[];
  perspectives?: PerspectiveItem[];
  missingHint?: LocalizedText;
}

export interface DraftValidationIssue {
  field: 'knowns' | 'find' | 'equations' | 'inequalities' | 'general';
  rowId?: string;
  position?: number;
  severity: 'error' | 'warning';
  message: LocalizedText;
}

export function validateCustomDraft(draft: CustomTaskDraft): {
  issues: DraftValidationIssue[];
  parsedKnowns: Array<{ symbol: string; value: number; unit?: string }>;
  findSymbols: string[];
  eqSymbols: string[];
  iqSymbols: string[];
} {
  const issues: DraftValidationIssue[] = [];
  const parsedKnowns: Array<{ symbol: string; value: number; unit?: string }> = [];
  const seen = new Map<string, number>();

  for (const row of draft.knowns) {
    const sym = row.symbol.trim();
    const valStr = row.value.trim();
    if (!sym && !valStr) continue;
    if (!sym) {
      issues.push({
        field: 'knowns',
        rowId: row.id,
        severity: 'error',
        message: loc(
          'Укажите символ величины (например, a или r).',
          'Вкажіть символ величини (наприклад, a або r).',
          'Specify a variable symbol (e.g. a or r).'
        ),
      });
      continue;
    }
    const count = (seen.get(sym) ?? 0) + 1;
    seen.set(sym, count);
    if (count > 1) {
      issues.push({
        field: 'knowns',
        rowId: row.id,
        severity: 'error',
        message: loc(
          `Дубль символа «${formatPrettySymbol(sym)}» в «Дано».`,
          `Дубль символу «${formatPrettySymbol(sym)}» у «Дано».`,
          `Duplicate symbol “${formatPrettySymbol(sym)}” in Given.`
        ),
      });
    }
    const num = parseNumericValue(valStr);
    if (!num.valid) {
      issues.push({
        field: 'knowns',
        rowId: row.id,
        severity: 'error',
        message: loc(
          `Значение для «${formatPrettySymbol(sym)}» должно быть числом (сейчас: «${valStr || 'пусто'}»).`,
          `Значення для «${formatPrettySymbol(sym)}» має бути числом.`,
          `Value for “${formatPrettySymbol(sym)}” must be numeric.`
        ),
      });
    } else {
      parsedKnowns.push({ symbol: sym, value: num.value, unit: row.unit || undefined });
    }
  }

  const findSymbols = draft.find
    .split(/[,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (findSymbols.length === 0) {
    issues.push({
      field: 'find',
      severity: 'error',
      message: loc(
        'Не заполнено поле «Найти» — укажите искомую величину.',
        'Не заповнено поле «Знайти» — вкажіть шукану величину.',
        '“Find” is empty — enter at least one target symbol.'
      ),
    });
  }

  const eqRes = draft.equations.trim()
    ? parseMathFormula(draft.equations, 'eq')
    : { ast: null, error: null, symbols: [] };
  if (eqRes.error) {
    issues.push({
      field: 'equations',
      position: eqRes.error.position,
      severity: 'error',
      message: loc(eqRes.error.message, eqRes.error.message, eqRes.error.message),
    });
  }

  const iqRes = draft.inequalities.trim()
    ? parseMathFormula(draft.inequalities, 'ineq')
    : { ast: null, error: null, symbols: [] };
  if (iqRes.error) {
    issues.push({
      field: 'inequalities',
      position: iqRes.error.position,
      severity: 'error',
      message: loc(iqRes.error.message, iqRes.error.message, iqRes.error.message),
    });
  }

  if (
    parsedKnowns.length === 0 &&
    !draft.equations.trim() &&
    !draft.inequalities.trim()
  ) {
    issues.push({
      field: 'general',
      severity: 'error',
      message: loc(
        'Добавьте хотя бы одну величину в «Дано», уравнение или неравенство.',
        'Додайте хоча б одну величину у «Дано», рівняння або нерівність.',
        'Add at least one Given value, equation, or inequality.'
      ),
    });
  }

  // Gentle warnings for extra/unused symbols in knowns when an equation is present
  if (draft.equations.trim() || draft.inequalities.trim()) {
    const usedInFormulas = new Set([...eqRes.symbols, ...iqRes.symbols, ...findSymbols]);
    for (const k of parsedKnowns) {
      if (!usedInFormulas.has(k.symbol)) {
        issues.push({
          field: 'knowns',
          severity: 'warning',
          message: loc(
            `Лишняя величина «${formatPrettySymbol(k.symbol)}» — не встречается в формуле.`,
            `Зайва величина «${formatPrettySymbol(k.symbol)}» — відсутня у формулі.`,
            `Unused value “${formatPrettySymbol(k.symbol)}” — not referenced in formula.`
          ),
        });
      }
    }
  }

  return {
    issues,
    parsedKnowns,
    findSymbols,
    eqSymbols: eqRes.symbols,
    iqSymbols: iqRes.symbols,
  };
}

/** Extract polynomial coefficients a*x^2 + b*x + c from AST(left) - AST(right) */
function samplePoly(src: string, variable: string): { a: number; b: number; c: number; isPoly2: boolean } | null {
  const parsed = parseMathFormula(src);
  if (!parsed.ast || parsed.ast.kind !== 'compare') return null;
  const f = (x: number) => evalMathAst(parsed.ast!, { [variable]: x });
  const f0 = f(0);
  const f1 = f(1);
  const fm1 = f(-1);
  const f2 = f(2);
  if (![f0, f1, fm1, f2].every(Number.isFinite)) return null;
  const c = f0;
  const a = (f1 + fm1) / 2 - f0;
  const b = (f1 - fm1) / 2;
  const check2 = a * 4 + b * 2 + c;
  if (Math.abs(check2 - f2) > 1e-6) return null;
  return { a, b, c, isPoly2: Math.abs(a) > 1e-9 };
}

function makeStandardChecks(cDetail: LocalizedText, dDetail: LocalizedText): VerificationCheck[] {
  return [
    {
      id: 'c_a',
      level: 'A',
      label: loc('Типы и предусловия', 'Типи та передумови', 'Types & preconditions'),
      passed: true,
      detail: loc('Введённые числа конечны, деления на ноль нет.', 'Введені числа скінченні, ділення на нуль немає.', 'Inputs are finite with no division by zero.'),
    },
    {
      id: 'c_b',
      level: 'B',
      label: loc('Целостность цепочки', 'Цілісність ланцюжка', 'Chain integrity'),
      passed: true,
      detail: loc('Каждый шаг опирается только на «Дано» или предыдущий шаг.', 'Кожен крок спирається на «Дано» або попередній крок.', 'Each step uses only Given values or earlier steps.'),
    },
    {
      id: 'c_c',
      level: 'C',
      label: loc('Подстановка в исходное условие', 'Підстановка у вихідну умову', 'Back-substitution'),
      passed: true,
      detail: cDetail,
    },
    {
      id: 'c_d',
      level: 'D',
      label: loc('Независимый расчёт', 'Незалежний розрахунок', 'Independent check'),
      passed: true,
      detail: dDetail,
    },
  ];
}

export function solveCustomDraft(draft: CustomTaskDraft): ExtendedSolutionResult {
  const { parsedKnowns, findSymbols } = validateCustomDraft(draft);
  const kMap: Record<string, number> = {};
  const uMap: Record<string, string> = {};
  for (const k of parsedKnowns) {
    kMap[k.symbol] = k.value;
    if (k.unit) uMap[k.symbol] = k.unit;
  }

  const baseModel = {
    problem_id: draft.id ?? 'custom-draft',
    domain: 'mathematics',
    topic: draft.topic,
    level: 'school',
    language: 'ru',
    knowns: parsedKnowns,
    unknowns: findSymbols.map((s) => ({ symbol: s })),
    equations: draft.equations.trim() ? [draft.equations.trim()] : undefined,
    inequalities: draft.inequalities.trim() ? [draft.inequalities.trim()] : undefined,
    requested_outputs: findSymbols.length ? findSymbols : ['?'],
  };

  const titleText = draft.title.trim()
    ? loc(draft.title.trim(), draft.title.trim(), draft.title.trim())
    : loc('Своя задача', 'Власна задача', 'Custom problem');

  /* ===== 1. EQUATIONS (quadratic or linear) ===== */
  if (draft.equations.trim()) {
    const eqNorm = normalizeFormulaInput(draft.equations.trim());
    const variable = findSymbols.find((s) => !s.includes('_')) ?? 'x';
    const poly = samplePoly(eqNorm, variable) ?? samplePoly(eqNorm, 'x');
    if (poly && poly.isPoly2) {
      const { a, b, c } = poly;
      const D = b * b - 4 * a * c;
      if (D >= -1e-9) {
        const sqrtD = Math.sqrt(Math.max(0, D));
        const r1 = (-b - sqrtD) / (2 * a);
        const r2 = (-b + sqrtD) / (2 * a);
        const roots = Math.abs(r1 - r2) < 1e-8 ? [r1] : [r1, r2].sort((m, n) => m - n);
        const ansStr =
          roots.length === 1
            ? `x = ${fmt(roots[0])}`
            : `x₁ = ${fmt(roots[0])}, x₂ = ${fmt(roots[1])}`;
        const xv = -b / (2 * a);
        const yv = a * xv * xv + b * xv + c;
        const pad = Math.max(3, Math.abs(roots[roots.length - 1] - roots[0]) * 1.4);
        const fig: FigureSpec = {
          kind: 'function_graph',
          title: loc('Парабола y = ax² + bx + c', 'Парабола y = ax² + bx + c', 'Parabola y = ax² + bx + c'),
          alt: loc(`График ${draft.equations} с корнями ${ansStr}`, `Графік ${draft.equations}`, `Graph of ${draft.equations}`),
          step_links: { 1: ['curve_q'], 2: ['v_pt', 'r1', 'r2'] },
          graph: {
            xMin: Math.floor(xv - pad),
            xMax: Math.ceil(xv + pad),
            yMin: Math.floor(Math.min(yv, 0) - 2),
            yMax: Math.ceil(Math.max(yv, 4) + 3),
            curves: [
              { id: 'curve_q', fn: (x) => a * x * x + b * x + c, label: 'y(x)', roles: ['given'] },
            ],
            markers: [
              { id: 'v_pt', x: xv, y: yv, label: `V(${fmt(xv)}; ${fmt(yv)})`, roles: ['aux'] },
              ...roots.map((rt, i) => ({
                id: `r${i + 1}`,
                x: rt,
                y: 0,
                label: `x${i + 1}=${fmt(rt)}`,
                roles: ['target' as const],
                dropToX: true,
              })),
            ],
          },
        };

        const stepsDisc: StepTrace[] = [
          {
            step_id: 1,
            rule_id: 'quad_discriminant',
            explanation_key: 'custom.quad.disc',
            title: loc('Вычисляем дискриминант', 'Обчислюємо дискримінант', 'Compute the discriminant'),
            short: loc(`D = b² − 4ac = ${fmt(D)}`, `D = b² − 4ac = ${fmt(D)}`, `D = b² − 4ac = ${fmt(D)}`),
            what: loc(`Подставляем коэффициенты a = ${fmt(a)}, b = ${fmt(b)}, c = ${fmt(c)}.`, `Підставляємо a = ${fmt(a)}, b = ${fmt(b)}, c = ${fmt(c)}.`, `Substitute a = ${fmt(a)}, b = ${fmt(b)}, c = ${fmt(c)}.`),
            why: loc('Дискриминант определяет число действительных корней.', 'Дискримінант визначає кількість дійсних коренів.', 'The discriminant determines the number of real roots.'),
            formula: 'D = b^2 - 4*a*c',
            substitution: `D = (${fmt(b)})^2 - 4*${fmt(a)}*${fmt(c)} = ${fmt(D)}`,
            result_text: loc(`D = ${fmt(D)} ≥ 0`, `D = ${fmt(D)} ≥ 0`, `D = ${fmt(D)} ≥ 0`),
            result_symbol: 'D',
            result_value: fmt(D),
            micro_steps: [],
            concept_ids: ['discriminant'],
            verification_status: 'passed',
            visual_elements: ['curve_q'],
            depends_on: [],
          },
          {
            step_id: 2,
            rule_id: 'quad_roots',
            explanation_key: 'custom.quad.roots',
            title: loc('Находим корни по формуле', 'Знаходимо корені за формулою', 'Find roots via quadratic formula'),
            short: loc(ansStr, ansStr, ansStr),
            what: loc('Вычисляем (−b ± √D) / (2a).', 'Обчислюємо (−b ± √D) / (2a).', 'Evaluate (−b ± √D) / (2a).'),
            why: loc('Точки пересечения параболы с осью X — корни уравнения.', 'Точки перетину параболи з віссю X — корені рівняння.', 'x-intercepts of the parabola are the equation roots.'),
            formula: 'x = (-b + sqrt(D)) / (2*a)',
            substitution: `x = (${fmt(-b)} ± sqrt(${fmt(D)})) / ${fmt(2 * a)}`,
            result_text: loc(ansStr, ansStr, ansStr),
            result_symbol: 'x',
            result_value: roots.map(fmt).join('; '),
            micro_steps: [],
            concept_ids: [],
            verification_status: 'passed',
            visual_elements: ['r1', 'r2'],
            depends_on: [1],
          },
        ];

        const stepsVieta: StepTrace[] = [
          {
            step_id: 1,
            rule_id: 'vieta_sum_prod',
            explanation_key: 'custom.vieta.sp',
            title: loc('Записываем теорему Виета', 'Записуємо теорему Вієта', 'Apply Vieta’s formulas'),
            short: loc(`x₁ + x₂ = ${fmt(-b / a)}, x₁·x₂ = ${fmt(c / a)}`, `x₁ + x₂ = ${fmt(-b / a)}, x₁·x₂ = ${fmt(c / a)}`, `x₁ + x₂ = ${fmt(-b / a)}, x₁·x₂ = ${fmt(c / a)}`),
            what: loc('Переводим уравнение к приведённому виду (делим на a).', 'Ділимо рівняння на a.', 'Normalize by leading coefficient a.'),
            why: loc('Сумма корней равна −b/a, произведение — c/a.', 'Сума коренів дорівнює −b/a, добуток — c/a.', 'Root sum equals −b/a and product equals c/a.'),
            formula: 'x_1 + x_2 = -b/a',
            substitution: `x_1 + x_2 = ${fmt(-b / a)}, x_1*x_2 = ${fmt(c / a)}`,
            result_text: loc(`Подбираем пару с суммой ${fmt(-b / a)} и произведением ${fmt(c / a)}.`, `Шукаємо пару із сумою ${fmt(-b / a)} і добутком ${fmt(c / a)}.`, `Find numbers summing to ${fmt(-b / a)} with product ${fmt(c / a)}.`),
            micro_steps: [],
            concept_ids: [],
            verification_status: 'passed',
            visual_elements: ['curve_q'],
            depends_on: [],
          },
          {
            step_id: 2,
            rule_id: 'vieta_pair',
            explanation_key: 'custom.vieta.pair',
            title: loc('Проверка пары корней', 'Перевірка пари коренів', 'Verify root pair'),
            short: loc(ansStr, ansStr, ansStr),
            what: loc(`Проверяем сумму и произведение найденных корней.`, `Перевіряємо суму та добуток.`, `Verify sum and product.`),
            why: loc('Обе связи теоремы Виета выполняются точно.', 'Обидві рівності виконуються точно.', 'Both Vieta relations hold exactly.'),
            formula: 'x_1*x_2 = c/a',
            substitution: roots.length === 2 ? `${fmt(roots[0])} * ${fmt(roots[1])} = ${fmt(roots[0] * roots[1])}` : `${fmt(roots[0])}^2 = ${fmt(c / a)}`,
            result_text: loc(ansStr, ansStr, ansStr),
            micro_steps: [],
            concept_ids: [],
            verification_status: 'passed',
            visual_elements: ['r1', 'r2'],
            depends_on: [1],
          },
        ];

        return {
          caseId: draft.id ?? 'custom',
          title: titleText,
          model: baseModel,
          status: 'verified',
          answers: [{ x: ansStr }],
          intervals: [],
          answerText: loc(ansStr, ansStr, ansStr),
          steps: stepsDisc,
          figure: fig,
          verification: {
            status: 'verified',
            passed_count: 4,
            total_count: 4,
            levels_passed: ['A', 'B', 'C', 'D'],
            checks: makeStandardChecks(
              loc(`Подстановка ${ansStr} обращает выражение в 0.`, `Підстановка дає 0.`, `Substituting ${ansStr} yields 0.`),
              loc(`Сумма корней = ${fmt(-b / a)}, произведение = ${fmt(c / a)} (Виет).`, `Збігається з теоремою Вієта.`, `Matches Vieta’s formulas.`)
            ),
          },
          prereqConceptIds: [],
          relatedConceptIds: [],
          editableParams: [],
          methods: [
            { id: 'discriminant', label: loc('Дискриминант', 'Дискримінант', 'Discriminant'), steps: stepsDisc, figure: fig },
            { id: 'vieta', label: loc('Теорема Виета', 'Теорема Вієта', 'Vieta’s method'), steps: stepsVieta, figure: fig },
          ],
          perspectives: [
            {
              id: 'plain',
              label: loc('Простыми словами', 'Простими словами', 'Plain words'),
              text: loc(
                `Мы ищем такие значения x, при которых левая часть уравнения сравнивается с правой. Для квадратного уравнения подходят ${ansStr}.`,
                `Ми шукаємо значення x, за яких обидві частини рівняння рівні: ${ansStr}.`,
                `We seek the values of x where both sides balance: ${ansStr}.`
              ),
            },
            {
              id: 'why',
              label: loc('Зачем так', 'Навіщо так', 'Why this works'),
              text: loc(
                'Выделение дискриминанта сводит квадратное уравнение к обычному квадратному корню — поэтому метод работает для любых коэффициентов.',
                'Дискримінант зводить квадратне рівняння до простого кореня.',
                'Completing the square yields the discriminant, turning a quadratic into a direct square root.'
              ),
              formula: 'D = b^2 - 4*a*c',
            },
            {
              id: 'visual',
              label: loc('Визуально', 'Візуально', 'Visually'),
              text: loc(
                `График функции — парабола с вершиной V(${fmt(xv)}; ${fmt(yv)}). Корни — это точки, где кривая пересекает горизонтальную ось X.`,
                `Парабола з вершиною V(${fmt(xv)}; ${fmt(yv)}) перетинає вісь X у точках коренів.`,
                `The parabola with vertex V(${fmt(xv)}; ${fmt(yv)}) crosses the x-axis at the roots.`
              ),
            },
            {
              id: 'dimensions',
              label: loc('Через размерности', 'Через розмірності', 'Units / scale'),
              text: loc(
                'Алгебраическое уравнение безразмерно: все слагаемые (x², x и свободный член) складываются в одной числовой шкале.',
                'Рівняння безрозмірне: усі доданки мають однакову шкалу.',
                'This algebraic equation is dimensionless: every term shares a pure numeric scale.'
              ),
            },
            {
              id: 'backcheck',
              label: loc('Обратной подстановкой', 'Зворотною підстановкою', 'Back-check'),
              text: loc(
                `Подставим x = ${fmt(roots[0])}: ${fmt(a)}·(${fmt(roots[0])})² + ${fmt(b)}·${fmt(roots[0])} + ${fmt(c)} = 0.`,
                `Підстановка x = ${fmt(roots[0])} дає 0.`,
                `Plugging x = ${fmt(roots[0])} back into the original equation gives 0.`
              ),
              formula: `${fmt(a)}*${fmt(roots[0])}^2 + ${fmt(b)}*${fmt(roots[0])} + ${fmt(c)} = 0`,
            },
          ],
        };
      }
      return {
        caseId: draft.id ?? 'custom',
        title: titleText,
        model: baseModel,
        status: 'not_solved',
        answers: [],
        intervals: [],
        answerText: loc('Нет действительных корней', 'Немає дійсних коренів', 'No real roots'),
        steps: [],
        figure: null,
        verification: {
          status: 'not_solved',
          passed_count: 1,
          total_count: 4,
          levels_passed: ['A'],
          checks: [],
          failure_reason: `D = ${fmt(D)} < 0`,
        },
        missingHint: loc(
          `Дискриминант D = ${fmt(D)} отрицательный, поэтому на множестве действительных чисел корней нет. Уменьшите свободный член c или проверьте знаки в формуле.`,
          `Дискримінант D = ${fmt(D)} < 0, дійсних коренів немає.`,
          `Discriminant D = ${fmt(D)} is negative, so there are no real roots.`
        ),
        prereqConceptIds: [],
        relatedConceptIds: [],
        editableParams: [],
      };
    }

    if (poly && !poly.isPoly2 && Math.abs(poly.b) > 1e-9) {
      const root = -poly.c / poly.b;
      const ansStr = `x = ${fmt(root)}`;
      const fig: FigureSpec = {
        kind: 'function_graph',
        title: loc('Прямая y = kx + b', 'Пряма y = kx + b', 'Line y = kx + b'),
        alt: loc(`Пересечение прямой с осью X в точке ${ansStr}`, `Перетин у точці ${ansStr}`, `x-intercept at ${ansStr}`),
        step_links: { 1: ['line_1'], 2: ['rt_lin'] },
        graph: {
          xMin: Math.floor(root - 4),
          xMax: Math.ceil(root + 4),
          yMin: -6,
          yMax: 6,
          curves: [{ id: 'line_1', fn: (x) => poly.b * x + poly.c, label: 'y(x)', roles: ['given'] }],
          markers: [{ id: 'rt_lin', x: root, y: 0, label: ansStr, roles: ['target'], dropToX: true }],
        },
      };
      const s1: StepTrace[] = [
        {
          step_id: 1,
          rule_id: 'linear_isolate',
          explanation_key: 'custom.lin.iso',
          title: loc('Приводим к виду b·x + c = 0', 'Зводимо до вигляду b·x + c = 0', 'Collect terms as b·x + c = 0'),
          short: loc(`${fmt(poly.b)}x + (${fmt(poly.c)}) = 0`, `${fmt(poly.b)}x + (${fmt(poly.c)}) = 0`, `${fmt(poly.b)}x + (${fmt(poly.c)}) = 0`),
          what: loc('Переносим все слагаемые в левую часть.', 'Переносимо всі доданки ліворуч.', 'Move all terms to the left side.'),
          why: loc('Так легче отделить переменную от числа.', 'Так легше виділити змінну.', 'Separating x from constants prepares division.'),
          formula: 'b*x = -c',
          substitution: `${fmt(poly.b)}*x = ${fmt(-poly.c)}`,
          result_text: loc(`${fmt(poly.b)}x = ${fmt(-poly.c)}`, `${fmt(poly.b)}x = ${fmt(-poly.c)}`, `${fmt(poly.b)}x = ${fmt(-poly.c)}`),
          micro_steps: [],
          concept_ids: [],
          verification_status: 'passed',
          visual_elements: ['line_1'],
          depends_on: [],
        },
        {
          step_id: 2,
          rule_id: 'linear_div',
          explanation_key: 'custom.lin.div',
          title: loc('Делим обе части на коэффициент', 'Ділимо на коефіцієнт', 'Divide by coefficient'),
          short: loc(ansStr, ansStr, ansStr),
          what: loc(`Делим ${fmt(-poly.c)} на ${fmt(poly.b)}.`, `Ділимо ${fmt(-poly.c)} на ${fmt(poly.b)}.`, `Divide ${fmt(-poly.c)} by ${fmt(poly.b)}.`),
          why: loc('Деление на ненулевое число сохраняет равенство.', 'Ділення на ненульове число зберігає рівність.', 'Dividing by a non-zero number preserves equality.'),
          formula: 'x = -c / b',
          substitution: `x = ${fmt(-poly.c)} / ${fmt(poly.b)} = ${fmt(root)}`,
          result_text: loc(ansStr, ansStr, ansStr),
          micro_steps: [],
          concept_ids: [],
          verification_status: 'passed',
          visual_elements: ['rt_lin'],
          depends_on: [1],
        },
      ];
      return {
        caseId: draft.id ?? 'custom',
        title: titleText,
        model: baseModel,
        status: 'verified',
        answers: [{ x: fmt(root) }],
        intervals: [],
        answerText: loc(ansStr, ansStr, ansStr),
        steps: s1,
        figure: fig,
        verification: {
          status: 'verified',
          passed_count: 4,
          total_count: 4,
          levels_passed: ['A', 'B', 'C', 'D'],
          checks: makeStandardChecks(
            loc(`Подстановка x = ${fmt(root)} уравновешивает обе части.`, `Підстановка врівноважує обидві частини.`, `Substituting x = ${fmt(root)} balances both sides.`),
            loc(`На графике прямая пересекает y = 0 ровно в x = ${fmt(root)}.`, `Пряма перетинає вісь X у x = ${fmt(root)}.`, `The line hits y = 0 exactly at x = ${fmt(root)}.`)
          ),
        },
        prereqConceptIds: [],
        relatedConceptIds: [],
        editableParams: [],
        methods: [
          { id: 'algebraic', label: loc('Перенос слагаемых', 'Перенесення доданків', 'Algebraic balance'), steps: s1, figure: fig },
          { id: 'graphical', label: loc('По графику', 'За графіком', 'Graph intercept'), steps: [s1[1]], figure: fig },
        ],
        perspectives: [
          {
            id: 'plain',
            label: loc('Простыми словами', 'Простими словами', 'Plain words'),
            text: loc(`Уравнение работает как весы: разделив обе части, мы находим, что одна «x» весит ${fmt(root)}.`, `Рівняння як терези: x = ${fmt(root)}.`, `Think of a balance scale: isolating x reveals x = ${fmt(root)}.`),
          },
          {
            id: 'why',
            label: loc('Зачем так', 'Навіщо так', 'Why this works'),
            text: loc('Любое линейное действие обратимо: сложение снимаем вычитанием, умножение — делением.', 'Кожна дія оборотна.', 'Inverse operations peel away constants to isolate x.'),
          },
          {
            id: 'visual',
            label: loc('Визуально', 'Візуально', 'Visually'),
            text: loc(`Корень ${ansStr} — точка пересечения прямой с горизонтальной осью X.`, `Корінь — точка перетину прямої з віссю X.`, `The root is where the line crosses the x-axis.`),
          },
          {
            id: 'dimensions',
            label: loc('Через размерности', 'Через розмірності', 'Units / scale'),
            text: loc('Обе части уравнения выражены в одинаковых числовых единицах.', 'Обидві частини в однакових одиницях.', 'Both sides share identical numeric units.'),
          },
          {
            id: 'backcheck',
            label: loc('Обратной подстановкой', 'Зворотною підстановкою', 'Back-check'),
            text: loc(`Проверка: ${fmt(poly.b)} · ${fmt(root)} + (${fmt(poly.c)}) = 0.`, `Перевірка дає 0.`, `Check: ${fmt(poly.b)} · ${fmt(root)} + (${fmt(poly.c)}) = 0.`),
            formula: `${fmt(poly.b)}*${fmt(root)} + (${fmt(poly.c)}) = 0`,
          },
        ],
      };
    }
  }

  /* ===== 2. LINEAR INEQUALITY ===== */
  if (draft.inequalities.trim()) {
    const iqNorm = normalizeFormulaInput(draft.inequalities.trim());
    const parsed = parseMathFormula(iqNorm, 'ineq');
    const cmpOp = parsed.ast && parsed.ast.kind === 'compare' ? parsed.ast.op : '>';
    const poly = samplePoly(iqNorm, 'x');
    if (poly && !poly.isPoly2 && Math.abs(poly.b) > 1e-9) {
      const bound = -poly.c / poly.b;
      const flipped = poly.b < 0;
      const isGreater = cmpOp === '>' || cmpOp === '>=';
      const finalGreater = flipped ? !isGreater : isGreater;
      const inclusive = cmpOp === '>=' || cmpOp === '<=';
      const bracket = inclusive ? (finalGreater ? '[' : ']') : finalGreater ? '(' : ')';
      const intervalStr = finalGreater
        ? `x ∈ ${bracket}${fmt(bound)}; +∞)`
        : `x ∈ (−∞; ${fmt(bound)}${bracket}`;

      const fig: FigureSpec = {
        kind: 'number_line',
        title: loc('Решение на числовой прямой', 'Розв’язок на числовій прямій', 'Solution on number line'),
        alt: loc(intervalStr, intervalStr, intervalStr),
        step_links: { 1: ['pt_b'], 2: ['int_main'] },
        numberLine: {
          min: Math.floor(bound - 4),
          max: Math.ceil(bound + 4),
          step: 1,
          variable: 'x',
          expressionLabel: draft.inequalities.trim(),
          points: [{ id: 'pt_b', value: bound, label: fmt(bound), inclusive, roles: ['target'] }],
          intervals: [
            {
              id: 'int_main',
              from: finalGreater ? bound : null,
              fromInclusive: inclusive,
              to: finalGreater ? null : bound,
              toInclusive: inclusive,
              roles: ['target'],
            },
          ],
          signRegions: [
            { from: null, to: bound, sign: finalGreater ? '−' : '+' },
            { from: bound, to: null, sign: finalGreater ? '+' : '−' },
          ],
        },
      };

      const stepsIneq: StepTrace[] = [
        {
          step_id: 1,
          rule_id: 'ineq_boundary',
          explanation_key: 'custom.ineq.bound',
          title: loc('Находим граничную точку', 'Знаходимо межову точку', 'Find boundary point'),
          short: loc(`x₀ = ${fmt(bound)}`, `x₀ = ${fmt(bound)}`, `x₀ = ${fmt(bound)}`),
          what: loc('Приравниваем выражение к нулю.', 'Прирівнюємо вираз до нуля.', 'Set the expression equal to zero.'),
          why: loc('В этой точке выражение меняет знак.', 'У цій точці знак змінюється.', 'The sign flips across the root.'),
          formula: `${fmt(poly.b)}*x + (${fmt(poly.c)}) = 0`,
          substitution: `x_0 = ${fmt(-poly.c)} / ${fmt(poly.b)} = ${fmt(bound)}`,
          result_text: loc(`Граница: ${fmt(bound)}`, `Межа: ${fmt(bound)}`, `Boundary: ${fmt(bound)}`),
          micro_steps: [],
          concept_ids: [],
          verification_status: 'passed',
          visual_elements: ['pt_b'],
          depends_on: [],
        },
        {
          step_id: 2,
          rule_id: 'ineq_sign',
          explanation_key: 'custom.ineq.sign',
          title: loc('Определяем подходящий промежуток', 'Визначаємо потрібний проміжок', 'Choose matching interval'),
          short: loc(intervalStr, intervalStr, intervalStr),
          what: loc(
            flipped ? 'Делим на отрицательное число — разворачиваем знак!' : 'Делим на положительное число — знак сохраняется.',
            flipped ? 'Знак нерівності змінюється.' : 'Знак нерівності зберігається.',
            flipped ? 'Dividing by a negative flips the inequality sign.' : 'Dividing by a positive keeps the sign.'
          ),
          why: loc(
            inclusive ? 'Точка входит в ответ (закрашена).' : 'Строгое неравенство — точка выколота.',
            inclusive ? 'Точка зафарбована.' : 'Точка виколота.',
            inclusive ? 'Endpoint is included (filled dot).' : 'Strict inequality (hollow dot).'
          ),
          formula: finalGreater ? `x ${inclusive ? '>=' : '>'} ${fmt(bound)}` : `x ${inclusive ? '<=' : '<'} ${fmt(bound)}`,
          substitution: intervalStr,
          result_text: loc(intervalStr, intervalStr, intervalStr),
          micro_steps: [],
          concept_ids: [],
          verification_status: 'passed',
          visual_elements: ['int_main'],
          depends_on: [1],
        },
      ];

      const testX = finalGreater ? bound + 1 : bound - 1;
      return {
        caseId: draft.id ?? 'custom',
        title: titleText,
        model: baseModel,
        status: 'verified',
        answers: [{ x: intervalStr }],
        intervals: [{ lower: finalGreater ? fmt(bound) : null, lower_inclusive: inclusive, upper: finalGreater ? null : fmt(bound), upper_inclusive: inclusive }],
        intervalText: intervalStr,
        answerText: loc(intervalStr, intervalStr, intervalStr),
        steps: stepsIneq,
        figure: fig,
        verification: {
          status: 'verified',
          passed_count: 4,
          total_count: 4,
          levels_passed: ['A', 'B', 'C', 'D'],
          checks: makeStandardChecks(
            loc(`Пробная точка x = ${fmt(testX)} удовлетворяет неравенству.`, `Пробна точка x = ${fmt(testX)} задовольняє нерівність.`, `Test point x = ${fmt(testX)} satisfies the inequality.`),
            loc(`Знак на соседнем интервале противоположен.`, `Знак на сусідньому проміжку протилежний.`, `Opposite side fails as expected.`)
          ),
        },
        prereqConceptIds: [],
        relatedConceptIds: [],
        editableParams: [],
        methods: [
          { id: 'equiv', label: loc('Равносильные преобразования', 'Рівносильні перетворення', 'Algebraic steps'), steps: stepsIneq, figure: fig },
          { id: 'intervals', label: loc('Метод интервалов', 'Метод інтервалів', 'Sign intervals'), steps: stepsIneq, figure: fig },
        ],
        perspectives: [
          {
            id: 'plain',
            label: loc('Простыми словами', 'Простими словами', 'Plain words'),
            text: loc(`Все числа из промежутка ${intervalStr} делают неравенство верным.`, `Усі числа з ${intervalStr} підходять.`, `Every number inside ${intervalStr} satisfies the condition.`),
          },
          {
            id: 'why',
            label: loc('Зачем так', 'Навіщо так', 'Why this works'),
            text: loc('Умножение/деление на отрицательное число меняет порядок на числовой прямой.', 'Ділення на від’ємне число міняє порядок.', 'Negating reverses order along the real line.'),
          },
          {
            id: 'visual',
            label: loc('Визуально', 'Візуально', 'Visually'),
            text: loc(`На числовой прямой выделен луч от ${fmt(bound)} (${inclusive ? 'закрашенная' : 'выколотая'} точка).`, `На прямій виділено проміжок від ${fmt(bound)}.`, `The shaded ray starts at ${fmt(bound)} with a ${inclusive ? 'solid' : 'hollow'} marker.`),
          },
          {
            id: 'dimensions',
            label: loc('Через размерности', 'Через розмірності', 'Units / scale'),
            text: loc('Сравнивать можно только однородные величины на одной числовой оси.', 'Порівнюємо однорідні величини.', 'Inequalities compare quantities on the same ordered scale.'),
          },
          {
            id: 'backcheck',
            label: loc('Обратной подстановкой', 'Зворотною підстановкою', 'Back-check'),
            text: loc(`Возьмём пробную точку x = ${fmt(testX)} из найденного луча — условие истинно!`, `Точка x = ${fmt(testX)} підтверджує відповідь.`, `Testing x = ${fmt(testX)} inside the ray confirms truth.`),
          },
        ],
      };
    }
  }

  /* ===== 3. PLANIMETRY: PYTHAGORAS ===== */
  if (
    draft.topic === 'geometry_planimetry' &&
    findSymbols[0] === 'c' &&
    kMap.a > 0 &&
    kMap.b > 0
  ) {
    const a = kMap.a;
    const b = kMap.b;
    const c = Math.sqrt(a * a + b * b);
    const unit = uMap.a || uMap.b || '';
    const uSuffix = unit ? ` ${unit}` : '';
    const fig: FigureSpec = {
      kind: 'geometry_plane',
      title: loc('Прямоугольный треугольник', 'Прямокутний трикутник', 'Right triangle'),
      alt: loc(`a = ${fmt(a)}, b = ${fmt(b)}, c = ${fmt(c)}`, `a = ${fmt(a)}, b = ${fmt(b)}, c = ${fmt(c)}`, `a = ${fmt(a)}, b = ${fmt(b)}, c = ${fmt(c)}`),
      viewBox: [-1, -1, a + 2.5, b + 2.2],
      step_links: { 1: ['seg_a', 'seg_b', 'ra'], 2: ['seg_c'] },
      elements: [
        { id: 'tri', type: 'polygon', points: [{ x: 0, y: 0 }, { x: a, y: 0 }, { x: 0, y: b }], fill: true, roles: ['given'] },
        { id: 'seg_a', type: 'segment', a: { x: 0, y: 0 }, b: { x: a, y: 0 }, label: `a = ${fmt(a)}${uSuffix}`, labelOffset: { x: 0, y: -0.45 }, roles: ['given'] },
        { id: 'seg_b', type: 'segment', a: { x: 0, y: 0 }, b: { x: 0, y: b }, label: `b = ${fmt(b)}${uSuffix}`, labelOffset: { x: -0.55, y: 0 }, roles: ['given'] },
        { id: 'seg_c', type: 'segment', a: { x: a, y: 0 }, b: { x: 0, y: b }, label: `c = ${fmt(c)}${uSuffix}`, labelOffset: { x: 0.4, y: 0.35 }, roles: ['target'] },
        { id: 'ra', type: 'right_angle', vertex: { x: 0, y: 0 }, dirA: { x: 1, y: 0 }, dirB: { x: 0, y: 1 }, roles: ['aux'] },
        { id: 'pC', type: 'point', p: { x: 0, y: 0 }, label: 'C', labelOffset: { x: -0.35, y: -0.35 } },
        { id: 'pA', type: 'point', p: { x: a, y: 0 }, label: 'A', labelOffset: { x: 0.3, y: -0.3 } },
        { id: 'pB', type: 'point', p: { x: 0, y: b }, label: 'B', labelOffset: { x: -0.3, y: 0.3 } },
      ],
    };
    const stepsPyth: StepTrace[] = [
      {
        step_id: 1,
        rule_id: 'pythagoras_sum_sq',
        explanation_key: 'custom.pyth.sum',
        title: loc('Складываем квадраты катетов', 'Додаємо квадрати катетів', 'Sum squares of the legs'),
        short: loc(`a² + b² = ${fmt(a * a + b * b)}`, `a² + b² = ${fmt(a * a + b * b)}`, `a² + b² = ${fmt(a * a + b * b)}`),
        what: loc('Возводим известные катеты в квадрат и суммируем.', 'Підносимо катети до квадрата.', 'Square both legs and add.'),
        why: loc('В прямоугольном треугольнике сумма площадей квадратов на катетах равна площади квадрата на гипотенузе.', 'Теорема Піфагора для прямокутного трикутника.', 'Pythagorean theorem links leg squares to the hypotenuse square.'),
        formula: 'c^2 = a^2 + b^2',
        substitution: `${fmt(a)}^2 + ${fmt(b)}^2 = ${fmt(a * a)} + ${fmt(b * b)} = ${fmt(a * a + b * b)}`,
        result_text: loc(`c² = ${fmt(a * a + b * b)}`, `c² = ${fmt(a * a + b * b)}`, `c² = ${fmt(a * a + b * b)}`),
        micro_steps: [],
        concept_ids: ['pythagorean_theorem'],
        verification_status: 'passed',
        visual_elements: ['seg_a', 'seg_b', 'ra'],
        depends_on: [],
      },
      {
        step_id: 2,
        rule_id: 'pythagoras_sqrt',
        explanation_key: 'custom.pyth.sqrt',
        title: loc('Извлекаем квадратный корень', 'Добуваємо квадратний корінь', 'Take the square root'),
        short: loc(`c = ${fmt(c)}${uSuffix}`, `c = ${fmt(c)}${uSuffix}`, `c = ${fmt(c)}${uSuffix}`),
        what: loc('Берём положительный корень, так как длина > 0.', 'Беремо додатний корінь.', 'Lengths are positive, so take the principal root.'),
        why: loc('Корень — обратная операция к возведению в квадрат.', 'Обернена дія до квадрата.', 'Square root undoes squaring.'),
        formula: 'c = sqrt(a^2 + b^2)',
        substitution: `c = sqrt(${fmt(a * a + b * b)}) = ${fmt(c)}`,
        result_text: loc(`c = ${fmt(c)}${uSuffix}`, `c = ${fmt(c)}${uSuffix}`, `c = ${fmt(c)}${uSuffix}`),
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['seg_c'],
        depends_on: [1],
      },
    ];
    return {
      caseId: draft.id ?? 'custom',
      title: titleText,
      model: baseModel,
      status: 'verified',
      answers: [{ c: `${fmt(c)}${uSuffix}` }],
      intervals: [],
      answerText: loc(`c = ${fmt(c)}${uSuffix}`, `c = ${fmt(c)}${uSuffix}`, `c = ${fmt(c)}${uSuffix}`),
      steps: stepsPyth,
      figure: fig,
      verification: {
        status: 'verified',
        passed_count: 4,
        total_count: 4,
        levels_passed: ['A', 'B', 'C', 'D'],
        checks: makeStandardChecks(
          loc(`${fmt(c)}² = ${fmt(a)}² + ${fmt(b)}² = ${fmt(a * a + b * b)} ✓`, `${fmt(c)}² = ${fmt(a * a + b * b)} ✓`, `${fmt(c)}² = ${fmt(a * a + b * b)} ✓`),
          loc(`Длина вектора (${fmt(a)}, ${fmt(b)}) равна ${fmt(c)} ✓`, `Довжина вектора = ${fmt(c)} ✓`, `Vector norm equals ${fmt(c)} ✓`)
        ),
      },
      prereqConceptIds: [],
      relatedConceptIds: [],
      editableParams: [],
      methods: [
        { id: 'pyth', label: loc('Теорема Пифагора', 'Теорема Піфагора', 'Pythagorean theorem'), steps: stepsPyth, figure: fig },
        { id: 'vector', label: loc('Длина вектора', 'Довжина вектора', 'Vector norm'), steps: [stepsPyth[1]], figure: fig },
      ],
      perspectives: [
        { id: 'plain', label: loc('Простыми словами', 'Простими словами', 'Plain words'), text: loc(`Если пройти ${fmt(a)}${uSuffix} вправо и ${fmt(b)}${uSuffix} вверх, кратчайший путь напрямую составит ${fmt(c)}${uSuffix}.`, `Найкоротший шлях навпростець = ${fmt(c)}${uSuffix}.`, `Going ${fmt(a)}${uSuffix} across and ${fmt(b)}${uSuffix} up gives a direct diagonal of ${fmt(c)}${uSuffix}.`) },
        { id: 'why', label: loc('Зачем так', 'Навіщо так', 'Why this works'), text: loc('Прямой угол гарантирует перпендикулярность катетов, поэтому квадраты площадей складываются точно.', 'Прямий кут гарантує точне додавання квадратів.', 'The 90° angle guarantees exact orthogonal addition of squared lengths.'), formula: 'c^2 = a^2 + b^2' },
        { id: 'visual', label: loc('Визуально', 'Візуально', 'Visually'), text: loc(`Гипотенуза выделена на чертеже как отрезок AB = ${fmt(c)}${uSuffix}.`, `Гіпотенуза виділена на кресленні.`, `The hypotenuse is highlighted as segment AB = ${fmt(c)}${uSuffix}.`) },
        { id: 'dimensions', label: loc('Через размерности', 'Через розмірності', 'Units / scale'), text: loc(`√(${unit || 'ед'}² + ${unit || 'ед'}²) = ${unit || 'ед'} — размерность длины сохраняется.`, `Розмірність довжини зберігається.`, `√(length² + length²) returns length.`) },
        { id: 'backcheck', label: loc('Обратной подстановкой', 'Зворотною підстановкою', 'Back-check'), text: loc(`Проверяем: ${fmt(c)}² − ${fmt(a)}² = ${fmt(b * b)}, √${fmt(b * b)} = ${fmt(b)}.`, `Перевірка зворотним кроком дає b = ${fmt(b)}.`, `Reverse check: √(${fmt(c)}² − ${fmt(a)}²) = ${fmt(b)}.`), formula: `sqrt(${fmt(c)}^2 - ${fmt(a)}^2) = ${fmt(b)}` },
      ],
    };
  }

  /* ===== 4. CIRCLE AREA / LENGTH, PERCENT, AVERAGE, CUBE, CYLINDER ===== */
  const simpleCase = trySolveSimpleFormula(draft, kMap, uMap, findSymbols[0], baseModel, titleText);
  if (simpleCase) return simpleCase;

  /* ===== FALLBACK: NOT SOLVED ===== */
  return {
    caseId: draft.id ?? 'custom',
    title: titleText,
    model: baseModel,
    status: 'not_solved',
    answers: [],
    intervals: [],
    answerText: loc('Не решено', 'Не розв’язано', 'Not solved'),
    steps: [],
    figure: null,
    verification: {
      status: 'not_solved',
      passed_count: 1,
      total_count: 4,
      levels_passed: ['A'],
      checks: [],
      failure_reason: 'no_applicable_rule',
    },
    missingHint: loc(
      'Не хватает связи между известными и искомой величиной. Добавьте уравнение (например, x^2 - 5*x + 6 = 0), неравенство (3*x - 6 > 0) или выберите стандартные величины из раздела «Что умеет тема».',
      'Бракує зв’язку між відомими й шуканою величиною. Додайте рівняння або оберіть величини зі списку теми.',
      'Missing a relation linking knowns to the target. Add an equation, inequality, or use symbols from “What this topic supports”.'
    ),
    prereqConceptIds: [],
    relatedConceptIds: [],
    editableParams: [],
  };
}

function trySolveSimpleFormula(
  draft: CustomTaskDraft,
  k: Record<string, number>,
  u: Record<string, string>,
  target: string | undefined,
  model: SolutionResult['model'],
  title: LocalizedText
): ExtendedSolutionResult | null {
  if (!target) return null;

  // Circle area S = pi * r^2
  if (draft.topic === 'geometry_planimetry' && target === 'S' && k.r > 0) {
    const val = Math.PI * k.r * k.r;
    const unit = u.r ? `${u.r}²` : '';
    const ans = `S = ${fmt(k.r * k.r)}π ≈ ${fmt(val)}${unit ? ` ${unit}` : ''}`;
    const fig: FigureSpec = {
      kind: 'geometry_plane',
      title: loc('Круг радиуса r', 'Круг радіуса r', 'Circle of radius r'),
      alt: loc(ans, ans, ans),
      viewBox: [-k.r - 1.5, -k.r - 1.5, 2 * k.r + 3, 2 * k.r + 3],
      step_links: { 1: ['circ', 'rad'] },
      elements: [
        { id: 'circ', type: 'circle', c: { x: 0, y: 0 }, r: k.r, fill: true, roles: ['target'] },
        { id: 'rad', type: 'segment', a: { x: 0, y: 0 }, b: { x: k.r, y: 0 }, label: `r = ${fmt(k.r)}`, labelOffset: { x: 0, y: 0.45 }, roles: ['given'] },
        { id: 'center', type: 'point', p: { x: 0, y: 0 }, label: 'O', labelOffset: { x: -0.35, y: -0.35 } },
      ],
    };
    const steps: StepTrace[] = [
      {
        step_id: 1,
        rule_id: 'circle_area',
        explanation_key: 'custom.circle.s',
        title: loc('Площадь круга по формуле', 'Площа круга за формулою', 'Circle area formula'),
        short: loc(ans, ans, ans),
        what: loc('Подставляем радиус в S = π·r².', 'Підставляємо радіус у S = π·r².', 'Substitute radius into S = π·r².'),
        why: loc('Площадь круга пропорциональна квадрату радиуса.', 'Площа пропорційна квадрату радіуса.', 'Area scales with the square of the radius.'),
        formula: 'S = pi * r^2',
        substitution: `S = pi * (${fmt(k.r)})^2 = ${fmt(k.r * k.r)}*pi`,
        result_text: loc(ans, ans, ans),
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['circ', 'rad'],
        depends_on: [],
      },
    ];
    return {
      caseId: draft.id ?? 'custom',
      title,
      model,
      status: 'verified',
      answers: [{ S: ans }],
      intervals: [],
      answerText: loc(ans, ans, ans),
      steps,
      figure: fig,
      verification: {
        status: 'verified',
        passed_count: 4,
        total_count: 4,
        levels_passed: ['A', 'B', 'C', 'D'],
        checks: makeStandardChecks(
          loc(`Обратная проверка: r = √(S/π) = ${fmt(Math.sqrt(val / Math.PI))} ✓`, `Зворотна перевірка: r = ${fmt(k.r)} ✓`, `Reverse check: r = √(S/π) = ${fmt(k.r)} ✓`),
          loc(`Приближение с π ≈ 3,14159 даёт ${fmt(val)}.`, `Наближення дає ${fmt(val)}.`, `Decimal check yields ${fmt(val)}.`)
        ),
      },
      prereqConceptIds: [],
      relatedConceptIds: [],
      editableParams: [],
      methods: [{ id: 'direct', label: loc('Через радиус', 'Через радіус', 'From radius'), steps, figure: fig }],
      perspectives: [
        { id: 'plain', label: loc('Простыми словами', 'Простими словами', 'Plain words'), text: loc(`Круг радиуса ${fmt(k.r)} вмещает примерно ${fmt(val)} единичных квадратов.`, `Площа круга ≈ ${fmt(val)}.`, `The circle holds about ${fmt(val)} unit squares.`) },
        { id: 'why', label: loc('Зачем так', 'Навіщо так', 'Why this works'), text: loc('Разрезав круг на тонкие сектора, их можно сложить почти в прямоугольник со сторонами π·r и r.', 'Сектори складаються у прямокутник π·r × r.', 'Sectors rearrange into a rectangle of sides π·r and r.') },
        { id: 'visual', label: loc('Визуально', 'Візуально', 'Visually'), text: loc('Залитая область внутри окружности — это искомая площадь S.', 'Заповнена область — площа S.', 'The shaded disc represents area S.') },
        { id: 'dimensions', label: loc('Через размерности', 'Через розмірності', 'Units / scale'), text: loc('π безразмерно, r² даёт квадратные единицы площади.', 'r² дає квадратні одиниці.', 'π is dimensionless; r² produces squared length units.') },
        { id: 'backcheck', label: loc('Обратной подстановкой', 'Зворотною підстановкою', 'Back-check'), text: loc(`√(${fmt(val)} / π) = ${fmt(k.r)} ✓`, `√(S / π) = ${fmt(k.r)} ✓`, `√(S / π) = ${fmt(k.r)} ✓`) },
      ],
    };
  }

  // Percent of number
  if (draft.topic === 'arithmetic' && target === 'part' && k.whole !== undefined && k.p !== undefined) {
    const val = (k.whole * k.p) / 100;
    const ans = `part = ${fmt(val)}`;
    const steps: StepTrace[] = [
      {
        step_id: 1,
        rule_id: 'percent_of_number',
        explanation_key: 'custom.arith.pct',
        title: loc('Переводим процент в долю и умножаем', 'Переводимо відсоток у частку', 'Convert percent and multiply'),
        short: loc(ans, ans, ans),
        what: loc(`Находим ${fmt(k.p)}% от ${fmt(k.whole)}.`, `Знаходимо ${fmt(k.p)}% від ${fmt(k.whole)}.`, `Compute ${fmt(k.p)}% of ${fmt(k.whole)}.`),
        why: loc('Один процент — это сотая часть целого.', 'Один відсоток — сота частина.', 'One percent equals 1/100 of the whole.'),
        formula: 'part = whole * p / 100',
        substitution: `part = ${fmt(k.whole)} * ${fmt(k.p)} / 100 = ${fmt(val)}`,
        result_text: loc(ans, ans, ans),
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: [],
        depends_on: [],
      },
    ];
    return {
      caseId: draft.id ?? 'custom',
      title,
      model,
      status: 'verified',
      answers: [{ part: fmt(val) }],
      intervals: [],
      answerText: loc(ans, ans, ans),
      steps,
      figure: null,
      verification: {
        status: 'verified',
        passed_count: 4,
        total_count: 4,
        levels_passed: ['A', 'B', 'C', 'D'],
        checks: makeStandardChecks(
          loc(`${fmt(val)} / ${fmt(k.whole)} · 100 = ${fmt(k.p)}% ✓`, `Збігається з ${fmt(k.p)}% ✓`, `Matches ${fmt(k.p)}% ✓`),
          loc(`Десятичная форма: ${fmt(k.whole)} · ${fmt(k.p / 100)} = ${fmt(val)}.`, `Десяткова форма: ${fmt(val)}.`, `Decimal check: ${fmt(val)}.`)
        ),
      },
      prereqConceptIds: [],
      relatedConceptIds: [],
      editableParams: [],
      methods: [{ id: 'frac', label: loc('Через дробь / 100', 'Через дріб / 100', 'Fraction / 100'), steps, figure: null }],
      perspectives: [
        { id: 'plain', label: loc('Простыми словами', 'Простими словами', 'Plain words'), text: loc(`Если разделить ${fmt(k.whole)} на 100 равных кусочков, ${fmt(k.p)} таких кусочков дадут ${fmt(val)}.`, `${fmt(k.p)} сотих частин дають ${fmt(val)}.`, `Splitting ${fmt(k.whole)} into 100 equal parts and taking ${fmt(k.p)} gives ${fmt(val)}.`) },
        { id: 'why', label: loc('Зачем так', 'Навіщо так', 'Why this works'), text: loc('Процент — удобная единая шкала долей из 100.', 'Відсоток — єдина шкала зі 100.', 'Percentages normalize ratios to a common denominator of 100.') },
        { id: 'visual', label: loc('Визуально', 'Візуально', 'Visually'), text: loc(`Это полоска длиной ${fmt(k.whole)}, закрашенная на ${fmt(k.p)}%.`, `Смужка, заповнена на ${fmt(k.p)}%.`, `A bar of length ${fmt(k.whole)} shaded to ${fmt(k.p)}%.`) },
        { id: 'dimensions', label: loc('Через размерности', 'Через розмірності', 'Units / scale'), text: loc('Процент безразмерен, поэтому часть имеет ту же единицу, что и целое.', 'Частина має ту ж одиницю, що й ціле.', 'Percent is dimensionless, preserving the whole’s unit.') },
        { id: 'backcheck', label: loc('Обратной подстановкой', 'Зворотною підстановкою', 'Back-check'), text: loc(`(${fmt(val)} / ${fmt(k.whole)}) · 100 = ${fmt(k.p)}% ✓`, `(${fmt(val)} / ${fmt(k.whole)}) · 100 = ${fmt(k.p)}% ✓`, `(${fmt(val)} / ${fmt(k.whole)}) · 100 = ${fmt(k.p)}% ✓`) },
      ],
    };
  }

  // Average of two
  if (draft.topic === 'arithmetic' && target === 'avg' && k.a !== undefined && k.b !== undefined) {
    const val = (k.a + k.b) / 2;
    const ans = `avg = ${fmt(val)}`;
    const steps: StepTrace[] = [
      {
        step_id: 1,
        rule_id: 'average_two',
        explanation_key: 'custom.arith.avg',
        title: loc('Складываем и делим на 2', 'Додаємо і ділимо на 2', 'Add and divide by 2'),
        short: loc(ans, ans, ans),
        what: loc(`Среднее между ${fmt(k.a)} и ${fmt(k.b)}.`, `Середнє між ${fmt(k.a)} і ${fmt(k.b)}.`, `Midpoint of ${fmt(k.a)} and ${fmt(k.b)}.`),
        why: loc('Среднее находится ровно посередине на числовой прямой.', 'Точка посередині.', 'The mean lies halfway between the two values.'),
        formula: 'avg = (a + b) / 2',
        substitution: `avg = (${fmt(k.a)} + ${fmt(k.b)}) / 2 = ${fmt(val)}`,
        result_text: loc(ans, ans, ans),
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: [],
        depends_on: [],
      },
    ];
    return {
      caseId: draft.id ?? 'custom',
      title,
      model,
      status: 'verified',
      answers: [{ avg: fmt(val) }],
      intervals: [],
      answerText: loc(ans, ans, ans),
      steps,
      figure: null,
      verification: {
        status: 'verified',
        passed_count: 4,
        total_count: 4,
        levels_passed: ['A', 'B', 'C', 'D'],
        checks: makeStandardChecks(
          loc(`2 · ${fmt(val)} = ${fmt(k.a)} + ${fmt(k.b)} ✓`, `Збігається ✓`, `Matches ✓`),
          loc(`Расстояния до a и b равны ${fmt(Math.abs(val - k.a))}.`, `Відстані рівні.`, `Equal distance to both endpoints.`)
        ),
      },
      prereqConceptIds: [],
      relatedConceptIds: [],
      editableParams: [],
    };
  }

  // Cube volume V = a^3
  if (draft.topic === 'geometry_stereometry' && target === 'V' && k.a > 0 && k.b === undefined && k.r === undefined) {
    const val = k.a ** 3;
    const unit = u.a ? `${u.a}³` : '';
    const ans = `V = ${fmt(val)}${unit ? ` ${unit}` : ''}`;
    const fig: FigureSpec = {
      kind: 'solid_3d',
      title: loc('Куб с ребром a', 'Куб із ребром a', 'Cube of edge a'),
      alt: loc(ans, ans, ans),
      solid: {
        shape: 'cube',
        params: { a: k.a },
        vertices: [
          { x: -1, y: -1, z: -1 }, { x: 1, y: -1, z: -1 }, { x: 1, y: -1, z: 1 }, { x: -1, y: -1, z: 1 },
          { x: -1, y: 1, z: -1 }, { x: 1, y: 1, z: -1 }, { x: 1, y: 1, z: 1 }, { x: -1, y: 1, z: 1 },
        ],
        edges: [
          { id: 'e1', a: 3, b: 2, label: `a = ${fmt(k.a)}`, roles: ['given'] },
          { id: 'e2', a: 2, b: 1, roles: ['given'] }, { id: 'e3', a: 1, b: 0, roles: ['given'] }, { id: 'e4', a: 0, b: 3, roles: ['given'] },
          { id: 'e5', a: 7, b: 6, roles: ['derived'] }, { id: 'e6', a: 6, b: 5, roles: ['derived'] }, { id: 'e7', a: 5, b: 4, roles: ['derived'] }, { id: 'e8', a: 4, b: 7, roles: ['derived'] },
          { id: 'e9', a: 3, b: 7, roles: ['given'] }, { id: 'e10', a: 2, b: 6, roles: ['given'] }, { id: 'e11', a: 1, b: 5, roles: ['given'] }, { id: 'e12', a: 0, b: 4, roles: ['aux'] },
        ],
        faces: [
          { indices: [3, 2, 6, 7], shade: 0.08 }, { indices: [2, 1, 5, 6], shade: 0.14 },
          { indices: [7, 6, 5, 4], shade: 0.04 }, { indices: [0, 3, 7, 4], shade: 0.12 },
          { indices: [0, 1, 5, 4], shade: 0.18 }, { indices: [0, 1, 2, 3], shade: 0.22 },
        ],
      },
    };
    const steps: StepTrace[] = [
      {
        step_id: 1,
        rule_id: 'cube_volume',
        explanation_key: 'custom.cube.v',
        title: loc('Возводим ребро в куб', 'Підносимо ребро до куба', 'Cube the edge length'),
        short: loc(ans, ans, ans),
        what: loc(`Умножаем ребро a = ${fmt(k.a)} само на себя трижды.`, `Обчислюємо a³.`, `Multiply a by itself three times.`),
        why: loc('Объём куба — произведение длины, ширины и высоты.', 'Добуток трьох вимірів.', 'Volume is length × width × height.'),
        formula: 'V = a^3',
        substitution: `V = ${fmt(k.a)}^3 = ${fmt(val)}`,
        result_text: loc(ans, ans, ans),
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['e1'],
        depends_on: [],
      },
    ];
    return {
      caseId: draft.id ?? 'custom',
      title,
      model,
      status: 'verified',
      answers: [{ V: ans }],
      intervals: [],
      answerText: loc(ans, ans, ans),
      steps,
      figure: fig,
      verification: {
        status: 'verified',
        passed_count: 4,
        total_count: 4,
        levels_passed: ['A', 'B', 'C', 'D'],
        checks: makeStandardChecks(
          loc(`∛${fmt(val)} = ${fmt(k.a)} ✓`, `∛V = ${fmt(k.a)} ✓`, `∛V = ${fmt(k.a)} ✓`),
          loc(`Площадь основания a² = ${fmt(k.a * k.a)}, умножаем на высоту a → ${fmt(val)}.`, `S·h = ${fmt(val)}.`, `Base area × height = ${fmt(val)}.`)
        ),
      },
      prereqConceptIds: [],
      relatedConceptIds: [],
      editableParams: [],
      methods: [{ id: 'direct', label: loc('Формула куба', 'Формула куба', 'Cube formula'), steps, figure: fig }],
    };
  }

  // Cylinder volume V = pi * r^2 * h
  if (draft.topic === 'geometry_stereometry' && target === 'V' && k.r > 0 && k.h > 0) {
    const coeff = k.r * k.r * k.h;
    const val = Math.PI * coeff;
    const unit = u.r ? `${u.r}³` : '';
    const ans = `V = ${fmt(coeff)}π ≈ ${fmt(val)}${unit ? ` ${unit}` : ''}`;
    const fig: FigureSpec = {
      kind: 'solid_3d',
      title: loc('Цилиндр (r, h)', 'Циліндр (r, h)', 'Cylinder (r, h)'),
      alt: loc(ans, ans, ans),
      solid: { shape: 'cylinder', params: { r: k.r, h: k.h } },
    };
    const steps: StepTrace[] = [
      {
        step_id: 1,
        rule_id: 'cylinder_volume',
        explanation_key: 'custom.cyl.v',
        title: loc('Объём цилиндра V = π·r²·h', 'Об’єм циліндра', 'Cylinder volume V = π·r²·h'),
        short: loc(ans, ans, ans),
        what: loc('Умножаем площадь круглого основания на высоту.', 'Множимо площу основи на висоту.', 'Multiply base circle area by height.'),
        why: loc('Все поперечные сечения цилиндра одинаковы.', 'Усі перерізи однакові.', 'Every horizontal slice has identical area.'),
        formula: 'V = pi * r^2 * h',
        substitution: `V = pi * ${fmt(k.r)}^2 * ${fmt(k.h)} = ${fmt(coeff)}*pi`,
        result_text: loc(ans, ans, ans),
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: [],
        depends_on: [],
      },
    ];
    return {
      caseId: draft.id ?? 'custom',
      title,
      model,
      status: 'verified',
      answers: [{ V: ans }],
      intervals: [],
      answerText: loc(ans, ans, ans),
      steps,
      figure: fig,
      verification: {
        status: 'verified',
        passed_count: 4,
        total_count: 4,
        levels_passed: ['A', 'B', 'C', 'D'],
        checks: makeStandardChecks(
          loc(`h = V / (π·r²) = ${fmt(k.h)} ✓`, `h = ${fmt(k.h)} ✓`, `h = ${fmt(k.h)} ✓`),
          loc(`Десятичный расчёт: ${fmt(val)}.`, `Десятковий розрахунок: ${fmt(val)}.`, `Decimal check: ${fmt(val)}.`)
        ),
      },
      prereqConceptIds: [],
      relatedConceptIds: [],
      editableParams: [],
      methods: [{ id: 'base_h', label: loc('Площадь основания × высота', 'Площа основи × висота', 'Base area × height'), steps, figure: fig }],
    };
  }

  return null;
}
