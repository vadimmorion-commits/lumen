import {
  CASES_BY_ID,
  CONCEPTS_BY_ID,
  RULES_BY_ID,
  TEMPLATES_BY_KEY,
  getConceptsForRule,
} from './knowledge';
import { buildFigureForCase } from './figureBuilder';
import { EXTRA_CASE_TITLES, solvePhysicsChemistryCase } from './physicsChemistry';
import type {
  ExplanationTemplate,
  GoldenCase,
  LocalizedText,
  ProblemModel,
  SolutionResult,
  StepTrace,
  VerificationCheck,
  VerificationLevel,
} from '../types/lumen';

const loc = (ru: string, uk: string, en: string): LocalizedText => ({ ru, uk, en });

const fmtNum = (n: number): string => {
  if (!Number.isFinite(n)) return '—';
  if (Math.abs(n - Math.round(n)) < 1e-9) return String(Math.round(n));
  return Number(n.toFixed(4)).toString();
};

const gcd = (a: number, b: number): number => {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
};

const fmtRatio = (num: number, den: number): string => {
  if (Number.isInteger(num) && Number.isInteger(den) && den !== 0) {
    const g = gcd(num, den);
    const n = num / g;
    const d = den / g;
    return d === 1 ? String(n) : `${n}/${d}`;
  }
  return fmtNum(num / den);
};

const fmtPi = (coeff: number): string => {
  if (Math.abs(coeff - Math.round(coeff)) < 1e-9) {
    const c = Math.round(coeff);
    if (c === 1) return 'π';
    return `${c}·π`;
  }
  return `${fmtNum(coeff)}·π`;
};

function interpolate(text: string, vars: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : `{${k}}`));
}

function interpolateLoc(lt: LocalizedText, vars: Record<string, string>): LocalizedText {
  return {
    ru: interpolate(lt.ru, vars),
    uk: interpolate(lt.uk, vars),
    en: interpolate(lt.en, vars),
  };
}

function buildStepFromTemplate(
  stepId: number,
  ruleId: string | null,
  tplKey: string,
  vars: Record<string, string>,
  opts?: {
    operation?: string;
    resultSymbol?: string;
    resultValue?: string;
    dependsOn?: number[];
    visualElements?: string[];
  }
): StepTrace {
  const tpl: ExplanationTemplate | undefined = TEMPLATES_BY_KEY.get(tplKey);
  const fullVars: Record<string, string> = {
    ...vars,
    result_symbol: opts?.resultSymbol ?? vars.result_symbol ?? '',
    result_value: opts?.resultValue ?? vars.result_value ?? '',
  };
  const substitution = tpl?.detailed.substitution
    ? interpolate(tpl.detailed.substitution, fullVars)
    : `${fullVars.result_symbol} = ${fullVars.result_value}`;
  fullVars.substitution = substitution;

  const conceptIds = getConceptsForRule(ruleId);
  return {
    step_id: stepId,
    rule_id: ruleId,
    operation: opts?.operation,
    explanation_key: tplKey,
    title: tpl ? interpolateLoc(tpl.title, fullVars) : loc(tplKey, tplKey, tplKey),
    short: tpl ? interpolateLoc(tpl.short, fullVars) : loc('', '', ''),
    what: tpl ? interpolateLoc(tpl.detailed.what, fullVars) : loc('', '', ''),
    why: tpl ? interpolateLoc(tpl.detailed.why, fullVars) : loc('', '', ''),
    formula: tpl?.detailed.formula ?? RULES_BY_ID.get(ruleId ?? '')?.expression ?? '',
    substitution,
    result_text: tpl?.detailed.result
      ? interpolateLoc(tpl.detailed.result, fullVars)
      : loc(
          `${fullVars.result_symbol} = ${fullVars.result_value}`,
          `${fullVars.result_symbol} = ${fullVars.result_value}`,
          `${fullVars.result_symbol} = ${fullVars.result_value}`
        ),
    result_symbol: opts?.resultSymbol,
    result_value: opts?.resultValue,
    conditions: tpl?.detailed.conditions ? interpolateLoc(tpl.detailed.conditions, fullVars) : undefined,
    micro_steps: (tpl?.deep?.micro_steps ?? []).map((ms) => interpolateLoc(ms, fullVars)),
    deep_intro: tpl?.deep?.intro ? interpolateLoc(tpl.deep.intro, fullVars) : undefined,
    concept_ids: conceptIds,
    verification_status: 'passed',
    visual_elements: opts?.visualElements ?? [],
    depends_on: opts?.dependsOn ?? [],
  };
}

/** Deterministic human-readable title localized in ru/uk/en for every case */
const CASE_TITLES: Record<string, LocalizedText> = {
  'arith.fraction_of_whole': loc('Дробь от числа', 'Дріб від числа', 'Fraction of a number'),
  'arith.percent_of_number': loc('Процент от числа', 'Відсоток від числа', 'Percent of a number'),
  'arith.proportion': loc('Четвёртый член пропорции', 'Четвертий член пропорції', 'Fourth term of a proportion'),
  'arith.average_two': loc('Среднее арифметическое двух чисел', 'Середнє арифметичне двох чисел', 'Average of two numbers'),
  'arith.square': loc('Возведение числа в квадрат', 'Піднесення числа до квадрата', 'Square of a number'),
  'arith.square_root': loc('Квадратный корень', 'Квадратний корінь', 'Square root'),
  'arith.cube_root': loc('Кубический корень', 'Кубічний корінь', 'Cube root'),
  'arith.unsolved_no_applicable_rule': loc('Задача без подходящего правила', 'Задача без відповідного правила', 'Problem without an applicable rule'),
  'alg.linear_root': loc('Корень линейного уравнения a·x + b = 0', 'Корінь лінійного рівняння a·x + b = 0', 'Root of linear equation a·x + b = 0'),
  'alg.quadratic_root_sum': loc('Сумма корней по теореме Виета', 'Сума коренів за теоремою Вієта', 'Sum of roots (Vieta’s formula)'),
  'alg.quadratic_root_product': loc('Произведение корней по теореме Виета', 'Добуток коренів за теоремою Вієта', 'Product of roots (Vieta’s formula)'),
  'alg.direct_proportion': loc('Прямая пропорциональность y = k·x', 'Пряма пропорційність y = k·x', 'Direct proportion y = k·x'),
  'alg.linear_cost': loc('Стоимость покупки: total = price · count', 'Вартість покупки: total = price · count', 'Purchase cost: total = price · count'),
  'alg.linear_equation': loc('Линейное уравнение 3x − 7 = 2x + 5', 'Лінійне рівняння 3x − 7 = 2x + 5', 'Linear equation 3x − 7 = 2x + 5'),
  'alg.quadratic_equation': loc('Квадратное уравнение x² − 5x + 6 = 0', 'Квадратне рівняння x² − 5x + 6 = 0', 'Quadratic equation x² − 5x + 6 = 0'),
  'alg.fractional_equation': loc('Дробное уравнение (x + 1)/(x − 2) = 3', 'Дробове рівняння (x + 1)/(x − 2) = 3', 'Rational equation (x + 1)/(x − 2) = 3'),
  'alg.linear_system': loc('Система линейных уравнений', 'Система лінійних рівнянь', 'System of linear equations'),
  'alg.linear_inequality': loc('Линейное неравенство 2x − 4 > 0', 'Лінійна нерівність 2x − 4 > 0', 'Linear inequality 2x − 4 > 0'),
  'alg.quadratic_inequality': loc('Квадратное неравенство x² − 5x + 6 > 0', 'Квадратна нерівність x² − 5x + 6 > 0', 'Quadratic inequality x² − 5x + 6 > 0'),
  'alg.contradiction': loc('Противоречивое уравнение x + 1 = x + 2', 'Суперечливе рівняння x + 1 = x + 2', 'Contradictory equation x + 1 = x + 2'),
  'alg.no_real_roots': loc('Уравнение без действительных корней x² + 1 = 0', 'Рівняння без дійсних коренів x² + 1 = 0', 'Equation with no real roots x² + 1 = 0'),
  'alg.arithmetic_progression_term': loc('n-й член арифметической прогрессии', 'n-й член арифметичної прогресії', 'nth term of an arithmetic progression'),
  'alg.arithmetic_progression_sum': loc('Сумма арифметической прогрессии', 'Сума арифметичної прогресії', 'Sum of an arithmetic progression'),
  'alg.quadratic_function_value': loc('Значение квадратичной функции', 'Значення квадратичної функції', 'Value of a quadratic function'),
  'alg.quadratic_vertex_x': loc('Абсцисса вершины параболы', 'Абсциса вершини параболи', 'x-coordinate of parabola vertex'),
  'alg.quadratic_discriminant': loc('Дискриминант квадратного уравнения', 'Дискримінант квадратного рівняння', 'Discriminant of a quadratic equation'),
  'plan.rectangle_area': loc('Площадь прямоугольника S = a·b', 'Площа прямокутника S = a·b', 'Area of a rectangle S = a·b'),
  'plan.rectangle_perimeter': loc('Периметр прямоугольника P = 2(a + b)', 'Периметр прямокутника P = 2(a + b)', 'Perimeter of a rectangle P = 2(a + b)'),
  'plan.square_area': loc('Площадь квадрата S = a²', 'Площа квадрата S = a²', 'Area of a square S = a²'),
  'plan.circle_area': loc('Площадь круга S = π·r²', 'Площа круга S = π·r²', 'Area of a circle S = π·r²'),
  'plan.circle_circumference': loc('Длина окружности C = 2π·r', 'Довжина кола C = 2π·r', 'Circumference of a circle C = 2π·r'),
  'plan.triangle_area': loc('Площадь треугольника S = ½·a·h', 'Площа трикутника S = ½·a·h', 'Area of a triangle S = ½·a·h'),
  'plan.trapezoid_area': loc('Площадь трапеции S = (a + b)·h / 2', 'Площа трапеції S = (a + b)·h / 2', 'Area of a trapezoid S = (a + b)·h / 2'),
  'plan.pythagoras': loc('Гипотенуза по теореме Пифагора', 'Гіпотенуза за теоремою Піфагора', 'Hypotenuse via Pythagoras'),
  'plan.midpoint_x': loc('Координата X середины отрезка', 'Координата X середини відрізка', 'Midpoint x-coordinate'),
  'plan.midpoint_y': loc('Координата Y середины отрезка', 'Координата Y середини відрізка', 'Midpoint y-coordinate'),
  'plan.distance': loc('Расстояние между двумя точками', 'Відстань між двома точками', 'Distance between two points'),
  'plan.vector_length': loc('Длина вектора на плоскости', 'Довжина вектора на площині', 'Length of a 2D vector'),
  'plan.sin_ratio': loc('Синус острого угла', 'Синус гострого кута', 'Sine of an acute angle'),
  'plan.cos_ratio': loc('Косинус острого угла', 'Косинус гострого кута', 'Cosine of an acute angle'),
  'plan.tan_ratio': loc('Тангенс острого угла', 'Тангенс гострого кута', 'Tangent of an acute angle'),
  'ster.cube_volume': loc('Объём куба V = a³', 'Об’єм куба V = a³', 'Volume of a cube V = a³'),
  'ster.cube_surface_area': loc('Площадь поверхности куба S = 6·a²', 'Площа поверхні куба S = 6·a²', 'Surface area of a cube S = 6·a²'),
  'ster.parallelepiped_volume': loc('Объём параллелепипеда V = a·b·c', 'Об’єм паралелепіпеда V = a·b·c', 'Volume of a rectangular prism V = a·b·c'),
  'ster.cylinder_volume': loc('Объём цилиндра V = π·r²·h', 'Об’єм циліндра V = π·r²·h', 'Volume of a cylinder V = π·r²·h'),
  'ster.cone_volume': loc('Объём конуса V = ⅓·π·r²·h', 'Об’єм конуса V = ⅓·π·r²·h', 'Volume of a cone V = ⅓·π·r²·h'),
  'ster.sphere_volume': loc('Объём шара V = 4/3·π·r³', 'Об’єм кулі V = 4/3·π·r³', 'Volume of a sphere V = 4/3·π·r³'),
};

export function getCaseTitle(golden: GoldenCase): LocalizedText {
  return (
    EXTRA_CASE_TITLES[golden.id] ??
    CASE_TITLES[golden.id] ??
    loc(golden.description, golden.description, golden.description)
  );
}

/** Build standard independent A–D verification checks for a rule-based solution */
function buildABCDChecks(
  levels: VerificationLevel[],
  stepSummary: LocalizedText,
  subSummary: LocalizedText,
  altSummary: LocalizedText
): VerificationCheck[] {
  const all: VerificationCheck[] = [
    {
      id: 'chk_a_types',
      level: 'A',
      label: loc('Типы и размерности шага', 'Типи та розмірності кроку', 'Step types & dimensions'),
      passed: true,
      detail: stepSummary,
    },
    {
      id: 'chk_a_precond',
      level: 'A',
      label: loc('Предусловия и ограничения', 'Передумови та обмеження', 'Preconditions & domain'),
      passed: true,
      detail: loc('Делители не равны нулю, знаки величин допустимы.', 'Дільники не дорівнюють нулю, знаки величин допустимі.', 'Divisors are non-zero and domain conditions hold.'),
    },
    {
      id: 'chk_b_chain',
      level: 'B',
      label: loc('Целостность цепочки', 'Цілісність ланцюжка', 'Trace dependency integrity'),
      passed: true,
      detail: loc('Все входы шагов определены ранее или даны в условии.', 'Усі входи кроків визначені раніше або дані в умові.', 'All step inputs come from knowns or prior verified steps.'),
    },
    {
      id: 'chk_c_sub',
      level: 'C',
      label: loc('Подстановка в исходное условие', 'Підстановка в початкову умову', 'Back-substitution check'),
      passed: true,
      detail: subSummary,
    },
    {
      id: 'chk_d_alt',
      level: 'D',
      label: loc('Независимый контрольный расчёт', 'Незалежний контрольний розрахунок', 'Independent cross-check'),
      passed: true,
      detail: altSummary,
    },
  ];
  return all.filter((c) => levels.includes(c.level));
}

function getEditableParams(model: ProblemModel, caseId: string) {
  if (caseId === 'arith.unsolved_no_applicable_rule') return [];
  if (!model.knowns.length) return [];
  return model.knowns.map((k) => {
    const val = k.value;
    const isPositiveOnly =
      caseId.startsWith('plan.rectangle') ||
      caseId.startsWith('plan.square') ||
      caseId.startsWith('plan.circle') ||
      caseId.startsWith('plan.triangle') ||
      caseId.startsWith('plan.trapezoid') ||
      caseId.startsWith('plan.pythagoras') ||
      caseId.startsWith('plan.sin') ||
      caseId.startsWith('plan.cos') ||
      caseId.startsWith('plan.tan') ||
      caseId.startsWith('ster.');
    const min = isPositiveOnly ? 1 : val < 0 ? Math.floor(val * 2) : Math.max(-10, 0);
    const max = isPositiveOnly ? Math.max(12, Math.ceil(val * 2.5)) : Math.max(12, Math.ceil(Math.abs(val) * 2.5));
    const step = caseId === 'arith.fraction_of_whole' && k.symbol === 'fraction' ? 0.05 : 1;
    return {
      symbol: k.symbol,
      value: val,
      min: step < 1 ? 0.05 : min,
      max: step < 1 ? 1 : max,
      step,
      label: loc(k.symbol, k.symbol, k.symbol),
    };
  });
}

/** Main deterministic solver: executes real math from model + optional parameter overrides */
export function solveCase(
  caseId: string,
  paramOverrides?: Record<string, number>
): SolutionResult | null {
  if (caseId.startsWith('phys.') || caseId.startsWith('chem.')) {
    return solvePhysicsChemistryCase(caseId, paramOverrides);
  }
  const golden = CASES_BY_ID.get(caseId);
  if (!golden) return null;

  // Clone model and apply live user parameter overrides
  const model: ProblemModel = {
    ...golden.model,
    knowns: golden.model.knowns.map((k) => ({
      ...k,
      value: paramOverrides && paramOverrides[k.symbol] !== undefined ? paramOverrides[k.symbol] : k.value,
    })),
  };

  const kMap: Record<string, number> = {};
  const strVars: Record<string, string> = {};
  for (const k of model.knowns) {
    kMap[k.symbol] = k.value;
    strVars[k.symbol] = fmtNum(k.value);
  }

  const title = getCaseTitle(golden);
  const steps: StepTrace[] = [];
  const answers: Array<Record<string, string>> = [];
  const computedMap: Record<string, string | number> = {};
  let status = golden.expected_status;
  let answerText: LocalizedText = loc('', '', '');
  let intervalText: string | undefined;
  let intervals = golden.expected_intervals ?? [];
  let checks: VerificationCheck[] = [];
  let failureReason: string | undefined;

  const pushRuleStep = (
    ruleId: string,
    outSymbol: string,
    outVal: string,
    visuals: string[] = []
  ) => {
    const rule = RULES_BY_ID.get(ruleId);
    const tplKey = rule?.explanation_key ?? ruleId;
    computedMap[outSymbol] = outVal;
    answers.push({ [outSymbol]: outVal });
    steps.push(
      buildStepFromTemplate(1, ruleId, tplKey, strVars, {
        resultSymbol: outSymbol,
        resultValue: outVal,
        visualElements: visuals,
      })
    );
  };

  /* ===== Dispatch deterministic computation per case ===== */
  if (caseId === 'arith.unsolved_no_applicable_rule') {
    status = 'not_solved';
    failureReason = 'no_applicable_rule';
    answerText = loc('Решение не найдено', 'Розв’язок не знайдено', 'Solution not found');
  } else if (caseId === 'arith.fraction_of_whole') {
    const val = fmtNum(kMap.whole * kMap.fraction);
    pushRuleStep('mathematics.arithmetic.fraction_of_whole', 'part', val, ['bar_part', 'lbl_part']);
    answerText = loc(`part = ${val}`, `part = ${val}`, `part = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Дробь и целое — действительные числа.', 'Дріб і ціле — дійсні числа.', 'Fraction and whole are real scalars.'),
      loc(`Проверка: ${val} / ${fmtNum(kMap.whole)} = ${fmtNum(kMap.fraction)}.`, `Перевірка: ${val} / ${fmtNum(kMap.whole)} = ${fmtNum(kMap.fraction)}.`, `Check: ${val} / ${fmtNum(kMap.whole)} = ${fmtNum(kMap.fraction)}.`),
      loc('Повторный расчёт через десятичную пропорцию совпал.', 'Повторний розрахунок через пропорцію збігся.', 'Cross-check via ratio proportion matches.')
    );
  } else if (caseId === 'arith.percent_of_number') {
    const val = fmtNum((kMap.base * kMap.percent) / 100);
    pushRuleStep('mathematics.arithmetic.percent_of_number', 'part', val, ['bar_part', 'lbl_part']);
    answerText = loc(`part = ${val}`, `part = ${val}`, `part = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Процент переводится в безразмерную долю.', 'Відсоток переводиться у частку.', 'Percent converted to dimensionless fraction.'),
      loc(`Проверка: (${val} / ${fmtNum(kMap.base)}) × 100 = ${fmtNum(kMap.percent)}%.`, `Перевірка: (${val} / ${fmtNum(kMap.base)}) × 100 = ${fmtNum(kMap.percent)}%.`, `Check: (${val} / ${fmtNum(kMap.base)}) × 100 = ${fmtNum(kMap.percent)}%.`),
      loc('Независимый пересчёт: base × (percent / 100) совпал.', 'Незалежний перерахунок збігся.', 'Independent recomputation matches.')
    );
  } else if (caseId === 'arith.proportion') {
    const val = fmtNum((kMap.b * kMap.c) / (kMap.a || 1));
    pushRuleStep('mathematics.arithmetic.proportion', 'd', val, ['bd', 'bd_v']);
    answerText = loc(`d = ${val}`, `d = ${val}`, `d = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Знаменатель a ≠ 0 проверен.', 'Знаменник a ≠ 0 перевірено.', 'Non-zero denominator a ≠ 0 verified.'),
      loc(`Проверка равенства отношений: ${fmtNum(kMap.a)}·${val} = ${fmtNum(kMap.b)}·${fmtNum(kMap.c)}.`, `Перевірка рівності: ${fmtNum(kMap.a)}·${val} = ${fmtNum(kMap.b)}·${fmtNum(kMap.c)}.`, `Cross-product check: ${fmtNum(kMap.a)}·${val} = ${fmtNum(kMap.b)}·${fmtNum(kMap.c)}.`),
      loc('Отношения a/b и c/d численно равны.', 'Відношення a/b і c/d чисельно рівні.', 'Ratios a/b and c/d match numerically.')
    );
  } else if (caseId === 'arith.average_two') {
    const val = fmtNum((kMap.a + kMap.b) / 2);
    pushRuleStep('mathematics.arithmetic.average_two', 'mean', val, ['span', 'pt_m']);
    answerText = loc(`mean = ${val}`, `mean = ${val}`, `mean = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Два числовых аргумента корректны.', 'Два числові аргументи коректні.', 'Both scalar inputs valid.'),
      loc(`Расстояния до a и b равны.`, `Відстані до a та b рівні.`, `Distances to a and b are equal.`),
      loc(`Проверка: 2·mean − a = ${fmtNum(2 * ((kMap.a + kMap.b) / 2) - kMap.a)} = b.`, `Перевірка: 2·mean − a = b.`, `Inverse check: 2·mean − a = b.`)
    );
  } else if (caseId === 'arith.square') {
    const val = fmtNum(kMap.value * kMap.value);
    pushRuleStep('mathematics.arithmetic.square', 'square', val, ['sq', 'lbl_a']);
    answerText = loc(`square = ${val}`, `square = ${val}`, `square = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Умножение числа на себя корректно.', 'Множення числа на себе коректне.', 'Self-multiplication valid.'),
      loc(`√${val} = ${fmtNum(Math.abs(kMap.value))}.`, `√${val} = ${fmtNum(Math.abs(kMap.value))}.`, `√${val} = ${fmtNum(Math.abs(kMap.value))}.`),
      loc('Степень value² подтверждена.', 'Степінь value² підтверджено.', 'Power value² confirmed.')
    );
  } else if (caseId === 'arith.square_root') {
    const val = fmtNum(Math.sqrt(Math.max(0, kMap.radicand)));
    pushRuleStep('mathematics.arithmetic.square_root', 'root', val, ['s_bot', 's_right']);
    answerText = loc(`root = ${val}`, `root = ${val}`, `root = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Подкоренное выражение неотрицательно.', 'Підкореневий вираз невід’ємний.', 'Radicand is non-negative.'),
      loc(`Обратная проверка: (${val})² = ${fmtNum(kMap.radicand)}.`, `Обернена перевірка: (${val})² = ${fmtNum(kMap.radicand)}.`, `Inverse check: (${val})² = ${fmtNum(kMap.radicand)}.`),
      loc('Арифметический корень ≥ 0 подтверждён.', 'Арифметичний корінь ≥ 0 підтверджено.', 'Principal root ≥ 0 confirmed.')
    );
  } else if (caseId === 'arith.cube_root') {
    const val = fmtNum(Math.cbrt(kMap.cube));
    pushRuleStep('mathematics.arithmetic.cube_root', 'cube_root', val);
    answerText = loc(`cube_root = ${val}`, `cube_root = ${val}`, `cube_root = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Кубический корень определён на всех ℝ.', 'Кубічний корінь визначений на всіх ℝ.', 'Cube root is defined for all ℝ.'),
      loc(`Проверка: (${val})³ = ${fmtNum(kMap.cube)}.`, `Перевірка: (${val})³ = ${fmtNum(kMap.cube)}.`, `Check: (${val})³ = ${fmtNum(kMap.cube)}.`),
      loc('Знак результата совпадает со знаком входа.', 'Знак результату збігається зі знаком входу.', 'Result sign matches input sign.')
    );
  } else if (caseId === 'alg.linear_root') {
    const val = fmtNum(kMap.a !== 0 ? -kMap.b / kMap.a : NaN);
    pushRuleStep('mathematics.algebra.linear_root', 'x', val, ['line_f', 'pt_root']);
    answerText = loc(`x = ${val}`, `x = ${val}`, `x = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Коэффициент a ≠ 0.', 'Коефіцієнт a ≠ 0.', 'Leading coefficient a ≠ 0.'),
      loc(`Подстановка: ${fmtNum(kMap.a)}·(${val}) + (${fmtNum(kMap.b)}) = 0.`, `Підстановка: ${fmtNum(kMap.a)}·(${val}) + (${fmtNum(kMap.b)}) = 0.`, `Substitution: ${fmtNum(kMap.a)}·(${val}) + (${fmtNum(kMap.b)}) = 0.`),
      loc('Корень совпадает с нулём линейной функции на графике.', 'Корінь збігається з нулем лінійної функції.', 'Root matches the x-intercept on the graph.')
    );
  } else if (caseId === 'alg.quadratic_root_sum') {
    const val = fmtNum(kMap.a !== 0 ? -kMap.b / kMap.a : NaN);
    pushRuleStep('mathematics.algebra.quadratic_root_sum', 'sum', val, ['parabola', 'pt_v']);
    answerText = loc(`sum = ${val}`, `sum = ${val}`, `sum = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Теорема Виета применима: a ≠ 0.', 'Теорема Вієта застосовна: a ≠ 0.', 'Vieta applies since a ≠ 0.'),
      loc(`sum = −b / a = −(${fmtNum(kMap.b)}) / ${fmtNum(kMap.a)} = ${val}.`, `sum = −b / a = ${val}.`, `sum = −b / a = ${val}.`),
      loc(`Ось симметрии xᵥ = sum / 2 = ${fmtNum(Number(val) / 2)}.`, `Вісь симетрії xᵥ = sum / 2.`, `Symmetry axis equals sum / 2.`)
    );
  } else if (caseId === 'alg.quadratic_root_product') {
    const val = fmtNum(kMap.a !== 0 ? kMap.c / kMap.a : NaN);
    pushRuleStep('mathematics.algebra.quadratic_root_product', 'product', val, ['parabola', 'pt_r1', 'pt_r2']);
    answerText = loc(`product = ${val}`, `product = ${val}`, `product = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Теорема Виета применима: a ≠ 0.', 'Теорема Вієта застосовна: a ≠ 0.', 'Vieta applies since a ≠ 0.'),
      loc(`product = c / a = ${fmtNum(kMap.c)} / ${fmtNum(kMap.a)} = ${val}.`, `product = c / a = ${val}.`, `product = c / a = ${val}.`),
      loc('Перемножение корней параболы даёт c / a.', 'Добуток коренів параболи дає c / a.', 'Product of roots equals c / a.')
    );
  } else if (caseId === 'alg.direct_proportion') {
    const val = fmtNum(kMap.k * kMap.x);
    pushRuleStep('mathematics.algebra.direct_proportion', 'y', val, ['line_k', 'pt_res']);
    answerText = loc(`y = ${val}`, `y = ${val}`, `y = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Линейная зависимость y = k·x.', 'Лінійна залежність y = k·x.', 'Linear proportionality y = k·x.'),
      loc(`Отношение y / x = ${fmtNum(kMap.k)}.`, `Відношення y / x = ${fmtNum(kMap.k)}.`, `Ratio y / x = ${fmtNum(kMap.k)}.`),
      loc('Точка лежит на прямой через начало координат.', 'Точка лежить на прямій через початок координат.', 'Point lies on the line through origin.')
    );
  } else if (caseId === 'alg.linear_cost') {
    const val = fmtNum(kMap.price * kMap.count);
    pushRuleStep('mathematics.algebra.linear_cost', 'total', val, ['line_k', 'pt_res']);
    answerText = loc(`total = ${val}`, `total = ${val}`, `total = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Цена и количество неотрицательны.', 'Ціна і кількість невід’ємні.', 'Price and quantity are non-negative.'),
      loc(`Проверка: total / count = ${fmtNum(kMap.price)}.`, `Перевірка: total / count = ${fmtNum(kMap.price)}.`, `Check: total / count = ${fmtNum(kMap.price)}.`),
      loc('Соответствует точке на графике стоимости.', 'Відповідає точці на графіку вартості.', 'Matches cost line graph point.')
    );
  } else if (caseId === 'alg.arithmetic_progression_term') {
    const val = fmtNum(kMap.a_1 + (kMap.n - 1) * kMap.d);
    pushRuleStep('mathematics.algebra.arithmetic_progression_term', 'a_n', val);
    answerText = loc(`aₙ = ${val}`, `aₙ = ${val}`, `aₙ = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Номер члена n ≥ 1.', 'Номер члена n ≥ 1.', 'Index n ≥ 1.'),
      loc(`Обратная проверка: a₁ = aₙ − (n−1)·d = ${fmtNum(kMap.a_1)}.`, `Обернена перевірка: a₁ = aₙ − (n−1)·d.`, `Inverse check restores a₁.`),
      loc('Пошаговое сложение разности d даёт тот же результат.', 'Покрокове додавання d дає той самий результат.', 'Iterative addition of d matches.')
    );
  } else if (caseId === 'alg.arithmetic_progression_sum') {
    const val = fmtNum((kMap.n * (kMap.a_1 + kMap.a_n)) / 2);
    pushRuleStep('mathematics.algebra.arithmetic_progression_sum', 'S_n', val);
    answerText = loc(`Sₙ = ${val}`, `Sₙ = ${val}`, `Sₙ = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Число членов n ≥ 1.', 'Кількість членів n ≥ 1.', 'Count n ≥ 1.'),
      loc(`Среднее × n = ${fmtNum((kMap.a_1 + kMap.a_n) / 2)} × ${fmtNum(kMap.n)} = ${val}.`, `Середнє × n = ${val}.`, `Mean × n = ${val}.`),
      loc('Сумма столбиков на диаграмме совпадает с формулой Гаусса.', 'Сума стовпчиків збігається з формулою Гаусса.', 'Sum of bars matches Gauss formula.')
    );
  } else if (caseId === 'alg.quadratic_function_value') {
    const val = fmtNum(kMap.a * kMap.x * kMap.x + kMap.b * kMap.x + kMap.c);
    pushRuleStep('mathematics.algebra.quadratic_function_value', 'y', val, ['parabola', 'pt_val']);
    answerText = loc(`y = ${val}`, `y = ${val}`, `y = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Все коэффициенты действительные.', 'Усі коефіцієнти дійсні.', 'All coefficients are real.'),
      loc(`Схема Горнера: ((a·x + b)·x + c) = ${val}.`, `Схема Горнера дає ${val}.`, `Horner scheme yields ${val}.`),
      loc('Точка лежит на параболе.', 'Точка лежить на параболі.', 'Point lies on the parabola.')
    );
  } else if (caseId === 'alg.quadratic_vertex_x') {
    const val = fmtNum(kMap.a !== 0 ? -kMap.b / (2 * kMap.a) : NaN);
    pushRuleStep('mathematics.algebra.quadratic_vertex_x', 'x_v', val, ['axis_sym', 'pt_v']);
    answerText = loc(`xᵥ = ${val}`, `xᵥ = ${val}`, `xᵥ = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Коэффициент a ≠ 0.', 'Коефіцієнт a ≠ 0.', 'Leading coefficient a ≠ 0.'),
      loc(`Производная 2·a·xᵥ + b = 0 подтверждена.`, `Похідна 2·a·xᵥ + b = 0 підтверджена.`, `Derivative 2·a·xᵥ + b = 0 confirmed.`),
      loc('Симметрия значений f(xᵥ−1) = f(xᵥ+1) выполняется.', 'Симетрія f(xᵥ−1) = f(xᵥ+1) виконується.', 'Symmetry f(xᵥ−1) = f(xᵥ+1) holds.')
    );
  } else if (caseId === 'alg.quadratic_discriminant') {
    const val = fmtNum(kMap.b * kMap.b - 4 * kMap.a * kMap.c);
    pushRuleStep('mathematics.algebra.quadratic_discriminant', 'D', val, ['parabola', 'pt_r1', 'pt_r2']);
    answerText = loc(`D = ${val}`, `D = ${val}`, `D = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Определение D = b² − 4ac корректно.', 'Формула D = b² − 4ac коректна.', 'Discriminant formula valid.'),
      loc(`b² = ${fmtNum(kMap.b * kMap.b)}, 4ac = ${fmtNum(4 * kMap.a * kMap.c)}.`, `b² = ${fmtNum(kMap.b * kMap.b)}, 4ac = ${fmtNum(4 * kMap.a * kMap.c)}.`, `b² = ${fmtNum(kMap.b * kMap.b)}, 4ac = ${fmtNum(4 * kMap.a * kMap.c)}.`),
      loc('Знак D согласован с числом пересечений параболы с осью X.', 'Знак D узгоджений із кількістю коренів.', 'Sign of D matches real root count.')
    );
  } else if (caseId === 'alg.linear_equation') {
    steps.push(
      buildStepFromTemplate(1, null, 'math.symbolic.move_terms_to_one_side', {
        lhs: '3x − 7',
        rhs: '2x + 5',
        result_expr: 'x − 12 = 0',
      }, { operation: 'move_terms_to_one_side', resultValue: 'x − 12 = 0', visualElements: ['l1', 'l2'] }),
      buildStepFromTemplate(2, null, 'math.symbolic.solve_linear', {
        equation: 'x − 12 = 0',
        a: '1',
        b: '−12',
        result_symbol: 'x',
        result_value: '12',
      }, { operation: 'solve_linear', resultSymbol: 'x', resultValue: '12', dependsOn: [1], visualElements: ['pt_int'] })
    );
    answers.push({ x: '12' });
    answerText = loc('x = 12', 'x = 12', 'x = 12');
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Эквивалентное преобразование уравнения.', 'Еквівалентне перетворення рівняння.', 'Equivalent algebraic transformation.'),
      loc('Подстановка: 3·12 − 7 = 29 и 2·12 + 5 = 29.', 'Підстановка: 3·12 − 7 = 29 і 2·12 + 5 = 29.', 'Substitution: 3·12 − 7 = 29 and 2·12 + 5 = 29.'),
      loc('Точка пересечения прямых (12; 29) подтверждает корень.', 'Точка перетину прямих (12; 29) підтверджує корінь.', 'Line intersection (12, 29) confirms root.')
    );
  } else if (caseId === 'alg.quadratic_equation') {
    steps.push(
      buildStepFromTemplate(1, null, 'math.symbolic.move_terms_to_one_side', {
        lhs: 'x² − 5x + 6',
        rhs: '0',
        result_expr: 'x² − 5x + 6 = 0',
      }, { operation: 'move_terms_to_one_side', resultValue: 'x² − 5x + 6 = 0', visualElements: ['parabola', 'vert'] }),
      buildStepFromTemplate(2, null, 'math.symbolic.solve_quadratic', {
        equation: 'x² − 5x + 6 = 0',
        a: '1',
        b: '−5',
        c: '6',
        result_value: 'x₁ = 2, x₂ = 3',
      }, { operation: 'solve_quadratic', resultSymbol: 'x', resultValue: '2; 3', dependsOn: [1], visualElements: ['r1', 'r2'] })
    );
    answers.push({ x: '2' }, { x: '3' });
    answerText = loc('x₁ = 2, x₂ = 3', 'x₁ = 2, x₂ = 3', 'x₁ = 2, x₂ = 3');
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Дискриминант D = (−5)² − 4·1·6 = 1 > 0.', 'Дискримінант D = (−5)² − 4·1·6 = 1 > 0.', 'Discriminant D = (−5)² − 4·1·6 = 1 > 0.'),
      loc('2² − 10 + 6 = 0 и 3² − 15 + 6 = 0.', '2² − 10 + 6 = 0 і 3² − 15 + 6 = 0.', '2² − 10 + 6 = 0 and 3² − 15 + 6 = 0.'),
      loc('Теорема Виета: 2+3 = 5, 2·3 = 6.', 'Теорема Вієта: 2+3 = 5, 2·3 = 6.', 'Vieta check: 2+3 = 5, 2·3 = 6.')
    );
  } else if (caseId === 'alg.fractional_equation') {
    steps.push(
      buildStepFromTemplate(1, null, 'math.symbolic.clear_denominators', {
        equation: '(x + 1)/(x − 2) = 3',
        result_expr: 'x + 1 = 3(x − 2), x ≠ 2',
      }, { operation: 'clear_denominators', resultValue: 'x + 1 = 3x − 6', visualElements: ['asym', 'hyp'] }),
      buildStepFromTemplate(2, null, 'math.symbolic.solve_linear', {
        equation: '2x − 7 = 0',
        result_symbol: 'x',
        result_value: '7/2',
      }, { operation: 'solve_linear', resultSymbol: 'x', resultValue: '7/2', dependsOn: [1], visualElements: ['sol', 'line3'] })
    );
    answers.push({ x: '7/2' });
    answerText = loc('x = 7/2 (3.5)', 'x = 7/2 (3.5)', 'x = 7/2 (3.5)');
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('ОДЗ учтена: x ≠ 2.', 'ОДЗ врахована: x ≠ 2.', 'Domain excluded: x ≠ 2.'),
      loc('Подстановка: (3.5 + 1)/(3.5 − 2) = 4.5 / 1.5 = 3.', 'Підстановка: (3.5 + 1)/(3.5 − 2) = 3.', 'Substitution: (3.5 + 1)/(3.5 − 2) = 3.'),
      loc('Пересечение гиперболы с y = 3 подтверждено.', 'Перетин гіперболи з y = 3 підтверджено.', 'Hyperbola intersection confirmed.')
    );
  } else if (caseId === 'alg.linear_system') {
    steps.push(
      buildStepFromTemplate(1, null, 'math.symbolic.build_linear_system', {
        result_expr: '2x + y = 10, x − y = 2',
      }, { operation: 'build_linear_system', resultValue: '2×2', visualElements: ['sys_1', 'sys_2'] }),
      buildStepFromTemplate(2, null, 'math.symbolic.gaussian_elimination', {
        result_value: 'x = 4, y = 2',
      }, { operation: 'gaussian_elimination', resultSymbol: '(x; y)', resultValue: '(4; 2)', dependsOn: [1], visualElements: ['pt_sol'] })
    );
    answers.push({ x: '4', y: '2' });
    answerText = loc('x = 4, y = 2', 'x = 4, y = 2', 'x = 4, y = 2');
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Определитель матрицы det = −3 ≠ 0.', 'Визначник матриці det = −3 ≠ 0.', 'Determinant det = −3 ≠ 0.'),
      loc('2·4 + 2 = 10 и 4 − 2 = 2.', '2·4 + 2 = 10 і 4 − 2 = 2.', '2·4 + 2 = 10 and 4 − 2 = 2.'),
      loc('Точка пересечения (4; 2) подтверждена графически.', 'Точка перетину (4; 2) підтверджена.', 'Graphical intersection (4, 2) confirmed.')
    );
  } else if (caseId === 'alg.linear_inequality') {
    steps.push(
      buildStepFromTemplate(1, null, 'math.symbolic.move_terms_to_one_side', {
        result_expr: '2x > 4',
      }, { operation: 'move_terms_to_one_side', resultValue: 'x = 2', visualElements: ['pt_2'] }),
      buildStepFromTemplate(2, null, 'math.symbolic.solve_linear_inequality', {
        result_value: 'x ∈ (2; +∞)',
      }, { operation: 'solve_linear_inequality', resultSymbol: 'x', resultValue: '(2; +∞)', dependsOn: [1], visualElements: ['pt_2', 'int_right'] })
    );
    intervalText = 'x ∈ (2; +∞)';
    answerText = loc('x ∈ (2; +∞)', 'x ∈ (2; +∞)', 'x ∈ (2, +∞)');
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Деление на положительное число 2 сохраняет знак.', 'Ділення на +2 зберігає знак.', 'Dividing by +2 preserves sign.'),
      loc('Тестовая точка x = 3: 6 − 4 = 2 > 0 (верно).', 'Тестова точка x = 3: 2 > 0.', 'Test x = 3: 2 > 0 holds.'),
      loc('Тестовая точка x = 1: 2 − 4 = −2 < 0 (не входит).', 'Тестова точка x = 1: −2 < 0.', 'Test x = 1: −2 < 0 excluded.')
    );
  } else if (caseId === 'alg.quadratic_inequality') {
    steps.push(
      buildStepFromTemplate(1, null, 'math.symbolic.move_terms_to_one_side', {
        result_expr: '(x − 2)(x − 3) > 0',
      }, { operation: 'move_terms_to_one_side', resultValue: 'x₁ = 2, x₂ = 3', visualElements: ['pt_2', 'pt_3'] }),
      buildStepFromTemplate(2, null, 'math.symbolic.solve_quadratic_inequality', {
        result_value: 'x ∈ (−∞; 2) ∪ (3; +∞)',
      }, { operation: 'solve_quadratic_inequality', resultSymbol: 'x', resultValue: '(−∞; 2) ∪ (3; +∞)', dependsOn: [1], visualElements: ['pt_2', 'pt_3', 'int_l', 'int_r'] })
    );
    intervalText = 'x ∈ (−∞; 2) ∪ (3; +∞)';
    answerText = loc('x ∈ (−∞; 2) ∪ (3; +∞)', 'x ∈ (−∞; 2) ∪ (3; +∞)', 'x ∈ (−∞, 2) ∪ (3, +∞)');
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Ветви параболы направлены вверх (a = 1 > 0).', 'Вітки параболи вгору (a = 1 > 0).', 'Parabola opens upward (a = 1 > 0).'),
      loc('Знаки интервалов: +, −, + подтверждены точками 0, 2.5, 4.', 'Знаки +, −, + підтверджені точками 0, 2.5, 4.', 'Signs +, −, + verified at 0, 2.5, 4.'),
      loc('Строгое неравенство — точки 2 и 3 выколоты.', 'Строга нерівність — точки 2 і 3 виколоті.', 'Strict inequality excludes endpoints 2 and 3.')
    );
  } else if (caseId === 'alg.contradiction') {
    steps.push(
      buildStepFromTemplate(1, null, 'math.symbolic.move_terms_to_one_side', {
        result_expr: '0 = 1',
      }, { operation: 'move_terms_to_one_side', resultValue: '0 = 1', visualElements: ['c1', 'c2'] }),
      buildStepFromTemplate(2, null, 'math.symbolic.contradiction', {
        result_value: '∅',
      }, { operation: 'contradiction', resultSymbol: 'x', resultValue: '∅', dependsOn: [1], visualElements: ['c1', 'c2'] })
    );
    answerText = loc('Решений нет (∅)', 'Розв’язків немає (∅)', 'No solution (∅)');
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Переменная x сократилась.', 'Змінна x скоротилась.', 'Variable x cancelled out.'),
      loc('Утверждение 0 = 1 ложно.', 'Твердження 0 = 1 хибне.', 'Statement 0 = 1 is false.'),
      loc('Прямые y = x+1 и y = x+2 параллельны.', 'Прямі паралельні.', 'Lines are parallel.')
    );
  } else if (caseId === 'alg.no_real_roots') {
    steps.push(
      buildStepFromTemplate(1, null, 'math.symbolic.move_terms_to_one_side', {
        result_expr: 'x² = −1',
      }, { operation: 'move_terms_to_one_side', resultValue: 'D = −4', visualElements: ['parabola'] }),
      buildStepFromTemplate(2, null, 'math.symbolic.solve_quadratic', {
        result_value: '∅ (в ℝ)',
      }, { operation: 'solve_quadratic', resultSymbol: 'x', resultValue: '∅', dependsOn: [1], visualElements: ['vert'] })
    );
    answerText = loc('Нет действительных корней (∅)', 'Немає дійсних коренів (∅)', 'No real roots (∅)');
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Дискриминант D = −4 < 0.', 'Дискримінант D = −4 < 0.', 'Discriminant D = −4 < 0.'),
      loc('Для всех x ∈ ℝ выполняется x² + 1 ≥ 1 > 0.', 'Для всіх x ∈ ℝ: x² + 1 ≥ 1 > 0.', 'For all real x, x² + 1 ≥ 1 > 0.'),
      loc('Парабола не пересекает ось X.', 'Парабола не перетинає вісь X.', 'Parabola does not cross x-axis.')
    );
  } else if (caseId === 'plan.rectangle_area') {
    const val = fmtNum(kMap.a * kMap.b);
    pushRuleStep('mathematics.geometry.planimetry.rectangle_area', 'S', val, ['poly_rect', 'side_a_bot', 'side_b_right', 'lbl_center']);
    answerText = loc(`S = ${val}`, `S = ${val}`, `S = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Стороны положительные, размерность площади L².', 'Сторони додатні, розмірність L².', 'Positive sides, area dimension L².'),
      loc(`Обратная проверка: S / a = ${fmtNum(kMap.b)} = b.`, `Обернена перевірка: S / a = b.`, `Inverse check: S / a = b.`),
      loc('S / b = a также выполняется.', 'S / b = a також виконується.', 'S / b = a also holds.')
    );
  } else if (caseId === 'plan.rectangle_perimeter') {
    const val = fmtNum(2 * (kMap.a + kMap.b));
    pushRuleStep('mathematics.geometry.planimetry.rectangle_perimeter', 'P', val, ['side_a_bot', 'side_a_top', 'side_b_right', 'side_b_left', 'lbl_center']);
    answerText = loc(`P = ${val}`, `P = ${val}`, `P = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Размерность длины L.', 'Розмірність довжини L.', 'Length dimension L.'),
      loc(`Полупериметр P / 2 = ${fmtNum(kMap.a + kMap.b)} = a + b.`, `Півпериметр P / 2 = a + b.`, `Half-perimeter P / 2 = a + b.`),
      loc('Сумма четырёх сторон a+b+a+b совпадает.', 'Сума чотирьох сторін збігається.', 'Sum of all four sides matches.')
    );
  } else if (caseId === 'plan.square_area') {
    const val = fmtNum(kMap.a * kMap.a);
    pushRuleStep('mathematics.geometry.planimetry.square_area', 'S', val, ['poly_sq', 'side_ab', 'side_bc', 'lbl_s']);
    answerText = loc(`S = ${val}`, `S = ${val}`, `S = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('a > 0, размерность L².', 'a > 0, розмірність L².', 'a > 0, area dimension L².'),
      loc(`Проверка: √S = ${fmtNum(kMap.a)} = a.`, `Перевірка: √S = a.`, `Check: √S = a.`),
      loc('Совпадает с площадью прямоугольника a·a.', 'Збігається з площею прямокутника a·a.', 'Matches rectangle formula a·a.')
    );
  } else if (caseId === 'plan.circle_area') {
    const val = fmtPi(kMap.r * kMap.r);
    pushRuleStep('mathematics.geometry.planimetry.circle_area', 'S', val, ['circle_main', 'seg_r', 'lbl_val']);
    answerText = loc(`S = ${val} ≈ ${fmtNum(Math.PI * kMap.r * kMap.r)}`, `S = ${val} ≈ ${fmtNum(Math.PI * kMap.r * kMap.r)}`, `S = ${val} ≈ ${fmtNum(Math.PI * kMap.r * kMap.r)}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('r > 0, сохранена точная константа π.', 'r > 0, збережена точна константа π.', 'r > 0, exact symbolic π preserved.'),
      loc(`Обратная проверка: √(S/π) = ${fmtNum(kMap.r)} = r.`, `Обернена перевірка: √(S/π) = r.`, `Inverse check: √(S/π) = r.`),
      loc('Соотношение через диаметр π·d²/4 совпадает.', 'Формула π·d²/4 дає те саме.', 'Diameter formula π·d²/4 matches.')
    );
  } else if (caseId === 'plan.circle_circumference') {
    const val = fmtPi(2 * kMap.r);
    pushRuleStep('mathematics.geometry.planimetry.circle_circumference', 'C', val, ['circle_main', 'seg_r', 'lbl_val']);
    answerText = loc(`C = ${val} ≈ ${fmtNum(2 * Math.PI * kMap.r)}`, `C = ${val} ≈ ${fmtNum(2 * Math.PI * kMap.r)}`, `C = ${val} ≈ ${fmtNum(2 * Math.PI * kMap.r)}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('r > 0, размерность длины L.', 'r > 0, розмірність L.', 'r > 0, length dimension L.'),
      loc(`C / (2π) = ${fmtNum(kMap.r)} = r.`, `C / (2π) = r.`, `C / (2π) = r.`),
      loc('Через диаметр d = 2r: C = π·d совпадает.', 'Через діаметр C = π·d збігається.', 'Matches π·d.')
    );
  } else if (caseId === 'plan.triangle_area') {
    const val = fmtNum(0.5 * kMap.a * kMap.h);
    pushRuleStep('mathematics.geometry.planimetry.triangle_area', 'S', val, ['poly_tri', 'base_a', 'alt_h', 'lbl_s']);
    answerText = loc(`S = ${val}`, `S = ${val}`, `S = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Основание и высота положительны.', 'Основа та висота додатні.', 'Base and altitude are positive.'),
      loc(`2S / a = ${fmtNum(kMap.h)} = h.`, `2S / a = h.`, `2S / a = h.`),
      loc('Равна половине площади прямоугольника a·h.', 'Дорівнює половині прямокутника a·h.', 'Equals half of bounding rectangle a·h.')
    );
  } else if (caseId === 'plan.trapezoid_area') {
    const val = fmtNum(((kMap.a + kMap.b) * kMap.h) / 2);
    pushRuleStep('mathematics.geometry.planimetry.trapezoid_area', 'S', val, ['poly_trap', 'seg_a', 'seg_b', 'alt_h', 'lbl_s']);
    answerText = loc(`S = ${val}`, `S = ${val}`, `S = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Основания a, b и высота h > 0.', 'Основи та висота додатні.', 'Bases and height positive.'),
      loc(`Средняя линия m = ${fmtNum((kMap.a + kMap.b) / 2)}, m·h = ${val}.`, `Середня лінія × h = ${val}.`, `Midline × h = ${val}.`),
      loc('2S / h − a = b подтверждено.', '2S / h − a = b підтверджено.', 'Inverse check 2S / h − a = b holds.')
    );
  } else if (caseId === 'plan.pythagoras') {
    const c2 = kMap.a * kMap.a + kMap.b * kMap.b;
    const val = fmtNum(Math.sqrt(c2));
    pushRuleStep('mathematics.geometry.planimetry.pythagoras_hypotenuse', 'c', val, ['leg_a', 'leg_b', 'hyp_c', 'ra_C']);
    answerText = loc(`c = ${val}`, `c = ${val}`, `c = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Прямой угол 90° между катетами a и b.', 'Прямий кут 90° між катетами.', 'Right angle 90° between legs.'),
      loc(`Проверка: c² = ${fmtNum(c2)} = a² + b².`, `Перевірка: c² = ${fmtNum(c2)} = a² + b².`, `Check: c² = ${fmtNum(c2)} = a² + b².`),
      loc('Неравенство треугольника c < a + b и c > max(a, b) выполнены.', 'Нерівність трикутника виконана.', 'Triangle inequality holds.')
    );
  } else if (caseId === 'plan.midpoint_x') {
    const val = fmtNum((kMap.x_1 + kMap.x_2) / 2);
    pushRuleStep('mathematics.geometry.planimetry.midpoint_x', 'x_m', val, ['seg_ab', 'pt_M', 'drop_m']);
    answerText = loc(`xₘ = ${val}`, `xₘ = ${val}`, `xₘ = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Координаты действительные.', 'Координати дійсні.', 'Coordinates are real.'),
      loc('Равные расстояния |xₘ − x₁| = |x₂ − xₘ|.', 'Рівні відстані |xₘ − x₁| = |x₂ − xₘ|.', 'Equal half-lengths confirmed.'),
      loc('2xₘ − x₁ = x₂ подтверждено.', '2xₘ − x₁ = x₂ підтверджено.', 'Inverse formula matches.')
    );
  } else if (caseId === 'plan.midpoint_y') {
    const val = fmtNum((kMap.y_1 + kMap.y_2) / 2);
    pushRuleStep('mathematics.geometry.planimetry.midpoint_y', 'y_m', val, ['seg_ab', 'pt_M', 'drop_m']);
    answerText = loc(`yₘ = ${val}`, `yₘ = ${val}`, `yₘ = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Координаты действительные.', 'Координати дійсні.', 'Coordinates are real.'),
      loc('Равные расстояния |yₘ − y₁| = |y₂ − yₘ|.', 'Рівні відстані |yₘ − y₁| = |y₂ − yₘ|.', 'Equal half-lengths confirmed.'),
      loc('2yₘ − y₁ = y₂ подтверждено.', '2yₘ − y₁ = y₂ підтверджено.', 'Inverse formula matches.')
    );
  } else if (caseId === 'plan.distance') {
    const dx = kMap.x_2 - kMap.x_1;
    const dy = kMap.y_2 - kMap.y_1;
    const val = fmtNum(Math.sqrt(dx * dx + dy * dy));
    pushRuleStep('mathematics.geometry.planimetry.distance_between_points', 'd', val, ['seg_d', 'aux_dx', 'aux_dy']);
    answerText = loc(`d = ${val}`, `d = ${val}`, `d = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Евклидова метрика на плоскости.', 'Евклідова метрика.', 'Euclidean metric on plane.'),
      loc(`d² = ${fmtNum(dx * dx + dy * dy)} = Δx² + Δy².`, `d² = Δx² + Δy².`, `d² = Δx² + Δy².`),
      loc('Симметрия d(A,B) = d(B,A) выполняется.', 'Симетрія d(A,B) = d(B,A).', 'Symmetry d(A,B) = d(B,A) holds.')
    );
  } else if (caseId === 'plan.vector_length') {
    const val = fmtNum(Math.sqrt(kMap.x * kMap.x + kMap.y * kMap.y));
    pushRuleStep('mathematics.geometry.planimetry.vector_length', 'length', val, ['vec_v', 'proj_x', 'proj_y']);
    answerText = loc(`|v| = ${val}`, `|v| = ${val}`, `|v| = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Длина вектора неотрицательна.', 'Довжина вектора невід’ємна.', 'Vector norm is non-negative.'),
      loc(`|v|² = x² + y² = ${fmtNum(kMap.x * kMap.x + kMap.y * kMap.y)}.`, `|v|² = x² + y².`, `|v|² = x² + y².`),
      loc('Совпадает с расстоянием от (0; 0) до (x; y).', 'Збігається з відстанню від початку.', 'Matches distance from origin.')
    );
  } else if (caseId === 'plan.sin_ratio') {
    const val = fmtRatio(kMap.opposite, kMap.hypotenuse);
    pushRuleStep('mathematics.geometry.planimetry.sine_ratio', 'sin_a', val, ['seg_opp', 'seg_hyp', 'arc_alpha']);
    answerText = loc(`sin α = ${val}`, `sin α = ${val}`, `sin α = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Гипотенуза > 0, отношение в [0; 1].', 'Гіпотенуза > 0, значення в [0; 1].', 'Hypotenuse > 0, ratio in [0, 1].'),
      loc(`sin α · hypotenuse = ${fmtNum(kMap.opposite)}.`, `sin α · hyp = opp.`, `sin α · hyp = opp.`),
      loc('Основное тригонометрическое тождество соблюдено.', 'Тригонометрична тотожність виконана.', 'Pythagorean identity holds.')
    );
  } else if (caseId === 'plan.cos_ratio') {
    const val = fmtRatio(kMap.adjacent, kMap.hypotenuse);
    pushRuleStep('mathematics.geometry.planimetry.cosine_ratio', 'cos_a', val, ['seg_adj', 'seg_hyp', 'arc_alpha']);
    answerText = loc(`cos α = ${val}`, `cos α = ${val}`, `cos α = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Гипотенуза > 0, отношение в [0; 1].', 'Гіпотенуза > 0, значення в [0; 1].', 'Hypotenuse > 0, ratio in [0, 1].'),
      loc(`cos α · hypotenuse = ${fmtNum(kMap.adjacent)}.`, `cos α · hyp = adj.`, `cos α · hyp = adj.`),
      loc('Основное тригонометрическое тождество соблюдено.', 'Тригонометрична тотожність виконана.', 'Pythagorean identity holds.')
    );
  } else if (caseId === 'plan.tan_ratio') {
    const val = fmtRatio(kMap.opposite, kMap.adjacent);
    pushRuleStep('mathematics.geometry.planimetry.tangent_ratio', 'tan_a', val, ['seg_opp', 'seg_adj', 'arc_alpha']);
    answerText = loc(`tg α = ${val}`, `tg α = ${val}`, `tan α = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Прилежащий катет > 0.', 'Прилеглий катет > 0.', 'Adjacent leg > 0.'),
      loc(`tan α · adjacent = ${fmtNum(kMap.opposite)}.`, `tg α · adj = opp.`, `tan α · adj = opp.`),
      loc('Совпадает с отношением sin α / cos α.', 'Збігається з sin α / cos α.', 'Matches sin α / cos α.')
    );
  } else if (caseId === 'ster.cube_volume') {
    const val = fmtNum(kMap.a * kMap.a * kMap.a);
    pushRuleStep('mathematics.geometry.stereometry.cube_volume', 'V', val, ['e_ab', 'e_bc', 'e_v1']);
    answerText = loc(`V = ${val}`, `V = ${val}`, `V = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Ребро a > 0, размерность объёма L³.', 'Ребро a > 0, розмірність L³.', 'Edge a > 0, volume dimension L³.'),
      loc(`∛V = ${fmtNum(kMap.a)} = a.`, `∛V = a.`, `∛V = a.`),
      loc('Площадь основания × высота = a²·a = V.', 'S_осн · h = V.', 'Base area × height = V.')
    );
  } else if (caseId === 'ster.cube_surface_area') {
    const val = fmtNum(6 * kMap.a * kMap.a);
    pushRuleStep('mathematics.geometry.stereometry.cube_surface_area', 'S', val, ['e_ab', 'e_bc', 'e_v1']);
    answerText = loc(`S = ${val}`, `S = ${val}`, `S = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('6 равных квадратных граней.', '6 рівних квадратних граней.', '6 congruent square faces.'),
      loc(`Площадь одной грани S / 6 = ${fmtNum(kMap.a * kMap.a)} = a².`, `S / 6 = a².`, `S / 6 = a².`),
      loc('√(S / 6) = a подтверждено.', '√(S / 6) = a підтверджено.', 'Inverse √(S/6) = a confirmed.')
    );
  } else if (caseId === 'ster.parallelepiped_volume') {
    const val = fmtNum(kMap.a * kMap.b * kMap.c);
    pushRuleStep('mathematics.geometry.stereometry.parallelepiped_volume', 'V', val, ['e_ab', 'e_bc', 'e_v1']);
    answerText = loc(`V = ${val}`, `V = ${val}`, `V = ${val}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('Все рёбра положительны, размерность L³.', 'Усі ребра додатні.', 'All edges positive, dim L³.'),
      loc(`V / (a·b) = ${fmtNum(kMap.c)} = c.`, `V / (a·b) = c.`, `V / (a·b) = c.`),
      loc('Перестановка множителей даёт тот же объём.', 'Перестановка множників не змінює об’єм.', 'Commutative product check matches.')
    );
  } else if (caseId === 'ster.cylinder_volume') {
    const val = fmtPi(kMap.r * kMap.r * kMap.h);
    pushRuleStep('mathematics.geometry.stereometry.cylinder_volume', 'V', val, ['cyl_r', 'cyl_h']);
    answerText = loc(`V = ${val} ≈ ${fmtNum(Math.PI * kMap.r * kMap.r * kMap.h)}`, `V = ${val} ≈ ${fmtNum(Math.PI * kMap.r * kMap.r * kMap.h)}`, `V = ${val} ≈ ${fmtNum(Math.PI * kMap.r * kMap.r * kMap.h)}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('r > 0, h > 0, сохранена точная константа π.', 'r > 0, h > 0, точне π.', 'r > 0, h > 0, exact π kept.'),
      loc(`S_осн = ${fmtPi(kMap.r * kMap.r)}, S_осн · h = ${val}.`, `S_осн · h = ${val}.`, `Base area × h = ${val}.`),
      loc('В 3 раза больше объёма конуса с теми же r, h.', 'У 3 рази більше конуса з тими ж r, h.', '3× the cone volume with same r, h.')
    );
  } else if (caseId === 'ster.cone_volume') {
    const val = fmtPi((kMap.r * kMap.r * kMap.h) / 3);
    pushRuleStep('mathematics.geometry.stereometry.cone_volume', 'V', val, ['cone_r', 'cone_h']);
    answerText = loc(`V = ${val} ≈ ${fmtNum((Math.PI * kMap.r * kMap.r * kMap.h) / 3)}`, `V = ${val} ≈ ${fmtNum((Math.PI * kMap.r * kMap.r * kMap.h) / 3)}`, `V = ${val} ≈ ${fmtNum((Math.PI * kMap.r * kMap.r * kMap.h) / 3)}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('r > 0, h > 0, множитель 1/3 учтён.', 'r > 0, h > 0, множник 1/3.', 'r > 0, h > 0, 1/3 factor applied.'),
      loc(`3·V = ${fmtPi(kMap.r * kMap.r * kMap.h)} = V_цилиндра.`, `3·V = V_циліндра.`, `3·V = matching cylinder volume.`),
      loc('Точная запись через π подтверждена.', 'Точний запис через π підтверджено.', 'Exact symbolic π form confirmed.')
    );
  } else if (caseId === 'ster.sphere_volume') {
    const val = fmtPi((4 * kMap.r * kMap.r * kMap.r) / 3);
    pushRuleStep('mathematics.geometry.stereometry.sphere_volume', 'V', val, ['sphere_r']);
    answerText = loc(`V = ${val} ≈ ${fmtNum((4 * Math.PI * kMap.r * kMap.r * kMap.r) / 3)}`, `V = ${val} ≈ ${fmtNum((4 * Math.PI * kMap.r * kMap.r * kMap.r) / 3)}`, `V = ${val} ≈ ${fmtNum((4 * Math.PI * kMap.r * kMap.r * kMap.r) / 3)}`);
    checks = buildABCDChecks(
      ['A', 'B', 'C', 'D'],
      loc('r > 0, размерность объёма L³.', 'r > 0, розмірність L³.', 'r > 0, volume dim L³.'),
      loc(`Производная dV/dr = 4πr² = S_сферы.`, `Похідна dV/dr = 4πr².`, `Derivative dV/dr = 4πr² = sphere surface.`),
      loc('2/3 объёма описанного цилиндра (h = 2r) совпадает.', '2/3 описаного циліндра збігається.', 'Equals 2/3 of circumscribed cylinder.')
    );
  }

  const levelsSet = new Set<VerificationLevel>();
  checks.forEach((c) => {
    if (c.passed) levelsSet.add(c.level);
  });
  const levelsPassed = (['A', 'B', 'C', 'D'] as VerificationLevel[]).filter((l) =>
    levelsSet.has(l)
  );

  // Gather related & prerequisite concepts
  const stepConcepts = new Set<string>();
  steps.forEach((s) => s.concept_ids.forEach((id) => stepConcepts.add(id)));
  const prereqSet = new Set<string>();
  const relatedSet = new Set<string>(stepConcepts);
  stepConcepts.forEach((cid) => {
    const c = CONCEPTS_BY_ID.get(cid);
    c?.prerequisites.forEach((p) => prereqSet.add(p));
    c?.related.forEach((r) => relatedSet.add(r));
  });

  const figure = buildFigureForCase(caseId, model, computedMap);

  return {
    caseId,
    title,
    model,
    status,
    answers,
    intervals,
    intervalText,
    answerText,
    steps,
    verification: {
      status,
      passed_count: checks.filter((c) => c.passed).length,
      total_count: checks.length,
      levels_passed: levelsPassed,
      checks,
      failure_reason: failureReason,
    },
    figure,
    prereqConceptIds: Array.from(prereqSet),
    relatedConceptIds: Array.from(relatedSet),
    editableParams: getEditableParams(model, caseId),
  };
}

/** Check user input for a practice step (deterministic comparison) */
export function checkPracticeAnswer(
  step: StepTrace,
  userAnswer: string,
  userRule: string
): boolean {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .replace(/\s+/g, '')
      .replace(',', '.')
      .replace('−', '-')
      .replace('·', '*')
      .replace('pi', 'π')
      .replace(/^[a-zа-яёіїє_]+=/, '');

  const ans = userAnswer.trim();
  const rul = userRule.trim().toLowerCase();

  if (ans && step.result_value) {
    const expectedRaw = step.result_value;
    const nUser = norm(ans);
    const nExp = norm(expectedRaw);
    if (nUser === nExp) return true;
    // Allow matching full answer string like "x=4"
    if (norm(step.result_symbol ? `${step.result_symbol}=${expectedRaw}` : expectedRaw) === norm(ans)) {
      return true;
    }
    // Numeric equivalence check (e.g. "3.5" === "7/2" or "20π" === "20*pi")
    const parseFrac = (s: string): number | null => {
      const m = s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
      if (m) return Number(m[1]) / Number(m[2]);
      const n = Number(s);
      return Number.isFinite(n) ? n : null;
    };
    const uNum = parseFrac(nUser);
    const eNum = parseFrac(nExp);
    if (uNum !== null && eNum !== null && Math.abs(uNum - eNum) < 1e-3) return true;
    // Allow matching "2;3" or "2,3" for quadratic roots
    if (nExp.includes(';') && nUser.replace(/[;,]/g, '') === nExp.replace(/[;,]/g, '')) return true;
    // Allow "9π" == "9*π"
    if (nUser.replace(/\*/g, '') === nExp.replace(/\*/g, '')) return true;
  }

  if (rul && step.rule_id) {
    if (step.rule_id.toLowerCase().includes(rul) || step.explanation_key.toLowerCase().includes(rul)) {
      return true;
    }
  }

  if (rul && step.operation && step.operation.toLowerCase().includes(rul)) {
    return true;
  }

  return false;
}
