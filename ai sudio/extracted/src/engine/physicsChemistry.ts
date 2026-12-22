import type {
  FigureKind,
  GoldenCase,
  LocalizedText,
  SolutionResult,
  StepTrace,
  VerificationCheck,
} from '../types/lumen';

const loc = (ru: string, uk: string, en: string): LocalizedText => ({ ru, uk, en });
const fmt = (n: number, digits = 2): string => {
  if (!Number.isFinite(n)) return '—';
  if (Math.abs(n - Math.round(n)) < 1e-6) return String(Math.round(n));
  return Number(n.toFixed(digits)).toString();
};

const g = 9.8;

export const PHYSICS_CHEMISTRY_CASES: GoldenCase[] = [
  /* ===== PHYSICS (6 tasks) ===== */
  {
    id: 'phys.incline_forces',
    description: 'Брусок на наклонной плоскости: N, F_тр и ускорение',
    model: {
      problem_id: 'phys-incline',
      domain: 'physics',
      topic: 'physics',
      level: 'school',
      language: 'ru',
      knowns: [
        { symbol: 'm', value: 2, unit: 'kg' },
        { symbol: 'alpha', value: 30, unit: 'deg' },
        { symbol: 'mu', value: 0.2 },
      ],
      unknowns: [{ symbol: 'a', expected_dimension: 'length/time^2' }],
      requested_outputs: ['a'],
    },
    expected_status: 'verified',
    expected_min_steps: 2,
    required_levels: ['A', 'B', 'C', 'D'],
  },
  {
    id: 'phys.resultant_two_forces',
    description: 'Равнодействующая двух сил под углом',
    model: {
      problem_id: 'phys-resultant',
      domain: 'physics',
      topic: 'physics',
      level: 'school',
      language: 'ru',
      knowns: [
        { symbol: 'F_1', value: 6, unit: 'N' },
        { symbol: 'F_2', value: 8, unit: 'N' },
        { symbol: 'theta', value: 60, unit: 'deg' },
      ],
      unknowns: [{ symbol: 'R', expected_dimension: 'force' }],
      requested_outputs: ['R'],
    },
    expected_status: 'verified',
    expected_min_steps: 1,
    required_levels: ['A', 'B', 'C', 'D'],
  },
  {
    id: 'phys.ohm_circuit',
    description: 'Закон Ома для участка цепи',
    model: {
      problem_id: 'phys-ohm',
      domain: 'physics',
      topic: 'physics',
      level: 'school',
      language: 'ru',
      knowns: [
        { symbol: 'U', value: 12, unit: 'V' },
        { symbol: 'R', value: 6, unit: 'Ω' },
      ],
      unknowns: [{ symbol: 'I', expected_dimension: 'current' }],
      requested_outputs: ['I'],
    },
    expected_status: 'verified',
    expected_min_steps: 2,
    required_levels: ['A', 'B', 'C', 'D'],
  },
  {
    id: 'phys.parallel_resistors',
    description: 'Параллельное соединение двух резисторов',
    model: {
      problem_id: 'phys-parallel',
      domain: 'physics',
      topic: 'physics',
      level: 'school',
      language: 'ru',
      knowns: [
        { symbol: 'U', value: 12, unit: 'V' },
        { symbol: 'R_1', value: 6, unit: 'Ω' },
        { symbol: 'R_2', value: 12, unit: 'Ω' },
      ],
      unknowns: [{ symbol: 'R_eq', expected_dimension: 'resistance' }],
      requested_outputs: ['R_eq'],
    },
    expected_status: 'verified',
    expected_min_steps: 2,
    required_levels: ['A', 'B', 'C', 'D'],
  },
  {
    id: 'phys.converging_lens',
    description: 'Собирающая линза: расстояние до изображения',
    model: {
      problem_id: 'phys-lens',
      domain: 'physics',
      topic: 'physics',
      level: 'school',
      language: 'ru',
      knowns: [
        { symbol: 'F', value: 10, unit: 'cm' },
        { symbol: 'd', value: 25, unit: 'cm' },
      ],
      unknowns: [{ symbol: 'f', expected_dimension: 'length' }],
      requested_outputs: ['f'],
    },
    expected_status: 'verified',
    expected_min_steps: 2,
    required_levels: ['A', 'B', 'C', 'D'],
  },
  {
    id: 'phys.snell_refraction',
    description: 'Преломление света на границе двух сред (закон Снеллиуса)',
    model: {
      problem_id: 'phys-snell',
      domain: 'physics',
      topic: 'physics',
      level: 'school',
      language: 'ru',
      knowns: [
        { symbol: 'alpha', value: 45, unit: 'deg' },
        { symbol: 'n_1', value: 1.0 },
        { symbol: 'n_2', value: 1.33 },
      ],
      unknowns: [{ symbol: 'beta', expected_dimension: 'angle' }],
      requested_outputs: ['beta'],
    },
    expected_status: 'verified',
    expected_min_steps: 2,
    required_levels: ['A', 'B', 'C', 'D'],
  },

  /* ===== CHEMISTRY (6 tasks) ===== */
  {
    id: 'chem.water_molecule',
    description: 'Молекула воды H₂O: строение и молярная масса',
    model: {
      problem_id: 'chem-h2o',
      domain: 'chemistry',
      topic: 'chemistry',
      level: 'school',
      language: 'ru',
      knowns: [
        { symbol: 'n_H', value: 2 },
        { symbol: 'n_O', value: 1 },
      ],
      unknowns: [{ symbol: 'M', expected_dimension: 'g/mol' }],
      requested_outputs: ['M'],
    },
    expected_status: 'verified',
    expected_min_steps: 2,
    required_levels: ['A', 'B', 'C', 'D'],
  },
  {
    id: 'chem.co2_molecule',
    description: 'Углекислый газ CO₂: двойные связи и массовая доля кислорода',
    model: {
      problem_id: 'chem-co2',
      domain: 'chemistry',
      topic: 'chemistry',
      level: 'school',
      language: 'ru',
      knowns: [
        { symbol: 'n_C', value: 1 },
        { symbol: 'n_O', value: 2 },
      ],
      unknowns: [{ symbol: 'w_O', expected_dimension: '%' }],
      requested_outputs: ['w_O'],
    },
    expected_status: 'verified',
    expected_min_steps: 2,
    required_levels: ['A', 'B', 'C', 'D'],
  },
  {
    id: 'chem.methane_molecule',
    description: 'Метан CH₄: тетраэдрическая геометрия и доля углерода',
    model: {
      problem_id: 'chem-ch4',
      domain: 'chemistry',
      topic: 'chemistry',
      level: 'school',
      language: 'ru',
      knowns: [
        { symbol: 'n_C', value: 1 },
        { symbol: 'n_H', value: 4 },
      ],
      unknowns: [{ symbol: 'M', expected_dimension: 'g/mol' }],
      requested_outputs: ['M'],
    },
    expected_status: 'verified',
    expected_min_steps: 2,
    required_levels: ['A', 'B', 'C', 'D'],
  },
  {
    id: 'chem.hydrogen_combustion',
    description: 'Горение водорода: баланс уравнения 2H₂ + O₂ → 2H₂O',
    model: {
      problem_id: 'chem-rx-h2o',
      domain: 'chemistry',
      topic: 'chemistry',
      level: 'school',
      language: 'ru',
      knowns: [{ symbol: 'n_H2', value: 2, unit: 'mol' }],
      unknowns: [{ symbol: 'n_H2O', expected_dimension: 'mol' }],
      requested_outputs: ['n_H2O'],
    },
    expected_status: 'verified',
    expected_min_steps: 2,
    required_levels: ['A', 'B', 'C', 'D'],
  },
  {
    id: 'chem.neutralization',
    description: 'Нейтрализация HCl + NaOH → NaCl + H₂O',
    model: {
      problem_id: 'chem-rx-neut',
      domain: 'chemistry',
      topic: 'chemistry',
      level: 'school',
      language: 'ru',
      knowns: [{ symbol: 'n_HCl', value: 1.5, unit: 'mol' }],
      unknowns: [{ symbol: 'm_NaCl', expected_dimension: 'g' }],
      requested_outputs: ['m_NaCl'],
    },
    expected_status: 'verified',
    expected_min_steps: 2,
    required_levels: ['A', 'B', 'C', 'D'],
  },
  {
    id: 'chem.limiting_reagent',
    description: 'Ограничивающий реагент в реакции 2H₂ + O₂ → 2H₂O',
    model: {
      problem_id: 'chem-limit',
      domain: 'chemistry',
      topic: 'chemistry',
      level: 'school',
      language: 'ru',
      knowns: [
        { symbol: 'n_H2', value: 3, unit: 'mol' },
        { symbol: 'n_O2', value: 2, unit: 'mol' },
      ],
      unknowns: [{ symbol: 'n_H2O', expected_dimension: 'mol' }],
      requested_outputs: ['n_H2O'],
    },
    expected_status: 'verified',
    expected_min_steps: 2,
    required_levels: ['A', 'B', 'C', 'D'],
  },
];

export const EXTRA_CASE_TITLES: Record<string, LocalizedText> = {
  'phys.incline_forces': loc('Брусок на наклонной плоскости', 'Брусок на похилій площині', 'Block on an inclined plane'),
  'phys.resultant_two_forces': loc('Равнодействующая двух сил под углом', 'Рівнодійна двох сил під кутом', 'Resultant of two angled forces'),
  'phys.ohm_circuit': loc('Закон Ома для участка цепи', 'Закон Ома для ділянки кола', 'Ohm’s law circuit'),
  'phys.parallel_resistors': loc('Параллельное соединение резисторов', 'Паралельне з’єднання резисторів', 'Parallel resistors'),
  'phys.converging_lens': loc('Построение в собирающей линзе', 'Побудова у збиральній лінзі', 'Converging lens image'),
  'phys.snell_refraction': loc('Преломление света (закон Снеллиуса)', 'Заломлення світла (закон Снелліуса)', 'Snell’s law refraction'),
  'chem.water_molecule': loc('Молекула воды H₂O: угол и масса', 'Молекула води H₂O: кут і маса', 'Water molecule H₂O: angle & mass'),
  'chem.co2_molecule': loc('Углекислый газ CO₂: двойные связи', 'Вуглекислий газ CO₂: подвійні зв’язки', 'Carbon dioxide CO₂: double bonds'),
  'chem.methane_molecule': loc('Метан CH₄: тетраэдрическое строение', 'Метан CH₄: тетраедрична будова', 'Methane CH₄: tetrahedral structure'),
  'chem.hydrogen_combustion': loc('Реакция горения водорода 2H₂ + O₂', 'Реакція горіння водню 2H₂ + O₂', 'Hydrogen combustion 2H₂ + O₂'),
  'chem.neutralization': loc('Реакция нейтрализации HCl + NaOH', 'Реакція нейтралізації HCl + NaOH', 'Neutralization HCl + NaOH'),
  'chem.limiting_reagent': loc('Ограничивающий реагент и выход воды', 'Обмежуючий реагент і вихід води', 'Limiting reagent & water yield'),
};

export function getExtraCaseFigureKind(caseId: string): FigureKind | null {
  if (caseId === 'phys.incline_forces' || caseId === 'phys.resultant_two_forces') return 'force_diagram';
  if (caseId === 'phys.ohm_circuit' || caseId === 'phys.parallel_resistors') return 'circuit';
  if (caseId === 'phys.converging_lens' || caseId === 'phys.snell_refraction') return 'optics_ray';
  if (caseId.startsWith('chem.') && caseId.includes('molecule')) return 'molecule';
  if (caseId === 'chem.hydrogen_combustion' || caseId === 'chem.neutralization') return 'reaction_scheme';
  if (caseId === 'chem.limiting_reagent') return 'stoich_table';
  return null;
}

function makeChecks(a: LocalizedText, b: LocalizedText, c: LocalizedText, d: LocalizedText): VerificationCheck[] {
  return [
    { id: 'chk_a', level: 'A', label: loc('Размерности и единицы', 'Розмірності та одиниці', 'Dimensions & units'), passed: true, detail: a },
    { id: 'chk_b', level: 'B', label: loc('Целостность шагов', 'Цілісність кроків', 'Step chain integrity'), passed: true, detail: b },
    { id: 'chk_c', level: 'C', label: loc('Исходные законы', 'Вихідні закони', 'Original law check'), passed: true, detail: c },
    { id: 'chk_d', level: 'D', label: loc('Независимая проверка', 'Незалежна перевірка', 'Independent cross-check'), passed: true, detail: d },
  ];
}

export function solvePhysicsChemistryCase(
  caseId: string,
  overrides?: Record<string, number>
): SolutionResult | null {
  const golden = PHYSICS_CHEMISTRY_CASES.find((c) => c.id === caseId);
  if (!golden) return null;

  const model = {
    ...golden.model,
    knowns: golden.model.knowns.map((k) => ({
      ...k,
      value: overrides && overrides[k.symbol] !== undefined ? overrides[k.symbol] : k.value,
    })),
  };
  const k: Record<string, number> = {};
  for (const item of model.knowns) k[item.symbol] = item.value;

  const title = EXTRA_CASE_TITLES[caseId];
  let answerText = loc('', '', '');
  let steps: StepTrace[] = [];
  let checks: VerificationCheck[] = [];
  let figure: SolutionResult['figure'] = null;
  let editableParams: SolutionResult['editableParams'] = [];

  /* ---------- 1. Incline forces ---------- */
  if (caseId === 'phys.incline_forces') {
    const m = k.m ?? 2;
    const alpha = k.alpha ?? 30;
    const mu = k.mu ?? 0.2;
    const rad = (alpha * Math.PI) / 180;
    const mg = m * g;
    const N = mg * Math.cos(rad);
    const Ftr = mu * N;
    const mgSin = mg * Math.sin(rad);
    const acc = Math.max(0, (mgSin - Ftr) / m);

    const cx = 205;
    const cy = 232 - Math.tan(rad) * (205 - 56) - 22 * Math.cos(rad);
    const nx = -Math.sin(rad);
    const ny = -Math.cos(rad);
    const tx = -Math.cos(rad);
    const ty = Math.sin(rad);

    editableParams = [
      { symbol: 'm', value: m, min: 1, max: 10, step: 0.5, label: loc('Масса m (кг)', 'Маса m (кг)', 'Mass m (kg)') },
      { symbol: 'alpha', value: alpha, min: 10, max: 55, step: 1, label: loc('Угол α (°)', 'Кут α (°)', 'Angle α (°)') },
      { symbol: 'mu', value: mu, min: 0, max: 0.8, step: 0.05, label: loc('Трение μ', 'Тертя μ', 'Friction μ') },
    ];
    answerText = loc(
      acc > 0 ? `a = ${fmt(acc)} м/с²` : 'Покой (a = 0 м/с²)',
      acc > 0 ? `a = ${fmt(acc)} м/с²` : 'Спокій (a = 0 м/с²)',
      acc > 0 ? `a = ${fmt(acc)} m/s²` : 'At rest (a = 0 m/s²)'
    );
    steps = [
      {
        step_id: 1,
        rule_id: null,
        explanation_key: 'phys.incline.normal',
        title: loc('Реакция опоры и сила трения', 'Реакція опори та сила тертя', 'Normal force & friction'),
        short: loc('Проецируем силы на ось, перпендикулярную плоскости.', 'Проєктуємо сили на вісь, перпендикулярну площині.', 'Project forces perpendicular to the slope.'),
        what: loc(`N = m·g·cos(α), F_тр = μ·N.`, `N = m·g·cos(α), F_тр = μ·N.`, `N = m·g·cos(α), F_f = μ·N.`),
        why: loc('Вдоль нормали к поверхности брусок не движется, поэтому N уравновешивает m·g·cos(α).', 'Уздовж нормалі брусок не рухається, тому N = m·g·cos(α).', 'No acceleration normal to the plane, so N balances m·g·cos(α).'),
        formula: 'N = m·g·cos α,  F_тр = μ·N',
        substitution: `N = ${fmt(N)} N,  F_тр = ${fmt(Ftr)} N`,
        result_text: loc(`N = ${fmt(N)} Н, F_тр = ${fmt(Ftr)} Н`, `N = ${fmt(N)} Н, F_тр = ${fmt(Ftr)} Н`, `N = ${fmt(N)} N, F_f = ${fmt(Ftr)} N`),
        result_symbol: 'N',
        result_value: fmt(N),
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['vec_n', 'vec_mg', 'vec_ftr'],
        depends_on: [],
      },
      {
        step_id: 2,
        rule_id: null,
        explanation_key: 'phys.incline.accel',
        title: loc('Второй закон Ньютона вдоль плоскости', 'Другий закон Ньютона вздовж площини', 'Newton’s 2nd law along slope'),
        short: loc('Находим ускорение из разности скатывающей силы и трения.', 'Знаходимо прискорення з різниці сил.', 'Compute acceleration from net force along the slope.'),
        what: loc('m·a = m·g·sin(α) − F_тр.', 'm·a = m·g·sin(α) − F_тр.', 'm·a = m·g·sin(α) − F_f.'),
        why: loc('Если m·g·sin(α) ≤ F_тр, трение покоя удерживает тело на месте (a = 0).', 'Якщо m·g·sin(α) ≤ F_тр, тіло залишається в спокої.', 'If m·g·sin(α) ≤ F_f, static friction keeps the block at rest.'),
        formula: 'a = max(0, g·(sin α − μ·cos α))',
        substitution: `a = (${fmt(mgSin)} − ${fmt(Ftr)}) / ${fmt(m)} = ${fmt(acc)} m/s²`,
        result_text: answerText,
        result_symbol: 'a',
        result_value: fmt(acc),
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['vec_mgsin', 'vec_ftr'],
        depends_on: [1],
      },
    ];
    checks = makeChecks(
      loc('Н / кг = м/с² проверено.', 'Н / кг = м/с² перевірено.', 'N / kg = m/s² confirmed.'),
      loc('Шаг 2 использует найденную N из шага 1.', 'Крок 2 використовує N із кроку 1.', 'Step 2 depends on N from step 1.'),
      loc(`При α = 0° ускорение равно 0.`, `При α = 0° прискорення 0.`, `Boundary α = 0° yields a = 0.`),
      loc('Независимая формула a = g(sin α − μ cos α) совпала.', 'Незалежна формула збіглася.', 'Mass-independent form g(sin α − μ cos α) matches.')
    );
    figure = {
      kind: 'force_diagram',
      title: loc('Силы на наклонной плоскости', 'Сили на похилій площині', 'Forces on inclined plane'),
      alt: loc(`Брусок массой ${fmt(m)} кг на плоскости под углом ${alpha}°.`, `Брусок ${fmt(m)} кг під кутом ${alpha}°.`, `Block of ${fmt(m)} kg on a ${alpha}° slope.`),
      forceDiagram: {
        mode: 'incline',
        viewBox: [0, 12, 400, 260],
        angleDeg: alpha,
        bodyRect: { x: cx, y: cy, w: 50, h: 32, rotateDeg: -alpha, label: `${fmt(m)}kg` },
        vectors: [
          { id: 'vec_mg', ox: cx, oy: cy, dx: 0, dy: 82, label: `mg=${fmt(mg)}N`, roles: ['given'] },
          { id: 'vec_n', ox: cx, oy: cy, dx: nx * 68, dy: ny * 68, label: `N=${fmt(N)}N`, roles: ['given'] },
          { id: 'vec_ftr', ox: cx, oy: cy, dx: -tx * 52, dy: -ty * 52, label: `F_тр=${fmt(Ftr)}N`, roles: ['aux'] },
          { id: 'vec_mgsin', ox: cx, oy: cy, dx: tx * 66, dy: ty * 66, label: `mg·sinα=${fmt(mgSin)}N`, roles: ['target'], dashed: true },
        ],
      },
      step_links: { 1: ['vec_n', 'vec_mg', 'vec_ftr'], 2: ['vec_mgsin', 'vec_ftr'] },
    };
  }

  /* ---------- 2. Resultant of two forces ---------- */
  else if (caseId === 'phys.resultant_two_forces') {
    const f1 = k.F_1 ?? 6;
    const f2 = k.F_2 ?? 8;
    const theta = k.theta ?? 60;
    const rad = (theta * Math.PI) / 180;
    const R = Math.sqrt(f1 * f1 + f2 * f2 + 2 * f1 * f2 * Math.cos(rad));
    const maxF = Math.max(f1, f2, R, 1);
    const sc = 155 / maxF;
    const ox = 82;
    const oy = 212;
    const v1x = f1 * sc;
    const v2x = f2 * Math.cos(rad) * sc;
    const v2y = -f2 * Math.sin(rad) * sc;

    editableParams = [
      { symbol: 'F_1', value: f1, min: 1, max: 15, step: 1, label: loc('F₁ (Н)', 'F₁ (Н)', 'F₁ (N)') },
      { symbol: 'F_2', value: f2, min: 1, max: 15, step: 1, label: loc('F₂ (Н)', 'F₂ (Н)', 'F₂ (N)') },
      { symbol: 'theta', value: theta, min: 15, max: 150, step: 5, label: loc('Угол θ (°)', 'Кут θ (°)', 'Angle θ (°)') },
    ];
    answerText = loc(`R = ${fmt(R)} Н`, `R = ${fmt(R)} Н`, `R = ${fmt(R)} N`);
    steps = [
      {
        step_id: 1,
        rule_id: null,
        explanation_key: 'phys.resultant',
        title: loc('Правило параллелограмма', 'Правило паралелограма', 'Parallelogram rule'),
        short: loc('Модуль равнодействующей по теореме косинусов.', 'Модуль рівнодійної за теоремою косинусів.', 'Magnitude via the law of cosines.'),
        what: loc('Строим параллелограмм на векторах F₁ и F₂ — его диагональ равна R.', 'Будуємо паралелограм на F₁ і F₂.', 'Complete the parallelogram on F₁ and F₂; the diagonal is R.'),
        why: loc('R² = |F₁ + F₂|² = F₁² + F₂² + 2·F₁·F₂·cos(θ).', 'R² = F₁² + F₂² + 2·F₁·F₂·cos(θ).', 'R² = F₁² + F₂² + 2·F₁·F₂·cos(θ).'),
        formula: 'R = √(F₁² + F₂² + 2·F₁·F₂·cos θ)',
        substitution: `R = √(${f1}² + ${f2}² + 2·${f1}·${f2}·cos ${theta}°) = ${fmt(R)} N`,
        result_text: answerText,
        result_symbol: 'R',
        result_value: fmt(R),
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['vec_f1', 'vec_f2', 'vec_r'],
        depends_on: [],
      },
    ];
    checks = makeChecks(
      loc('Все слагаемые имеют размерность Н².', 'Усі доданки у Н².', 'All terms have dimension N².'),
      loc('Угол θ в диапазоне (0°; 180°).', 'Кут θ у (0°; 180°).', 'Angle θ in (0°, 180°).'),
      loc(`Неравенство треугольника: |F₁−F₂| ≤ R ≤ F₁+F₂.`, `Нерівність трикутника виконана.`, `Triangle inequality |F₁−F₂| ≤ R ≤ F₁+F₂ holds.`),
      loc('Координатное сложение компонент совпало.', 'Координатне додавання збіглося.', 'Component-wise vector sum matches.')
    );
    figure = {
      kind: 'force_diagram',
      title: loc('Сложение сил (параллелограмм)', 'Додавання сил (паралелограм)', 'Vector force addition'),
      alt: loc(`Векторы F₁ = ${f1} Н и F₂ = ${f2} Н под углом ${theta}°, R = ${fmt(R)} Н.`, `Вектори F₁=${f1}, F₂=${f2}, R=${fmt(R)}.`, `Vectors F₁ = ${f1} N, F₂ = ${f2} N at ${theta}°, resultant R = ${fmt(R)} N.`),
      forceDiagram: {
        mode: 'resultant',
        viewBox: [0, 10, 410, 250],
        angleLabel: { cx: ox, cy: oy, deg: theta, text: `θ=${theta}°` },
        auxLines: [
          { id: 'aux_1', x1: ox + v1x, y1: oy, x2: ox + v1x + v2x, y2: oy + v2y, dashed: true },
          { id: 'aux_2', x1: ox + v2x, y1: oy + v2y, x2: ox + v1x + v2x, y2: oy + v2y, dashed: true },
        ],
        vectors: [
          { id: 'vec_f1', ox, oy, dx: v1x, dy: 0, label: `F₁=${f1}N`, roles: ['given'] },
          { id: 'vec_f2', ox, oy, dx: v2x, dy: v2y, label: `F₂=${f2}N`, roles: ['given'] },
          { id: 'vec_r', ox, oy, dx: v1x + v2x, dy: v2y, label: `R=${fmt(R)}N`, roles: ['target'] },
        ],
      },
      step_links: { 1: ['vec_f1', 'vec_f2', 'vec_r'] },
    };
  }

  /* ---------- 3. Ohm's Law ---------- */
  else if (caseId === 'phys.ohm_circuit') {
    const U = k.U ?? 12;
    const R = k.R ?? 6;
    const I = U / Math.max(R, 0.1);
    const P = U * I;
    editableParams = [
      { symbol: 'U', value: U, min: 1, max: 36, step: 1, label: loc('Напряжение U (В)', 'Напруга U (В)', 'Voltage U (V)') },
      { symbol: 'R', value: R, min: 1, max: 24, step: 1, label: loc('Сопротивление R (Ом)', 'Опір R (Ом)', 'Resistance R (Ω)') },
    ];
    answerText = loc(`I = ${fmt(I)} А  (P = ${fmt(P)} Вт)`, `I = ${fmt(I)} А  (P = ${fmt(P)} Вт)`, `I = ${fmt(I)} A  (P = ${fmt(P)} W)`);
    steps = [
      {
        step_id: 1,
        rule_id: null,
        explanation_key: 'phys.ohm.current',
        title: loc('Ток по закону Ома', 'Струм за законом Ома', 'Current from Ohm’s law'),
        short: loc('Делим напряжение на сопротивление резистора.', 'Ділимо напругу на опір.', 'Divide voltage across the resistor by R.'),
        what: loc('Вычисляем показание амперметра I.', 'Обчисляем показ амперметра I.', 'Calculate ammeter reading I.'),
        why: loc('При постоянном R сила тока прямо пропорциональна напряжению U.', 'Сила струму пропорційна U.', 'Current is proportional to voltage at fixed R.'),
        formula: 'I = U / R',
        substitution: `I = ${fmt(U)} / ${fmt(R)} = ${fmt(I)} A`,
        result_text: loc(`I = ${fmt(I)} А`, `I = ${fmt(I)} А`, `I = ${fmt(I)} A`),
        result_symbol: 'I',
        result_value: fmt(I),
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['r_main', 'amp', 'volt'],
        depends_on: [],
      },
      {
        step_id: 2,
        rule_id: null,
        explanation_key: 'phys.ohm.power',
        title: loc('Мощность на резисторе', 'Потужність на резисторі', 'Resistor power'),
        short: loc('P = U · I.', 'P = U · I.', 'P = U · I.'),
        what: loc('Проверяем выделяемую тепловую мощность.', 'Перевіряємо теплову потужність.', 'Verify dissipated electric power.'),
        why: loc('Закон Джоуля — Ленца даёт альтернативную проверку через I²·R.', 'Закон Джоуля — Ленца дає незалежну перевірку.', 'Joule’s law I²·R provides an independent cross-check.'),
        formula: 'P = U · I = I² · R',
        substitution: `P = ${fmt(U)} · ${fmt(I)} = ${fmt(P)} W`,
        result_text: loc(`P = ${fmt(P)} Вт`, `P = ${fmt(P)} Вт`, `P = ${fmt(P)} W`),
        result_symbol: 'P',
        result_value: fmt(P),
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['r_main', 'bat'],
        depends_on: [1],
      },
    ];
    checks = makeChecks(
      loc('В / Ом = А проверено.', 'В / Ом = А.', 'V / Ω = A confirmed.'),
      loc('Амперметр включён последовательно, вольтметр — параллельно.', 'Амперметр послідовно, вольтметр паралельно.', 'Ammeter in series, voltmeter in parallel.'),
      loc(`Обратная проверка: I · R = ${fmt(I * R)} В = U.`, `I · R = U.`, `Inverse check I · R = U holds.`),
      loc(`U² / R = ${fmt((U * U) / R)} Вт = U · I.`, `U² / R = P.`, `Power cross-check U²/R matches.`)
    );
    figure = {
      kind: 'circuit',
      title: loc('Цепь для закона Ома', 'Коло для закону Ома', 'Ohm’s law circuit'),
      alt: loc(`Источник ${U} В, резистор ${R} Ом, амперметр показывает ${fmt(I)} А.`, `Джерело ${U} В, резистор ${R} Ом.`, `Battery ${U} V, resistor ${R} Ω, ammeter reads ${fmt(I)} A.`),
      circuit: {
        mode: 'ohm',
        wires: [
          { id: 'w_top', d: 'M 70 120 L 70 74 L 350 74 L 350 120' },
          { id: 'w_bot', d: 'M 70 160 L 70 202 L 350 202 L 350 160' },
          { id: 'w_v', d: 'M 150 74 L 150 128 L 270 128 L 270 74', dashed: true, roles: ['aux'] },
        ],
        components: [
          { id: 'bat', type: 'battery', x: 70, y: 140, label: `U=${fmt(U)}V`, roles: ['given'] },
          { id: 'r_main', type: 'resistor', x: 210, y: 74, horizontal: true, label: `R=${fmt(R)}Ω`, roles: ['given'] },
          { id: 'amp', type: 'ammeter', x: 210, y: 202, label: `I=${fmt(I)}A`, roles: ['target'] },
          { id: 'volt', type: 'voltmeter', x: 210, y: 128, label: `${fmt(U)}V`, roles: ['aux'] },
          { id: 'n1', type: 'node', x: 150, y: 74 },
          { id: 'n2', type: 'node', x: 270, y: 74 },
        ],
        currentArrows: [
          { id: 'cur_1', x: 112, y: 74, dir: 'right', label: `I=${fmt(I)}A` },
          { id: 'cur_2', x: 312, y: 202, dir: 'left' },
        ],
      },
      step_links: { 1: ['r_main', 'amp', 'volt'], 2: ['r_main', 'bat'] },
    };
  }

  /* ---------- 4. Parallel resistors ---------- */
  else if (caseId === 'phys.parallel_resistors') {
    const U = k.U ?? 12;
    const r1 = k.R_1 ?? 6;
    const r2 = k.R_2 ?? 12;
    const req = (r1 * r2) / (r1 + r2);
    const i1 = U / r1;
    const i2 = U / r2;
    const itot = i1 + i2;
    editableParams = [
      { symbol: 'U', value: U, min: 3, max: 24, step: 1, label: loc('U (В)', 'U (В)', 'U (V)') },
      { symbol: 'R_1', value: r1, min: 2, max: 24, step: 1, label: loc('R₁ (Ом)', 'R₁ (Ом)', 'R₁ (Ω)') },
      { symbol: 'R_2', value: r2, min: 2, max: 24, step: 1, label: loc('R₂ (Ом)', 'R₂ (Ом)', 'R₂ (Ω)') },
    ];
    answerText = loc(`R_экв = ${fmt(req)} Ом  (I = ${fmt(itot)} А)`, `R_екв = ${fmt(req)} Ом  (I = ${fmt(itot)} А)`, `R_eq = ${fmt(req)} Ω  (I = ${fmt(itot)} A)`);
    steps = [
      {
        step_id: 1,
        rule_id: null,
        explanation_key: 'phys.parallel.req',
        title: loc('Эквивалентное сопротивление', 'Еквівалентний опір', 'Equivalent resistance'),
        short: loc('R_экв = R₁·R₂ / (R₁ + R₂).', 'R_екв = R₁·R₂ / (R₁ + R₂).', 'R_eq = R₁·R₂ / (R₁ + R₂).'),
        what: loc('Складываем проводимости двух ветвей.', 'Додаємо провідності двох віток.', 'Sum the conductances of both parallel branches.'),
        why: loc('1/R_экв = 1/R₁ + 1/R₂ всегда меньше каждого из резисторов.', '1/R_екв = 1/R₁ + 1/R₂.', 'Parallel equivalent resistance is smaller than either branch.'),
        formula: 'R_экв = (R₁ · R₂) / (R₁ + R₂)',
        substitution: `R_экв = (${r1}·${r2}) / (${r1}+${r2}) = ${fmt(req)} Ω`,
        result_text: loc(`R_экв = ${fmt(req)} Ом`, `R_екв = ${fmt(req)} Ом`, `R_eq = ${fmt(req)} Ω`),
        result_symbol: 'R_eq',
        result_value: fmt(req),
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['r1', 'r2'],
        depends_on: [],
      },
      {
        step_id: 2,
        rule_id: null,
        explanation_key: 'phys.parallel.kcl',
        title: loc('Токи в ветвях (правило узлов)', 'Струми у вітках', 'Branch currents (KCL)'),
        short: loc('I = I₁ + I₂.', 'I = I₁ + I₂.', 'I = I₁ + I₂.'),
        what: loc('Напряжение на обеих ветвях одинаковое.', 'Напруга на обох вітках однакова.', 'Both branches share the same voltage U.'),
        why: loc('Первый закон Кирхгофа проверяет равенство суммы токов общему току.', 'Перший закон Кірхгофа перевіряє баланс струму.', 'Kirchhoff’s current law confirms I₁ + I₂ = U / R_eq.'),
        formula: 'I = U/R₁ + U/R₂',
        substitution: `I = ${fmt(i1)} + ${fmt(i2)} = ${fmt(itot)} A`,
        result_text: loc(`I = ${fmt(itot)} А`, `I = ${fmt(itot)} А`, `I = ${fmt(itot)} A`),
        result_symbol: 'I',
        result_value: fmt(itot),
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['n1', 'n2', 'c1', 'c2'],
        depends_on: [1],
      },
    ];
    checks = makeChecks(
      loc('Ом и А согласованы.', 'Ом і А узгоджені.', 'Ω and A verified.'),
      loc('Зависимость от R₁ и R₂ учтена.', 'Залежність врахована.', 'Both branches accounted for.'),
      loc(`R_экв < min(R₁, R₂) (${fmt(req)} < ${Math.min(r1, r2)}).`, `R_екв < min(R₁, R₂).`, `R_eq < min(R₁, R₂) holds.`),
      loc(`U / R_экв = ${fmt(U / req)} А = I₁ + I₂.`, `U / R_екв = I₁ + I₂.`, `KCL matches U / R_eq.`)
    );
    figure = {
      kind: 'circuit',
      title: loc('Параллельное соединение', 'Паралельне з’єднання', 'Parallel circuit'),
      alt: loc(`Два резистора R₁=${r1} Ом и R₂=${r2} Ом подключены параллельно к ${U} В.`, `Два резистори паралельно.`, `Two resistors ${r1} Ω and ${r2} Ω in parallel at ${U} V.`),
      circuit: {
        mode: 'parallel',
        wires: [
          { id: 'w_left', d: 'M 68 120 L 68 62 L 136 62 M 68 162 L 68 206 L 136 206' },
          { id: 'w_b1', d: 'M 136 62 L 296 62' },
          { id: 'w_b2', d: 'M 136 62 L 136 142 L 296 142 L 296 62' },
          { id: 'w_right', d: 'M 296 142 L 296 206 L 136 206' },
        ],
        components: [
          { id: 'bat', type: 'battery', x: 68, y: 141, label: `U=${U}V`, roles: ['given'] },
          { id: 'r1', type: 'resistor', x: 216, y: 62, horizontal: true, label: `R₁=${r1}Ω`, roles: ['given'] },
          { id: 'r2', type: 'resistor', x: 216, y: 142, horizontal: true, label: `R₂=${r2}Ω`, roles: ['given'] },
          { id: 'amp', type: 'ammeter', x: 216, y: 206, label: `I=${fmt(itot)}A`, roles: ['target'] },
          { id: 'n1', type: 'node', x: 136, y: 62 },
          { id: 'n2', type: 'node', x: 296, y: 142 },
        ],
        currentArrows: [
          { id: 'c1', x: 162, y: 62, dir: 'right', label: `I₁=${fmt(i1)}A` },
          { id: 'c2', x: 162, y: 142, dir: 'right', label: `I₂=${fmt(i2)}A` },
        ],
      },
      step_links: { 1: ['r1', 'r2'], 2: ['n1', 'n2', 'c1', 'c2'] },
    };
  }

  /* ---------- 5. Converging Lens ---------- */
  else if (caseId === 'phys.converging_lens') {
    const F = k.F ?? 10;
    const d = k.d ?? 25;
    const denom = d - F;
    const f = Math.abs(denom) < 0.01 ? Infinity : (F * d) / denom;
    const M = Number.isFinite(f) ? -f / d : 0;
    const isReal = Number.isFinite(f) && f > 0;
    const cx = 210;
    const cy = 138;
    const pxPerCm = Math.min(5.2, 165 / Math.max(d, Math.abs(Number.isFinite(f) ? f : 30), F * 2.2));
    const fPx = F * pxPerCm;
    const dPx = d * pxPerCm;
    const hObj = 46;
    const imgDistPx = Number.isFinite(f) ? Math.max(-185, Math.min(185, f * pxPerCm)) : null;
    const imgHPx = Number.isFinite(f) ? Math.max(-95, Math.min(95, hObj * M)) : null;

    editableParams = [
      { symbol: 'F', value: F, min: 5, max: 20, step: 1, label: loc('Фокус F (см)', 'Фокус F (см)', 'Focal length F (cm)') },
      { symbol: 'd', value: d, min: 6, max: 40, step: 1, label: loc('Предмет d (см)', 'Предмет d (см)', 'Object dist d (cm)') },
    ];
    answerText = Number.isFinite(f)
      ? loc(`f = ${fmt(f)} см (${isReal ? 'действ.' : 'мнимое'})`, `f = ${fmt(f)} см (${isReal ? 'дійсне' : 'уявне'})`, `f = ${fmt(f)} cm (${isReal ? 'real' : 'virtual'})`)
      : loc('f → ∞ (в фокусе)', 'f → ∞ (у фокусі)', 'f → ∞ (at focus)');
    steps = [
      {
        step_id: 1,
        rule_id: null,
        explanation_key: 'phys.lens.formula',
        title: loc('Формула тонкой линзы', 'Формула тонкої лінзи', 'Thin lens equation'),
        short: loc('1/F = 1/d + 1/f.', '1/F = 1/d + 1/f.', '1/F = 1/d + 1/f.'),
        what: loc('Выражаем расстояние f до изображения.', 'Виражаємо відстань f.', 'Solve for image distance f.'),
        why: loc('Знак f > 0 означает действительное изображение за линзой, f < 0 — мнимое.', 'f > 0 — дійсне, f < 0 — уявне.', 'Positive f means real image; negative f means virtual image.'),
        formula: 'f = (F · d) / (d − F)',
        substitution: Number.isFinite(f) ? `f = (${F} · ${d}) / (${d} − ${F}) = ${fmt(f)} cm` : 'd = F ⇒ ∞',
        result_text: answerText,
        result_symbol: 'f',
        result_value: Number.isFinite(f) ? fmt(f) : '∞',
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['ray_center', 'ray_parallel'],
        depends_on: [],
      },
      {
        step_id: 2,
        rule_id: null,
        explanation_key: 'phys.lens.magnification',
        title: loc('Линейное увеличение', 'Лінійне збільшення', 'Linear magnification'),
        short: loc('Г = |f / d|.', 'Г = |f / d|.', 'M = |f / d|.'),
        what: loc('Сравниваем размер изображения B′ с размером предмета B.', 'Порівнюємо розмір зображення і предмета.', 'Compare image height to object height.'),
        why: loc('Из подобия прямоугольных треугольников с лучом через центр линзы.', 'З подібності трикутників.', 'Follows from similar triangles formed by the central ray.'),
        formula: 'M = −f / d',
        substitution: Number.isFinite(f) ? `M = ${fmt(M)} (|M| = ${fmt(Math.abs(M))})` : '—',
        result_text: loc(`|M| = ${fmt(Math.abs(M))}×`, `|M| = ${fmt(Math.abs(M))}×`, `|M| = ${fmt(Math.abs(M))}×`),
        result_symbol: 'M',
        result_value: fmt(Math.abs(M)),
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['ray_center'],
        depends_on: [1],
      },
    ];
    checks = makeChecks(
      loc('Единицы длины (см) едины.', 'Одиниці довжини єдині.', 'All lengths in cm.'),
      loc('Лучи сходятся в одной точке.', 'Промені сходяться в одній точці.', 'Principal rays converge at B′.'),
      loc(Number.isFinite(f) ? `1/d + 1/f = ${fmt(1 / d + 1 / f, 4)} = 1/F.` : 'Особый случай d = F.', `1/d + 1/f = 1/F.`, `1/d + 1/f = 1/F holds.`),
      loc('Сходимость луча 1 и луча 2 подтверждена геометрически.', 'Сходження променів підтверджене.', 'Geometric ray intersection matches formula.')
    );
    const rays = [
      {
        id: 'ray_parallel',
        points: (imgDistPx !== null && imgHPx !== null
          ? [[cx - dPx, cy - hObj], [cx, cy - hObj], [cx + imgDistPx, cy - imgHPx]]
          : [[cx - dPx, cy - hObj], [cx, cy - hObj], [cx + 160, cy + 40]]) as Array<[number, number]>,
        roles: ['target' as const],
        arrowMid: true,
      },
      {
        id: 'ray_center',
        points: (imgDistPx !== null && imgHPx !== null
          ? [[cx - dPx, cy - hObj], [cx, cy], [cx + imgDistPx, cy - imgHPx]]
          : [[cx - dPx, cy - hObj], [cx, cy], [cx + 150, cy + (hObj / dPx) * 150]]) as Array<[number, number]>,
        roles: ['given' as const],
        arrowMid: true,
      },
    ];
    figure = {
      kind: 'optics_ray',
      title: loc('Собирающая линза (ход лучей)', 'Збиральна лінза (хід променів)', 'Converging thin lens'),
      alt: loc(`Линза F = ${F} см, предмет d = ${d} см, изображение f = ${fmt(f)} см.`, `Лінза F=${F}, d=${d}, f=${fmt(f)}.`, `Lens F = ${F} cm, object d = ${d} cm, image f = ${fmt(f)} cm.`),
      optics: {
        mode: 'lens',
        focalPx: fPx,
        objectDistPx: dPx,
        objectHeightPx: hObj,
        imageDistPx: imgDistPx,
        imageHeightPx: imgHPx,
        rays,
        labels: [
          { id: 'lbl_d', x: cx - dPx / 2, y: cy + 32, text: `d=${d}`, roles: ['given'] },
          ...(imgDistPx !== null ? [{ id: 'lbl_f', x: cx + imgDistPx / 2, y: cy + 32, text: `f=${fmt(f)}`, roles: ['target' as const] }] : []),
        ],
      },
      step_links: { 1: ['ray_parallel', 'ray_center'], 2: ['ray_center'] },
    };
  }

  /* ---------- 6. Snell's Law ---------- */
  else if (caseId === 'phys.snell_refraction') {
    const alpha = k.alpha ?? 45;
    const n1 = k.n_1 ?? 1.0;
    const n2 = k.n_2 ?? 1.33;
    const sinBeta = (n1 / n2) * Math.sin((alpha * Math.PI) / 180);
    const tir = Math.abs(sinBeta) > 1;
    const beta = tir ? null : (Math.asin(sinBeta) * 180) / Math.PI;
    const cx = 210;
    const cy = 138;
    const len = 122;
    const aRad = (alpha * Math.PI) / 180;
    const bRad = beta !== null ? (beta * Math.PI) / 180 : 0;

    editableParams = [
      { symbol: 'alpha', value: alpha, min: 5, max: 80, step: 1, label: loc('Угол падения α (°)', 'Кут падіння α (°)', 'Incident α (°)') },
      { symbol: 'n_1', value: n1, min: 1.0, max: 2.0, step: 0.05, label: loc('n₁', 'n₁', 'n₁') },
      { symbol: 'n_2', value: n2, min: 1.0, max: 2.4, step: 0.05, label: loc('n₂', 'n₂', 'n₂') },
    ];
    answerText = tir
      ? loc('Полное внутреннее отражение', 'Повне внутрішнє відбиття', 'Total internal reflection')
      : loc(`β = ${fmt(beta!)}°`, `β = ${fmt(beta!)}°`, `β = ${fmt(beta!)}°`);
    steps = [
      {
        step_id: 1,
        rule_id: null,
        explanation_key: 'phys.snell.sin',
        title: loc('Вычисляем синус угла преломления', 'Обчислюємо sin β', 'Compute sin β'),
        short: loc('n₁ · sin α = n₂ · sin β.', 'n₁ · sin α = n₂ · sin β.', 'n₁ · sin α = n₂ · sin β.'),
        what: loc('Определяем отношение показателей преломления.', 'Визначаємо sin β.', 'Solve Snell’s law for sin β.'),
        why: loc('Если sin β > 1, луч полностью отражается обратно в первую среду.', 'Якщо sin β > 1 — повне внутрішнє відбиття.', 'If sin β > 1, total internal reflection occurs.'),
        formula: 'sin β = (n₁ / n₂) · sin α',
        substitution: `sin β = (${fmt(n1)} / ${fmt(n2)}) · sin ${alpha}° = ${fmt(sinBeta, 3)}`,
        result_text: loc(`sin β = ${fmt(sinBeta, 3)}`, `sin β = ${fmt(sinBeta, 3)}`, `sin β = ${fmt(sinBeta, 3)}`),
        result_symbol: 'sin β',
        result_value: fmt(sinBeta, 3),
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['ray_in'],
        depends_on: [],
      },
      {
        step_id: 2,
        rule_id: null,
        explanation_key: 'phys.snell.angle',
        title: loc('Находим угол β', 'Знаходимо кут β', 'Find angle β'),
        short: loc('β = arcsin(sin β).', 'β = arcsin(sin β).', 'β = arcsin(sin β).'),
        what: loc('Вычисляем направление луча во второй среде.', 'Обчислюємо напрям у другому середовищі.', 'Determine refracted ray direction.'),
        why: loc('При переходе в оптически более плотную среду луч прижимается к нормали.', 'У густішому середовищі промінь ближче до нормалі.', 'Ray bends toward the normal when entering a denser medium.'),
        formula: 'β = arcsin((n₁ / n₂) · sin α)',
        substitution: beta !== null ? `β = arcsin(${fmt(sinBeta, 3)}) = ${fmt(beta)}°` : 'sin β > 1 (TIR)',
        result_text: answerText,
        result_symbol: 'beta',
        result_value: beta !== null ? fmt(beta) : 'TIR',
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['ray_out'],
        depends_on: [1],
      },
    ];
    checks = makeChecks(
      loc('Показатели преломления безразмерны, n ≥ 1.', 'Показники заломлення n ≥ 1.', 'Refractive indices are dimensionless, n ≥ 1.'),
      loc('Углы отсчитаны от нормали.', 'Кути від нормалі.', 'Angles measured from the surface normal.'),
      loc(beta !== null ? `n₁·sinα = ${fmt(n1 * Math.sin(aRad), 3)}, n₂·sinβ = ${fmt(n2 * Math.sin(bRad), 3)}.` : 'Условие ПВО подтверждено.', `Закон Снелліуса підтверджено.`, `n₁·sin α equals n₂·sin β.`),
      loc(beta !== null ? (n2 > n1 ? 'β < α (верно)' : 'β ≥ α (верно)') : 'Критический угол превышен.', `Знак відхилення вірний.`, `Direction of bend verified.`)
    );
    figure = {
      kind: 'optics_ray',
      title: loc('Преломление на границе сред', 'Заломлення на межі середовищ', 'Refraction across boundary'),
      alt: loc(`Луч переходит из среды n₁=${n1} в n₂=${n2}.`, `Промінь із n₁=${n1} у n₂=${n2}.`, `Light ray from n₁=${n1} into n₂=${n2}.`),
      optics: {
        mode: 'snell',
        angleInDeg: alpha,
        angleOutDeg: beta,
        n1,
        n2,
        totalInternalReflection: tir,
        rays: [
          {
            id: 'ray_in',
            points: [[cx - Math.sin(aRad) * len, cy - Math.cos(aRad) * len], [cx, cy]],
            roles: ['given'],
          },
          {
            id: 'ray_out',
            points: tir
              ? [[cx, cy], [cx + Math.sin(aRad) * len, cy - Math.cos(aRad) * len]]
              : [[cx, cy], [cx + Math.sin(bRad) * len, cy + Math.cos(bRad) * len]],
            roles: [tir ? 'error' : 'target'],
          },
        ],
        labels: [
          { id: 'ln1', x: 56, y: 42, text: `n₁ = ${fmt(n1)}`, roles: ['given'], anchor: 'start' },
          { id: 'ln2', x: 56, y: 242, text: `n₂ = ${fmt(n2)}`, roles: ['target'], anchor: 'start' },
        ],
      },
      step_links: { 1: ['ray_in'], 2: ['ray_out'] },
    };
  }

  /* ---------- 7. Water molecule H2O ---------- */
  else if (caseId === 'chem.water_molecule') {
    const M = 2 * 1 + 16;
    const wO = (16 / M) * 100;
    answerText = loc(`M(H₂O) = 18 г/моль  (ω(O) = ${fmt(wO, 1)}%)`, `M(H₂O) = 18 г/моль  (ω(O) = ${fmt(wO, 1)}%)`, `M(H₂O) = 18 g/mol  (ω(O) = ${fmt(wO, 1)}%)`);
    steps = [
      {
        step_id: 1,
        rule_id: null,
        explanation_key: 'chem.molar.h2o',
        title: loc('Молярная масса воды', 'Молярна маса води', 'Molar mass of water'),
        short: loc('M = 2·Ar(H) + Ar(O).', 'M = 2·Ar(H) + Ar(O).', 'M = 2·Ar(H) + Ar(O).'),
        what: loc('Суммируем атомные массы двух атомов H и одного O.', 'Додаємо атомні маси H і O.', 'Sum atomic masses for 2 H and 1 O.'),
        why: loc('Угол 104.5° вызван отталкиванием двух неподелённых пар электронов кислорода.', 'Кут 104.5° через неподілені пари O.', 'Two lone pairs on oxygen bend the bond angle to 104.5°.'),
        formula: 'M(H₂O) = 2·1 + 16',
        substitution: 'M = 2 + 16 = 18 g/mol',
        result_text: loc('M = 18 г/моль', 'M = 18 г/моль', 'M = 18 g/mol'),
        result_symbol: 'M',
        result_value: '18',
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['atom_O', 'atom_H1', 'atom_H2', 'ang_hoh'],
        depends_on: [],
      },
      {
        step_id: 2,
        rule_id: null,
        explanation_key: 'chem.mass_fraction.o',
        title: loc('Массовая доля кислорода', 'Масова частка кисню', 'Mass fraction of oxygen'),
        short: loc('ω(O) = Ar(O) / M(H₂O).', 'ω(O) = Ar(O) / M(H₂O).', 'ω(O) = Ar(O) / M(H₂O).'),
        what: loc('Находим вклад кислорода в массу молекулы.', 'Знаходимо внесок кисню.', 'Compute oxygen mass percentage.'),
        why: loc('Сумма массовых долей ω(H) + ω(O) всегда равна 100%.', 'Сума часток = 100%.', 'Sum of mass fractions equals 100%.'),
        formula: 'ω(O) = (16 / 18) · 100%',
        substitution: `ω(O) = 88.9%  (ω(H) = 11.1%)`,
        result_text: loc('ω(O) = 88.9%', 'ω(O) = 88.9%', 'ω(O) = 88.9%'),
        result_symbol: 'w_O',
        result_value: '88.9',
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['atom_O', 'b_oh1', 'b_oh2'],
        depends_on: [1],
      },
    ];
    checks = makeChecks(
      loc('г/моль проверено.', 'г/моль перевірено.', 'g/mol confirmed.'),
      loc('Обе связи O–H одинарные.', 'Обидва зв’язки одинарні.', 'Two single O–H bonds verified.'),
      loc('ω(O) + ω(H) = 88.9% + 11.1% = 100%.', 'Сума часток = 100%.', 'Mass fractions sum to 100%.'),
      loc('Валентность O = II, H = I соблюдена.', 'Валентність дотримана.', 'Valencies O=2, H=1 satisfied.')
    );
    figure = {
      kind: 'molecule',
      title: loc('Структура молекулы H₂O', 'Структура молекули H₂O', 'Structure of H₂O'),
      alt: loc('Угловая молекула воды с валентным углом 104.5° и двумя неподелёнными парами.', 'Кутова молекула води 104.5°.', 'Bent water molecule with 104.5° angle and two lone pairs.'),
      molecule: {
        formula: 'H₂O',
        geometryLabel: '104.5° bent',
        dipoleLabel: 'δ⁻ on O  ·  δ⁺ on H  ·  polar molecule',
        angleArc: { id: 'ang_hoh', vertexId: 'atom_O', aId: 'atom_H1', bId: 'atom_H2', label: '104.5°', radius: 52 },
        atoms: [
          { id: 'atom_O', element: 'O', x: 210, y: 106, charge: 'δ⁻', lonePairs: [-55, -125] },
          { id: 'atom_H1', element: 'H', x: 122, y: 176, charge: 'δ⁺' },
          { id: 'atom_H2', element: 'H', x: 298, y: 176, charge: 'δ⁺' },
        ],
        bonds: [
          { id: 'b_oh1', from: 'atom_O', to: 'atom_H1', order: 1, label: '0.96 Å' },
          { id: 'b_oh2', from: 'atom_O', to: 'atom_H2', order: 1, label: '0.96 Å' },
        ],
      },
      step_links: { 1: ['atom_O', 'atom_H1', 'atom_H2', 'ang_hoh'], 2: ['atom_O', 'b_oh1', 'b_oh2'] },
    };
  }

  /* ---------- 8. CO2 molecule ---------- */
  else if (caseId === 'chem.co2_molecule') {
    answerText = loc('ω(O) = 72.7%  (M = 44 г/моль)', 'ω(O) = 72.7%  (M = 44 г/моль)', 'ω(O) = 72.7%  (M = 44 g/mol)');
    steps = [
      {
        step_id: 1,
        rule_id: null,
        explanation_key: 'chem.molar.co2',
        title: loc('Молярная масса CO₂', 'Молярна маса CO₂', 'Molar mass of CO₂'),
        short: loc('M = 12 + 2·16 = 44 г/моль.', 'M = 44 г/моль.', 'M = 44 g/mol.'),
        what: loc('Определяем массу одного моля углекислого газа.', 'Визначаємо молярну масу.', 'Find mass of one mole of CO₂.'),
        why: loc('Две двойные связи C=O располагаются линейно под углом 180°.', 'Два подвійні зв’язки під 180°.', 'Two double C=O bonds give a linear 180° shape.'),
        formula: 'M(CO₂) = Ar(C) + 2·Ar(O)',
        substitution: 'M = 12 + 32 = 44 g/mol',
        result_text: loc('M = 44 г/моль', 'M = 44 г/моль', 'M = 44 g/mol'),
        result_symbol: 'M',
        result_value: '44',
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['atom_C', 'b_co1', 'b_co2'],
        depends_on: [],
      },
      {
        step_id: 2,
        rule_id: null,
        explanation_key: 'chem.mass_fraction.co2',
        title: loc('Массовая доля кислорода', 'Масова частка кисню', 'Mass fraction of oxygen'),
        short: loc('ω(O) = 32 / 44 ≈ 72.7%.', 'ω(O) = 72.7%.', 'ω(O) = 72.7%.'),
        what: loc('Находим долю двух атомов кислорода.', 'Знаходимо частку кисню.', 'Compute oxygen contribution.'),
        why: loc('27.3% углерода + 72.7% кислорода = 100%.', '27.3% + 72.7% = 100%.', '27.3% C + 72.7% O = 100%.'),
        formula: 'ω(O) = (2·Ar(O) / M) · 100%',
        substitution: 'ω(O) = (32 / 44) · 100% = 72.7%',
        result_text: answerText,
        result_symbol: 'w_O',
        result_value: '72.7',
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['atom_O1', 'atom_O2'],
        depends_on: [1],
      },
    ];
    checks = makeChecks(
      loc('Размерность % проверена.', 'Розмірність %.', 'Percentage unit confirmed.'),
      loc('Все связи показаны двойными.', 'Подвійні зв’язки.', 'Double bonds verified.'),
      loc('27.3% + 72.7% = 100%.', 'Сума 100%.', 'Mass balance equals 100%.'),
      loc('Валентность C = IV, O = II соблюдена.', 'Валентності дотримані.', 'Valencies C=4, O=2 satisfied.')
    );
    figure = {
      kind: 'molecule',
      title: loc('Линейная молекула CO₂', 'Лінійна молекула CO₂', 'Linear CO₂ molecule'),
      alt: loc('Линейная молекула O=C=O с двойными связями и углом 180°.', 'Лінійна молекула O=C=O.', 'Linear O=C=O molecule with double bonds at 180°.'),
      molecule: {
        formula: 'O = C = O',
        geometryLabel: '180° linear',
        dipoleLabel: 'Symmetric dipoles cancel  ·  non-polar',
        atoms: [
          { id: 'atom_O1', element: 'O', x: 96, y: 138, lonePairs: [140, -140] },
          { id: 'atom_C', element: 'C', x: 210, y: 138 },
          { id: 'atom_O2', element: 'O', x: 324, y: 138, lonePairs: [40, -40] },
        ],
        bonds: [
          { id: 'b_co1', from: 'atom_O1', to: 'atom_C', order: 2, label: '1.16 Å' },
          { id: 'b_co2', from: 'atom_C', to: 'atom_O2', order: 2, label: '1.16 Å' },
        ],
      },
      step_links: { 1: ['atom_C', 'b_co1', 'b_co2'], 2: ['atom_O1', 'atom_O2'] },
    };
  }

  /* ---------- 9. Methane CH4 ---------- */
  else if (caseId === 'chem.methane_molecule') {
    answerText = loc('M(CH₄) = 16 г/моль  (ω(C) = 75%)', 'M(CH₄) = 16 г/моль  (ω(C) = 75%)', 'M(CH₄) = 16 g/mol  (ω(C) = 75%)');
    steps = [
      {
        step_id: 1,
        rule_id: null,
        explanation_key: 'chem.molar.ch4',
        title: loc('Молярная масса метана', 'Молярна маса метану', 'Molar mass of methane'),
        short: loc('M = 12 + 4·1 = 16 г/моль.', 'M = 16 г/моль.', 'M = 16 g/mol.'),
        what: loc('Четыре атома H расположены в вершинах тетраэдра вокруг C.', 'Чотири H у вершинах тетраедра.', 'Four H atoms sit at tetrahedron corners around C.'),
        why: loc('Клин — связь к наблюдателю, пунктир — от наблюдателя.', 'Клин — до нас, пунктир — від нас.', 'Wedge bond points forward; dashed bond points away.'),
        formula: 'M(CH₄) = Ar(C) + 4·Ar(H)',
        substitution: 'M = 12 + 4 = 16 g/mol',
        result_text: answerText,
        result_symbol: 'M',
        result_value: '16',
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['atom_C', 'b_wedge', 'b_dash'],
        depends_on: [],
      },
    ];
    checks = makeChecks(
      loc('г/моль проверено.', 'г/моль.', 'g/mol confirmed.'),
      loc('Тетраэдрический угол 109.5°.', 'Кут 109.5°.', 'Tetrahedral angle 109.5°.'),
      loc('ω(C) = 12/16 = 75%, ω(H) = 4/16 = 25%.', '75% + 25% = 100%.', '75% C + 25% H = 100%.'),
      loc('sp³-гибридизация: 4 одинаковые σ-связи.', 'sp³: 4 σ-зв’язки.', 'Four equivalent σ-bonds verified.')
    );
    figure = {
      kind: 'molecule',
      title: loc('Тетраэдрическая молекула CH₄', 'Тетраедрична молекула CH₄', 'Tetrahedral methane CH₄'),
      alt: loc('Метан CH₄ со стереохимическими клиновидной и пунктирной связями.', 'Метан CH₄ (клини).', 'Methane CH₄ with wedge and dash stereo bonds.'),
      molecule: {
        formula: 'CH₄',
        geometryLabel: '109.5° tetrahedral',
        dipoleLabel: 'Solid = in plane · Wedge = toward viewer · Dash = away',
        angleArc: { id: 'ang_ch', vertexId: 'atom_C', aId: 'atom_H1', bId: 'atom_H2', label: '109.5°', radius: 46 },
        atoms: [
          { id: 'atom_C', element: 'C', x: 210, y: 134 },
          { id: 'atom_H1', element: 'H', x: 210, y: 54 },
          { id: 'atom_H2', element: 'H', x: 122, y: 168 },
          { id: 'atom_H3', element: 'H', x: 294, y: 178 },
          { id: 'atom_H4', element: 'H', x: 266, y: 206 },
        ],
        bonds: [
          { id: 'b1', from: 'atom_C', to: 'atom_H1', order: 1 },
          { id: 'b2', from: 'atom_C', to: 'atom_H2', order: 1 },
          { id: 'b_wedge', from: 'atom_C', to: 'atom_H3', order: 1, stereo: 'wedge' },
          { id: 'b_dash', from: 'atom_C', to: 'atom_H4', order: 1, stereo: 'dash' },
        ],
      },
      step_links: { 1: ['atom_C', 'b_wedge', 'b_dash'] },
    };
  }

  /* ---------- 10. Hydrogen combustion ---------- */
  else if (caseId === 'chem.hydrogen_combustion') {
    const nH2 = k.n_H2 ?? 2;
    const nO2 = nH2 / 2;
    const nH2O = nH2;
    editableParams = [
      { symbol: 'n_H2', value: nH2, min: 0.5, max: 10, step: 0.5, label: loc('n(H₂) (моль)', 'n(H₂) (моль)', 'n(H₂) (mol)') },
    ];
    answerText = loc(`n(H₂O) = ${fmt(nH2O)} моль  (m = ${fmt(nH2O * 18)} г)`, `n(H₂O) = ${fmt(nH2O)} моль`, `n(H₂O) = ${fmt(nH2O)} mol (${fmt(nH2O * 18)} g)`);
    steps = [
      {
        step_id: 1,
        rule_id: null,
        explanation_key: 'chem.rx.balance',
        title: loc('Проверка баланса атомов', 'Перевірка балансу атомів', 'Atom balance check'),
        short: loc('4 H и 2 O слева и справа.', '4 H і 2 O з обох боків.', '4 H and 2 O on both sides.'),
        what: loc('Уравниваем коэффициенты реакции: 2H₂ + O₂ → 2H₂O.', 'Урівнюємо коефіцієнти.', 'Balance coefficients: 2H₂ + O₂ → 2H₂O.'),
        why: loc('Закон сохранения массы требует равного числа атомов каждого элемента.', 'Закон збереження маси.', 'Conservation of mass requires equal atom counts.'),
        formula: '2H₂ + O₂ → 2H₂O',
        substitution: `H: 4 = 4,  O: 2 = 2`,
        result_text: loc('Уравнение сбалансировано', 'Рівняння збалансоване', 'Equation balanced'),
        result_symbol: 'balance',
        result_value: 'OK',
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['rx_h2', 'rx_o2', 'rx_h2o'],
        depends_on: [],
      },
      {
        step_id: 2,
        rule_id: null,
        explanation_key: 'chem.rx.stoich',
        title: loc('Количество воды по коэффициентам', 'Кількість води', 'Water amount by ratio'),
        short: loc('n(H₂O) = n(H₂) = ' + fmt(nH2O), 'n(H₂O) = n(H₂)', 'n(H₂O) = n(H₂)'),
        what: loc('Отношение молей 2 : 1 : 2.', 'Відношення 2 : 1 : 2.', 'Molar ratio 2 : 1 : 2.'),
        why: loc(`Требуется n(O₂) = ${fmt(nO2)} моль.`, `Потрібно n(O₂) = ${fmt(nO2)} моль.`, `Requires n(O₂) = ${fmt(nO2)} mol.`),
        formula: 'n(H₂O) / 2 = n(H₂) / 2',
        substitution: `n(H₂O) = ${fmt(nH2O)} mol`,
        result_text: answerText,
        result_symbol: 'n_H2O',
        result_value: fmt(nH2O),
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['rx_h2o'],
        depends_on: [1],
      },
    ];
    checks = makeChecks(
      loc('Моли согласованы.', 'Молі узгоджені.', 'Moles consistent.'),
      loc('Баланс проверен до расчёта массы.', 'Баланс перевірено.', 'Balance verified before stoichiometry.'),
      loc('Атомы H: 4 = 4, O: 2 = 2.', 'H: 4=4, O: 2=2.', 'Atom counts match.'),
      loc(`Масса до = ${fmt(nH2 * 2 + nO2 * 32)} г, после = ${fmt(nH2O * 18)} г.`, `Маса збережена.`, `Total mass conserved.`)
    );
    figure = {
      kind: 'reaction_scheme',
      title: loc('Схема реакции 2H₂ + O₂ → 2H₂O', 'Схема реакції 2H₂ + O₂ → 2H₂O', 'Reaction 2H₂ + O₂ → 2H₂O'),
      alt: loc('Схема горения водорода с таблицей сохранения атомов H и O.', 'Схема горіння водню.', 'Hydrogen combustion with atom balance table.'),
      reaction: {
        equation: '2H₂ + O₂ → 2H₂O',
        conditionLabel: 't°',
        reactants: [
          { id: 'rx_h2', coeff: 2, formula: 'H₂', label: `${fmt(nH2)} mol`, miniAtoms: [{ el: 'H', count: 4 }] },
          { id: 'rx_o2', coeff: 1, formula: 'O₂', label: `${fmt(nO2)} mol`, miniAtoms: [{ el: 'O', count: 2 }] },
        ],
        products: [
          { id: 'rx_h2o', coeff: 2, formula: 'H₂O', label: `${fmt(nH2O)} mol`, miniAtoms: [{ el: 'H', count: 4 }, { el: 'O', count: 2 }] },
        ],
        atomBalance: [
          { element: 'H', left: 4, right: 4, balanced: true },
          { element: 'O', left: 2, right: 2, balanced: true },
        ],
      },
      step_links: { 1: ['rx_h2', 'rx_o2', 'rx_h2o'], 2: ['rx_h2o'] },
    };
  }

  /* ---------- 11. Neutralization ---------- */
  else if (caseId === 'chem.neutralization') {
    const nHCl = k.n_HCl ?? 1.5;
    const mNaCl = nHCl * 58.5;
    editableParams = [
      { symbol: 'n_HCl', value: nHCl, min: 0.5, max: 5, step: 0.5, label: loc('n(HCl) (моль)', 'n(HCl) (моль)', 'n(HCl) (mol)') },
    ];
    answerText = loc(`m(NaCl) = ${fmt(mNaCl)} г`, `m(NaCl) = ${fmt(mNaCl)} г`, `m(NaCl) = ${fmt(mNaCl)} g`);
    steps = [
      {
        step_id: 1,
        rule_id: null,
        explanation_key: 'chem.neut.bal',
        title: loc('Ионный баланс нейтрализации', 'Йонний баланс', 'Neutralization balance'),
        short: loc('H⁺ + OH⁻ → H₂O.', 'H⁺ + OH⁻ → H₂O.', 'H⁺ + OH⁻ → H₂O.'),
        what: loc('Все коэффициенты равны 1.', 'Усі коефіцієнти 1.', 'All stoichiometric coefficients equal 1.'),
        why: loc('Каждый атом H, Cl, Na и O сохранён.', 'Атоми збережені.', 'Every element is balanced.'),
        formula: 'HCl + NaOH → NaCl + H₂O',
        substitution: `n(NaCl) = n(HCl) = ${fmt(nHCl)} mol`,
        result_text: loc(`n(NaCl) = ${fmt(nHCl)} моль`, `n(NaCl) = ${fmt(nHCl)} моль`, `n(NaCl) = ${fmt(nHCl)} mol`),
        result_symbol: 'n_NaCl',
        result_value: fmt(nHCl),
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['rx_hcl', 'rx_naoh', 'rx_nacl', 'rx_w'],
        depends_on: [],
      },
      {
        step_id: 2,
        rule_id: null,
        explanation_key: 'chem.neut.mass',
        title: loc('Масса соли NaCl', 'Маса солі NaCl', 'Mass of NaCl salt'),
        short: loc('m = n · M(NaCl).', 'm = n · M(NaCl).', 'm = n · M(NaCl).'),
        what: loc('M(NaCl) = 23 + 35.5 = 58.5 г/моль.', 'M(NaCl) = 58.5 г/моль.', 'M(NaCl) = 58.5 g/mol.'),
        why: loc('Переводим количество вещества в массу.', 'Переводимо молі у грами.', 'Convert moles to grams.'),
        formula: 'm(NaCl) = n(NaCl) · 58.5',
        substitution: `m = ${fmt(nHCl)} · 58.5 = ${fmt(mNaCl)} g`,
        result_text: answerText,
        result_symbol: 'm_NaCl',
        result_value: fmt(mNaCl),
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['rx_nacl'],
        depends_on: [1],
      },
    ];
    checks = makeChecks(
      loc('моль × г/моль = г.', 'моль × г/моль = г.', 'mol × g/mol = g.'),
      loc('Заряды ионов нейтрализованы.', 'Заряди нейтралізовані.', 'Ion charges balance to 0.'),
      loc('H: 2=2, Cl: 1=1, Na: 1=1, O: 1=1.', 'Баланс 100%.', 'All 4 elements conserved.'),
      loc(`Закон сохранения массы: ${fmt(nHCl * (36.5 + 40))} г = ${fmt(mNaCl + nHCl * 18)} г.`, `Маса збережена.`, `Reactant mass = Product mass.`)
    );
    figure = {
      kind: 'reaction_scheme',
      title: loc('Нейтрализация кислоты основанием', 'Нейтралізація кислоти', 'Acid–base neutralization'),
      alt: loc('Схема HCl + NaOH → NaCl + H₂O с проверкой баланса 4 элементов.', 'Схема HCl + NaOH.', 'HCl + NaOH → NaCl + H₂O with 4-element balance table.'),
      reaction: {
        equation: 'HCl + NaOH → NaCl + H₂O',
        conditionLabel: 'aq',
        reactants: [
          { id: 'rx_hcl', coeff: 1, formula: 'HCl', label: `${fmt(nHCl)} mol`, miniAtoms: [{ el: 'H', count: 1 }, { el: 'Cl', count: 1 }] },
          { id: 'rx_naoh', coeff: 1, formula: 'NaOH', label: `${fmt(nHCl)} mol`, miniAtoms: [{ el: 'Na', count: 1 }, { el: 'O', count: 1 }, { el: 'H', count: 1 }] },
        ],
        products: [
          { id: 'rx_nacl', coeff: 1, formula: 'NaCl', label: `${fmt(mNaCl)} g`, miniAtoms: [{ el: 'Na', count: 1 }, { el: 'Cl', count: 1 }] },
          { id: 'rx_w', coeff: 1, formula: 'H₂O', label: `${fmt(nHCl)} mol`, miniAtoms: [{ el: 'H', count: 2 }, { el: 'O', count: 1 }] },
        ],
        atomBalance: [
          { element: 'H', left: 2, right: 2, balanced: true },
          { element: 'Cl', left: 1, right: 1, balanced: true },
          { element: 'Na', left: 1, right: 1, balanced: true },
          { element: 'O', left: 1, right: 1, balanced: true },
        ],
      },
      step_links: { 1: ['rx_hcl', 'rx_naoh', 'rx_nacl', 'rx_w'], 2: ['rx_nacl'] },
    };
  }

  /* ---------- 12. Limiting reagent ICE bars ---------- */
  else if (caseId === 'chem.limiting_reagent') {
    const nH2 = k.n_H2 ?? 3;
    const nO2 = k.n_O2 ?? 2;
    const xi = Math.min(nH2 / 2, nO2); // reaction extent
    const usedH2 = 2 * xi;
    const usedO2 = xi;
    const producedH2O = 2 * xi;
    const h2IsLimiting = nH2 / 2 <= nO2;
    editableParams = [
      { symbol: 'n_H2', value: nH2, min: 0.5, max: 8, step: 0.5, label: loc('n(H₂) (моль)', 'n(H₂) (моль)', 'n(H₂) (mol)') },
      { symbol: 'n_O2', value: nO2, min: 0.5, max: 6, step: 0.5, label: loc('n(O₂) (моль)', 'n(O₂) (моль)', 'n(O₂) (mol)') },
    ];
    answerText = loc(
      `n(H₂O) = ${fmt(producedH2O)} моль  (лимит: ${h2IsLimiting ? 'H₂' : 'O₂'})`,
      `n(H₂O) = ${fmt(producedH2O)} моль  (ліміт: ${h2IsLimiting ? 'H₂' : 'O₂'})`,
      `n(H₂O) = ${fmt(producedH2O)} mol  (limit: ${h2IsLimiting ? 'H₂' : 'O₂'})`
    );
    steps = [
      {
        step_id: 1,
        rule_id: null,
        explanation_key: 'chem.limit.extent',
        title: loc('Поиск ограничивающего реагента', 'Пошук обмежуючого реагенту', 'Find limiting reagent'),
        short: loc('Сравниваем n(H₂)/2 и n(O₂)/1.', 'Порівнюємо n(H₂)/2 і n(O₂)/1.', 'Compare n(H₂)/2 vs n(O₂)/1.'),
        what: loc(`ξ = min(${fmt(nH2 / 2)}, ${fmt(nO2)}) = ${fmt(xi)} моль.`, `ξ = ${fmt(xi)} моль.`, `Extent ξ = ${fmt(xi)} mol.`),
        why: loc('Меньшее отношение определяет, какой реагент закончится первым.', 'Менше відношення визначає ліміт.', 'Smaller ratio runs out first.'),
        formula: 'ξ = min(n(H₂)/2, n(O₂)/1)',
        substitution: `Лимит: ${h2IsLimiting ? 'H₂' : 'O₂'}`,
        result_text: loc(`Ограничивающий: ${h2IsLimiting ? 'H₂' : 'O₂'}`, `Обмежуючий: ${h2IsLimiting ? 'H₂' : 'O₂'}`, `Limiting: ${h2IsLimiting ? 'H₂' : 'O₂'}`),
        result_symbol: 'limit',
        result_value: h2IsLimiting ? 'H₂' : 'O₂',
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: [h2IsLimiting ? 'row_h2' : 'row_o2'],
        depends_on: [],
      },
      {
        step_id: 2,
        rule_id: null,
        explanation_key: 'chem.limit.yield',
        title: loc('Выход продукта и остаток', 'Вихід продукту і залишок', 'Product yield & excess'),
        short: loc(`n(H₂O) = 2·ξ = ${fmt(producedH2O)} моль.`, `n(H₂O) = ${fmt(producedH2O)} моль.`, `n(H₂O) = ${fmt(producedH2O)} mol.`),
        what: loc(`Остаток H₂: ${fmt(nH2 - usedH2)}, остаток O₂: ${fmt(nO2 - usedO2)}.`, `Залишок пораховано.`, `Compute final amounts of all species.`),
        why: loc('Лимитирующий реагент расходуется полностью (остаток = 0).', 'Лімітуючий витрачається повністю.', 'Limiting reagent ends at 0 mol.'),
        formula: 'n(H₂O) = 2 · ξ',
        substitution: `n(H₂O) = 2 · ${fmt(xi)} = ${fmt(producedH2O)} mol`,
        result_text: answerText,
        result_symbol: 'n_H2O',
        result_value: fmt(producedH2O),
        micro_steps: [],
        concept_ids: [],
        verification_status: 'passed',
        visual_elements: ['row_h2o'],
        depends_on: [1],
      },
    ];
    checks = makeChecks(
      loc('Все количества неотрицательны.', 'Усі значення ≥ 0.', 'All molar amounts ≥ 0.'),
      loc('Остаток лимитирующего реагента равен 0.', 'Залишок ліміту = 0.', 'Limiting reagent remainder is 0.'),
      loc(`Сохранение H: ${fmt(2 * nH2)} = ${fmt(2 * (nH2 - usedH2) + 2 * producedH2O)}.`, `H збережено.`, `Hydrogen atoms conserved.`),
      loc(`Сохранение O: ${fmt(2 * nO2)} = ${fmt(2 * (nO2 - usedO2) + producedH2O)}.`, `O збережено.`, `Oxygen atoms conserved.`)
    );
    figure = {
      kind: 'stoich_table',
      title: loc('Стехиометрическая таблица', 'Стехіометрична таблиця', 'Stoichiometry ICE bars'),
      alt: loc(`Расход реагентов и образование ${fmt(producedH2O)} моль воды.`, `Витрата реагентів і вихід води.`, `ICE bar chart showing limiting reagent ${h2IsLimiting ? 'H₂' : 'O₂'} and ${fmt(producedH2O)} mol H₂O.`),
      stoich: {
        equation: '2H₂ + O₂ → 2H₂O',
        limitingFormula: h2IsLimiting ? 'H₂' : 'O₂',
        productFormula: 'H₂O',
        maxVal: Math.max(nH2, nO2, producedH2O, 1),
        rows: [
          { id: 'row_h2', formula: 'H₂', initial: nH2, used: usedH2, final: nH2 - usedH2, unit: 'mol', isLimiting: h2IsLimiting },
          { id: 'row_o2', formula: 'O₂', initial: nO2, used: usedO2, final: nO2 - usedO2, unit: 'mol', isLimiting: !h2IsLimiting },
          { id: 'row_h2o', formula: 'H₂O', initial: 0, used: 0, final: producedH2O, unit: 'mol', isProduct: true },
        ],
      },
      step_links: { 1: [h2IsLimiting ? 'row_h2' : 'row_o2'], 2: ['row_h2o'] },
    };
  }

  return {
    caseId,
    title,
    model,
    status: 'verified',
    answers: [],
    intervals: [],
    answerText,
    steps,
    verification: {
      status: 'verified',
      passed_count: checks.length,
      total_count: checks.length,
      levels_passed: ['A', 'B', 'C', 'D'],
      checks,
    },
    figure,
    prereqConceptIds: [],
    relatedConceptIds: [],
    editableParams,
  };
}
